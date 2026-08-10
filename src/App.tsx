import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { ProblemUpload } from './components/ProblemUpload';
import { StepProgress } from './components/StepProgress';
import { ChatThread } from './components/ChatThread';
import { Scratchpad } from './components/Scratchpad';
import { ConceptModal } from './components/ConceptModal';
import { SavedSessionsModal } from './components/SavedSessionsModal';
import { ProblemContext, ChatMessage, SavedSession, KeyConcept } from './types';

export default function App() {
  const [subject, setSubject] = useState<string>('Calculus');
  const [problemContext, setProblemContext] = useState<ProblemContext | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(false);
  const [isScratchpadOpen, setIsScratchpadOpen] = useState<boolean>(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  const [activeConcept, setActiveConcept] = useState<KeyConcept | null>(null);
  const [isConceptModalOpen, setIsConceptModalOpen] = useState<boolean>(false);
  const [savedSessions, setSavedSessions] = useState<SavedSession[]>([]);

  // Load saved sessions from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem('socratic_math_sessions');
      if (stored) {
        setSavedSessions(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to parse saved sessions from localStorage:', e);
    }
  }, []);

  // Save session to localStorage helper
  const saveSessionState = (
    currentContext: ProblemContext,
    currentMessages: ChatMessage[]
  ) => {
    try {
      const newSession: SavedSession = {
        id: currentContext.id,
        title: currentContext.problemTitle,
        topic: currentContext.topic,
        transcription: currentContext.transcription,
        timestamp: Date.now(),
        messagesCount: currentMessages.length,
        roadmapSteps: currentContext.roadmapSteps,
        currentStepIndex: currentContext.currentStepIndex,
        history: currentMessages,
      };

      setSavedSessions((prev) => {
        const filtered = prev.filter((s) => s.id !== newSession.id);
        const updated = [newSession, ...filtered];
        localStorage.setItem('socratic_math_sessions', JSON.stringify(updated));
        return updated;
      });
    } catch (e) {
      console.error('Failed to save session state:', e);
    }
  };

  // Analyze new math problem
  const handleAnalyzeProblem = async (data: {
    imageBase64?: string;
    textPrompt?: string;
    subject: string;
  }) => {
    setIsLoading(true);
    setProblemContext(null);
    setMessages([]);

    try {
      const res = await fetch('/api/tutor/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to analyze problem.');
      }

      const result = await res.json();

      const newContext: ProblemContext = {
        id: 'session_' + Date.now(),
        problemTitle: result.problemTitle || 'Math Problem',
        topic: result.topic || data.subject,
        transcription: result.transcription || data.textPrompt || 'Math Problem',
        roadmapSteps: result.roadmapSteps || ['Step 1: Understand Problem', 'Step 2: Solve Step 1'],
        currentStepIndex: result.currentStepIndex ?? 0,
        imageBase64: data.imageBase64,
        keyConcept: result.keyConcept,
        createdAt: Date.now(),
      };

      const tutorGreetingMessage: ChatMessage = {
        id: 'msg_' + Date.now(),
        role: 'assistant',
        content: `${result.greeting}\n\n${result.stepExplanation}`,
        timestamp: Date.now(),
        socraticQuestion: result.socraticQuestion,
        suggestedActions: result.suggestedActions,
      };

      setProblemContext(newContext);
      setMessages([tutorGreetingMessage]);

      saveSessionState(newContext, [tutorGreetingMessage]);
    } catch (err: any) {
      console.error('Analysis error:', err);
      alert(err.message || 'Something went wrong. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  // Handle multi-turn conversation reply
  const handleSendMessage = async (
    text: string,
    isWhyQuestion = false,
    imageBase64?: string
  ) => {
    if (!text.trim() && !imageBase64) return;

    const userMessage: ChatMessage = {
      id: 'user_msg_' + Date.now(),
      role: 'user',
      content: text,
      timestamp: Date.now(),
    };

    const updatedMessages = [...messages, userMessage];
    setMessages(updatedMessages);
    setIsLoading(true);

    try {
      const res = await fetch('/api/tutor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          history: updatedMessages.map((m) => ({ role: m.role, content: m.content })),
          userMessage: text,
          problemContext,
          isWhyQuestion,
        }),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || 'Failed to get response from tutor.');
      }

      const result = await res.json();

      const tutorReply: ChatMessage = {
        id: 'asst_msg_' + Date.now(),
        role: 'assistant',
        content: result.tutorResponse,
        isConceptDeepDive: result.isConceptDeepDive,
        conceptTitle: result.conceptTitle,
        timestamp: Date.now(),
        socraticQuestion: result.socraticQuestion,
        suggestedActions: result.suggestedActions,
      };

      const finalMessages = [...updatedMessages, tutorReply];
      setMessages(finalMessages);

      if (
        problemContext &&
        typeof result.nextStepIndex === 'number' &&
        result.nextStepIndex !== problemContext.currentStepIndex
      ) {
        const updatedContext: ProblemContext = {
          ...problemContext,
          currentStepIndex: result.nextStepIndex,
        };
        setProblemContext(updatedContext);
        saveSessionState(updatedContext, finalMessages);
      } else if (problemContext) {
        saveSessionState(problemContext, finalMessages);
      }
    } catch (err: any) {
      console.error('Chat error:', err);
      const errorReply: ChatMessage = {
        id: 'err_' + Date.now(),
        role: 'assistant',
        content: `I'm sorry, I encountered a temporary connection issue: ${
          err.message || 'Please try again.'
        }`,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, errorReply]);
    } finally {
      setIsLoading(false);
    }
  };

  // Reset to new problem
  const handleNewProblem = () => {
    setProblemContext(null);
    setMessages([]);
  };

  // Handle Scratchpad image submission to tutor
  const handleSendScratchpad = (imageBase64: string) => {
    handleSendMessage('Here is my handwritten scratchpad attempt. Is my logic correct?', false, imageBase64);
  };

  // Load past session
  const handleLoadSession = (session: SavedSession) => {
    const loadedContext: ProblemContext = {
      id: session.id,
      problemTitle: session.title,
      topic: session.topic,
      transcription: session.transcription,
      roadmapSteps: session.roadmapSteps || ['Step 1', 'Step 2'],
      currentStepIndex: session.currentStepIndex || 0,
      createdAt: session.timestamp,
    };

    setProblemContext(loadedContext);
    setMessages(session.history || []);
  };

  // Delete session
  const handleDeleteSession = (sessionId: string) => {
    setSavedSessions((prev) => {
      const updated = prev.filter((s) => s.id !== sessionId);
      localStorage.setItem('socratic_math_sessions', JSON.stringify(updated));
      return updated;
    });
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      {/* Header */}
      <Header
        onNewProblem={handleNewProblem}
        onToggleScratchpad={() => setIsScratchpadOpen(!isScratchpadOpen)}
        isScratchpadOpen={isScratchpadOpen}
        onOpenHistory={() => setIsHistoryOpen(true)}
        voiceEnabled={voiceEnabled}
        onToggleVoice={() => setVoiceEnabled(!voiceEnabled)}
        hasActiveProblem={!!problemContext}
        subject={subject}
        onSelectSubject={setSubject}
      />

      {/* Main Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 lg:px-8 py-6">
        {!problemContext ? (
          /* Problem Upload & Setup View */
          <ProblemUpload
            onAnalyze={handleAnalyzeProblem}
            isLoading={isLoading}
            subject={subject}
            onSelectSubject={setSubject}
          />
        ) : (
          /* Active Socratic Tutor Workspace View */
          <div className="space-y-6">
            {/* Step Roadmap & Key Concept Header */}
            <StepProgress
              problemContext={problemContext}
              onSelectConceptDeepDive={(conceptName) => {
                if (problemContext.keyConcept) {
                  setActiveConcept(problemContext.keyConcept);
                  setIsConceptModalOpen(true);
                } else {
                  handleSendMessage(`Why did we do that concept: ${conceptName}?`, true);
                }
              }}
            />

            {/* Chat Thread */}
            <ChatThread
              messages={messages}
              onSendMessage={handleSendMessage}
              isLoading={isLoading}
              voiceEnabled={voiceEnabled}
              onToggleVoice={() => setVoiceEnabled(!voiceEnabled)}
            />
          </div>
        )}
      </main>

      {/* Digital Scratchpad Drawer */}
      <Scratchpad
        isOpen={isScratchpadOpen}
        onClose={() => setIsScratchpadOpen(false)}
        onSendScratchpad={handleSendScratchpad}
      />

      {/* Concept Deep-Dive Modal */}
      <ConceptModal
        concept={activeConcept}
        isOpen={isConceptModalOpen}
        onClose={() => setIsConceptModalOpen(false)}
        onAskFollowUp={(prompt) => handleSendMessage(prompt, true)}
      />

      {/* Saved Sessions History Modal */}
      <SavedSessionsModal
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        sessions={savedSessions}
        onLoadSession={handleLoadSession}
        onDeleteSession={handleDeleteSession}
      />
    </div>
  );
}
