export interface KeyConcept {
  name: string;
  formula: string;
  whyItWorks: string;
}

export interface ProblemContext {
  id: string;
  problemTitle: string;
  topic: string;
  transcription: string;
  roadmapSteps: string[];
  currentStepIndex: number;
  imageBase64?: string;
  keyConcept?: KeyConcept;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  isConceptDeepDive?: boolean;
  conceptTitle?: string;
  timestamp: number;
  socraticQuestion?: string;
  suggestedActions?: string[];
  latexSnippet?: string;
}

export interface SampleProblem {
  id: string;
  category: 'Calculus' | 'Algebra' | 'Trigonometry' | 'Linear Algebra' | 'Differential Equations';
  title: string;
  latex: string;
  description: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  samplePrompt: string;
}

export interface SavedSession {
  id: string;
  title: string;
  topic: string;
  transcription: string;
  timestamp: number;
  messagesCount: number;
  roadmapSteps: string[];
  currentStepIndex: number;
  history: ChatMessage[];
}
