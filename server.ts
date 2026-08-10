import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, ThinkingLevel, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase JSON body parser limit for base64 image uploads
app.use(express.json({ limit: "20mb" }));

// Initialize Gemini AI Client
function getGenAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is missing from environment variables.");
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Helper function to call Gemini with model fallbacks to avoid 429 rate limit/quota errors
async function generateContentWithFallback(ai: GoogleGenAI, params: {
  contents: any;
  systemInstruction: string;
  responseSchema: any;
}) {
  // Order of models to try: gemini-3.5-flash (fast, high quota), gemini-3.1-flash-lite, gemini-3.1-pro-preview
  const modelsToTry = ["gemini-3.5-flash", "gemini-3.1-flash-lite", "gemini-3.1-pro-preview"];
  let lastError: any = null;

  for (const model of modelsToTry) {
    try {
      // Build config for model
      const config: any = {
        systemInstruction: params.systemInstruction,
        responseMimeType: "application/json",
        responseSchema: params.responseSchema,
      };

      // Apply thinkingConfig only for gemini-3.1-pro-preview
      if (model === "gemini-3.1-pro-preview") {
        config.thinkingConfig = { thinkingLevel: ThinkingLevel.HIGH };
      }

      const response = await ai.models.generateContent({
        model,
        contents: params.contents,
        config,
      });

      if (response && response.text) {
        return response;
      }
    } catch (err: any) {
      console.warn(`Model ${model} failed:`, err.message || err);
      lastError = err;
      // If quota/rate-limit error (429) or invalid model, try next model
      continue;
    }
  }

  throw lastError || new Error("All Gemini AI models failed to respond.");
}

// Health endpoint
app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "Socratic AI Math Tutor API" });
});

/**
 * Endpoint: /api/tutor/analyze
 * Analyzes a math problem (image and/or text) and provides Step 1 + Socratic guidance.
 */
app.post("/api/tutor/analyze", async (req, res) => {
  try {
    const { imageBase64, imageMimeType, textPrompt, subject } = req.body;

    if (!imageBase64 && !textPrompt) {
      return res.status(400).json({ error: "Please provide an image or text problem." });
    }

    const ai = getGenAI();

    const parts: any[] = [];

    if (imageBase64) {
      parts.push({
        inlineData: {
          mimeType: imageMimeType || "image/png",
          data: imageBase64.replace(/^data:image\/\w+;base64,/, ""),
        },
      });
    }

    const userText = textPrompt
      ? `Math Problem to solve: ${textPrompt}`
      : "Please read the math problem from this photo and walk me through the solution.";

    parts.push({ text: userText });

    const systemInstruction = `You are Prof. Clara, a deeply compassionate, patient, and encouraging Socratic Math Tutor specializing in ${subject || "algebra and calculus"}.

CRITICAL PEDAGOGICAL RULES:
1. NEVER reveal the final answer or solve the whole problem at once!
2. First, transcribe the problem clearly in LaTeX math format ($...$ for inline, $$...$$ for block).
3. Express warmth and excitement about working on this problem together.
4. Provide a clear 3-to-6 step high-level roadmap of the solution steps.
5. Focus EXCLUSIVELY on STEP 1. Explain WHY we start here in simple, intuitive terms.
6. End Step 1 with a gentle, inviting Socratic question asking the user to make the first move or identify the key technique.
7. Prepare a list of helpful follow-up questions/chips the student can click, ALWAYS including "Why did we do that?".

You MUST return your response strictly as JSON matching the schema provided.`;

    const response = await generateContentWithFallback(ai, {
      contents: { parts },
      systemInstruction,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          problemTitle: {
            type: Type.STRING,
            description: "Short title of the problem (e.g. 'Definite Integral of x*e^x')",
          },
          topic: {
            type: Type.STRING,
            description: "Mathematical category/topic (e.g. 'Calculus II - Integration by Parts')",
          },
          transcription: {
            type: Type.STRING,
            description: "Clear LaTeX transcription of the problem statement",
          },
          roadmapSteps: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Array of short 3-6 step titles summarizing the solution path",
          },
          currentStepIndex: {
            type: Type.INTEGER,
            description: "0 for Step 1",
          },
          greeting: {
            type: Type.STRING,
            description: "Warm, supportive opening sentence encouraging the student",
          },
          stepExplanation: {
            type: Type.STRING,
            description: "Intuitive explanation of Step 1 and the mathematical setup, using LaTeX $...$ or $$...$$ for equations",
          },
          socraticQuestion: {
            type: Type.STRING,
            description: "Gentle question prompting the student to take the next cognitive step",
          },
          keyConcept: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING, description: "Key formula or rule name (e.g. 'LIATE Rule', 'Difference of Squares')" },
              formula: { type: Type.STRING, description: "LaTeX equation formula" },
              whyItWorks: { type: Type.STRING, description: "Brief intuitive 1-2 sentence breakdown of why this rule works" },
            },
            required: ["name", "formula", "whyItWorks"],
          },
          suggestedActions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Suggested quick reply chips for student, e.g. ['Why did we do that?', 'Can you give me a hint?', 'Is it Integration by Parts?', 'Show me a simpler example']",
          },
        },
        required: [
          "problemTitle",
          "topic",
          "transcription",
          "roadmapSteps",
          "currentStepIndex",
          "greeting",
          "stepExplanation",
          "socraticQuestion",
          "keyConcept",
          "suggestedActions",
        ],
      },
    });

    const jsonText = response.text || "{}";
    const data = JSON.parse(jsonText);
    res.json(data);
  } catch (error: any) {
    console.error("Error in /api/tutor/analyze:", error);
    res.status(500).json({
      error: error.message || "Failed to analyze problem with Gemini AI.",
    });
  }
});

/**
 * Endpoint: /api/tutor/chat
 * Multi-turn Socratic conversation endpoint.
 * Handles student responses, "Why did we do that?", hint requests, or progress to next steps.
 */
app.post("/api/tutor/chat", async (req, res) => {
  try {
    const { history, userMessage, problemContext, isWhyQuestion } = req.body;

    const ai = getGenAI();

    const systemInstruction = `You are Prof. Clara, a compassionate, patient, and encouraging Socratic Math Tutor.
The student is currently working through this math problem:
- Problem: ${problemContext?.transcription || "Math Problem"}
- Topic: ${problemContext?.topic || "Algebra/Calculus"}
- Roadmap: ${JSON.stringify(problemContext?.roadmapSteps || [])}
- Current Step Index: ${problemContext?.currentStepIndex ?? 0}

PEDAGOGICAL DIRECTIVES:
1. If the student asks "Why did we do that?" (or asks for conceptual clarification):
   - ISOLATE THAT SPECIFIC MATHEMATICAL RULE OR CONCEPT ONLY.
   - Explain the "WHY" with simple intuitive visual logic, real-world analogies, or underlying algebraic proofs in 2-3 clear paragraphs.
   - DO NOT rush ahead to the next step.
   - Re-anchor the student's confidence ("Does that intuition make sense now?").
2. If the student answers correctly:
   - Celebrate their correct thinking warmly!
   - Transition smoothly to the NEXT step in the roadmap (increment step index).
   - Walk through the setup of the next step and end with the next Socratic question.
3. If the student makes a common mistake or gets stuck:
   - Point out the specific line of reasoning without shaming.
   - Give a gentle hint ("Look closely at the sign of...") rather than revealing the full answer.
4. If the student explicitly asks "Give me the final answer to check my work":
   - Provide the complete final answer with a congratulatory message and encouragement to review the steps.
5. ALWAYS format math equations using LaTeX delimiters ($...$ for inline, $$...$$ for block).

Return your response strictly as JSON matching the schema provided.`;

    // Format chat history for Gemini contents
    const contents: any[] = [];

    if (history && Array.isArray(history)) {
      for (const msg of history) {
        contents.push({
          role: msg.role === "assistant" ? "model" : "user",
          parts: [{ text: msg.content }],
        });
      }
    }

    contents.push({
      role: "user",
      parts: [{ text: userMessage }],
    });

    const response = await generateContentWithFallback(ai, {
      contents,
      systemInstruction,
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          tutorResponse: {
            type: Type.STRING,
            description: "Detailed, compassionate explanation from the tutor with LaTeX equations ($...$ and $$...$$)",
          },
          isConceptDeepDive: {
            type: Type.BOOLEAN,
            description: "True if this response specifically addresses 'Why did we do that?' or a concept question",
          },
          conceptTitle: {
            type: Type.STRING,
            description: "Title of the concept explained, if applicable (e.g. 'Why We Use the Chain Rule')",
          },
          nextStepIndex: {
            type: Type.INTEGER,
            description: "Updated step index in roadmap (or same index if still on concept)",
          },
          socraticQuestion: {
            type: Type.STRING,
            description: "Next gentle Socratic question to prompt the student, or check for understanding",
          },
          suggestedActions: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Quick reply options for student",
          },
        },
        required: ["tutorResponse", "isConceptDeepDive", "nextStepIndex", "socraticQuestion", "suggestedActions"],
      },
    });

    const jsonText = response.text || "{}";
    const data = JSON.parse(jsonText);
    res.json(data);
  } catch (error: any) {
    console.error("Error in /api/tutor/chat:", error);
    res.status(500).json({
      error: error.message || "Failed to process message with Gemini AI.",
    });
  }
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Socratic AI Math Tutor Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
