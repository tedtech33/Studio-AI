import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage } from '../types';
import { FormattedMathText } from './KaTeXMath';
import {
  Send,
  HelpCircle,
  Lightbulb,
  ArrowRight,
  Volume2,
  VolumeX,
  Sparkles,
  Paperclip,
  Image as ImageIcon,
  X,
  RefreshCw,
  CheckCircle2,
  BookOpen,
} from 'lucide-react';

interface ChatThreadProps {
  messages: ChatMessage[];
  onSendMessage: (text: string, isWhyQuestion?: boolean, imageBase64?: string) => void;
  isLoading: boolean;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
}

export const ChatThread: React.FC<ChatThreadProps> = ({
  messages,
  onSendMessage,
  isLoading,
  voiceEnabled,
  onToggleVoice,
}) => {
  const [inputText, setInputText] = useState('');
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [currentlySpeakingId, setCurrentlySpeakingId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Handle Speech Synthesis
  const speakMessage = (messageId: string, text: string) => {
    if (!('speechSynthesis' in window)) return;

    if (currentlySpeakingId === messageId) {
      window.speechSynthesis.cancel();
      setCurrentlySpeakingId(null);
      return;
    }

    window.speechSynthesis.cancel();

    // Remove LaTeX delimiters and raw code for natural voice output
    const cleanText = text
      .replace(/\$\$[\s\S]+?\$\$/g, ' equation ')
      .replace(/\$[\s\S]+?\$/g, ' formula ')
      .replace(/\\/g, '')
      .replace(/[\_\^{}]/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 0.95; // Patient, calm pace
    utterance.pitch = 1.0;

    utterance.onend = () => setCurrentlySpeakingId(null);
    utterance.onerror = () => setCurrentlySpeakingId(null);

    setCurrentlySpeakingId(messageId);
    window.speechSynthesis.speak(utterance);
  };

  // Image attachment for handwritten step checking
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = () => setAttachedImage(reader.result as string);
      reader.readAsDataURL(file);
    }
  };

  const handleSend = (textToSend?: string, isWhy?: boolean) => {
    const messageText = textToSend || inputText;
    if (!messageText.trim() && !attachedImage) return;

    onSendMessage(messageText, isWhy, attachedImage || undefined);
    setInputText('');
    setAttachedImage(null);
  };

  // Quick Socratic Action Chips
  const quickChips = [
    { label: 'Why did we do that?', isWhy: true, icon: Lightbulb, color: 'border-amber-500/40 text-amber-300 bg-amber-500/10' },
    { label: 'Explain this concept slower', isWhy: false, icon: HelpCircle, color: 'border-cyan-500/40 text-cyan-300 bg-cyan-500/10' },
    { label: 'Show me a simpler example', isWhy: false, icon: BookOpen, color: 'border-purple-500/40 text-purple-300 bg-purple-500/10' },
    { label: 'What is the next step?', isWhy: false, icon: ArrowRight, color: 'border-emerald-500/40 text-emerald-300 bg-emerald-500/10' },
    { label: 'Give me the final answer to check', isWhy: false, icon: CheckCircle2, color: 'border-slate-600 text-slate-300 bg-slate-800/80' },
  ];

  return (
    <div className="flex flex-col h-[650px] bg-slate-900/90 border border-slate-800 rounded-2xl shadow-xl overflow-hidden">
      {/* Top Bar */}
      <div className="bg-slate-950/80 border-b border-slate-800 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center text-slate-950 font-bold text-xs shadow-md">
              <Sparkles className="w-4 h-4 fill-slate-950" />
            </div>
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-slate-950" />
          </div>
          <div>
            <h4 className="font-bold text-slate-200 text-sm flex items-center gap-2">
              Prof. Clara
              <span className="text-[10px] font-normal text-slate-400 bg-slate-800 px-2 py-0.5 rounded-full border border-slate-700">
                Socratic AI Tutor
              </span>
            </h4>
            <p className="text-[11px] text-slate-400">Guiding step-by-step • Ready to answer "Why did we do that?"</p>
          </div>
        </div>

        <button
          onClick={onToggleVoice}
          className={`p-2 rounded-xl border text-xs flex items-center gap-1.5 transition-colors ${
            voiceEnabled
              ? 'bg-amber-500/15 border-amber-500/30 text-amber-300'
              : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-slate-200'
          }`}
          title="Toggle Read-Aloud Speech"
        >
          {voiceEnabled ? <Volume2 className="w-4 h-4 text-amber-400" /> : <VolumeX className="w-4 h-4" />}
          <span className="hidden sm:inline">{voiceEnabled ? 'Voice On' : 'Voice Off'}</span>
        </button>
      </div>

      {/* Messages Thread */}
      <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
        {messages.map((msg) => {
          const isAssistant = msg.role === 'assistant';

          return (
            <div
              key={msg.id}
              className={`flex flex-col ${isAssistant ? 'items-start' : 'items-end'} space-y-2 max-w-3xl ${
                isAssistant ? 'mr-auto' : 'ml-auto'
              }`}
            >
              {/* Message Header */}
              <div className="flex items-center gap-2 text-[11px] text-slate-400 px-1">
                <span className="font-semibold">{isAssistant ? 'Prof. Clara' : 'You'}</span>
                <span>•</span>
                <span>{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                {msg.isConceptDeepDive && (
                  <span className="bg-amber-500/15 text-amber-300 border border-amber-500/30 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider text-[9px]">
                    Concept Deep-Dive
                  </span>
                )}
              </div>

              {/* Message Bubble */}
              <div
                className={`relative rounded-2xl p-4 md:p-5 border text-sm leading-relaxed shadow-md ${
                  isAssistant
                    ? msg.isConceptDeepDive
                      ? 'bg-gradient-to-b from-amber-950/40 to-slate-900 border-amber-500/40 text-slate-100'
                      : 'bg-slate-950/90 border-slate-800 text-slate-100'
                    : 'bg-amber-500 text-slate-950 border-amber-400 font-medium'
                }`}
              >
                <FormattedMathText text={msg.content} />

                {/* Socratic Question Highlight if present */}
                {isAssistant && msg.socraticQuestion && (
                  <div className="mt-4 pt-3 border-t border-slate-800/80 bg-amber-500/10 rounded-xl p-3 border border-amber-500/20 text-amber-200 font-medium text-xs flex items-start gap-2.5">
                    <HelpCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-bold text-amber-300 block mb-0.5">Socratic Question:</span>
                      {msg.socraticQuestion}
                    </div>
                  </div>
                )}

                {/* Audio Read-Aloud Button for Assistant */}
                {isAssistant && (
                  <div className="mt-3 flex items-center justify-between pt-2 border-t border-slate-800/60">
                    <button
                      onClick={() => speakMessage(msg.id, msg.content)}
                      className={`text-xs flex items-center gap-1.5 px-2.5 py-1 rounded-lg border transition-colors ${
                        currentlySpeakingId === msg.id
                          ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold animate-pulse'
                          : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      <Volume2 className="w-3.5 h-3.5" />
                      <span>{currentlySpeakingId === msg.id ? 'Speaking...' : 'Listen'}</span>
                    </button>

                    {/* Dedicated "Why did we do that?" button on every assistant message */}
                    <button
                      onClick={() => handleSend('Why did we do that step?', true)}
                      className="text-xs font-bold px-3 py-1 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 transition-colors flex items-center gap-1.5"
                    >
                      <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
                      <span>Why did we do that?</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {/* Loading Spinner */}
        {isLoading && (
          <div className="flex items-center gap-3 p-4 bg-slate-950/80 border border-slate-800 rounded-2xl max-w-md">
            <div className="w-5 h-5 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-amber-300 font-medium animate-pulse">
              Prof. Clara is reasoning through the concept...
            </p>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Quick Action Chips Bar */}
      <div className="px-4 py-2 bg-slate-950/90 border-t border-slate-800/80 flex items-center gap-2 overflow-x-auto">
        <span className="text-[11px] font-bold text-slate-500 shrink-0 uppercase tracking-wider">
          Quick Ask:
        </span>
        {quickChips.map((chip, idx) => (
          <button
            key={idx}
            disabled={isLoading}
            onClick={() => handleSend(chip.label, chip.isWhy)}
            className={`px-3 py-1.5 rounded-xl border text-xs font-semibold shrink-0 transition-all flex items-center gap-1.5 disabled:opacity-50 ${chip.color}`}
          >
            <chip.icon className="w-3.5 h-3.5" />
            <span>{chip.label}</span>
          </button>
        ))}
      </div>

      {/* Chat Input Bar */}
      <div className="p-3 bg-slate-950 border-t border-slate-800">
        {attachedImage && (
          <div className="mb-2 relative inline-block bg-slate-900 border border-slate-700 rounded-lg p-1.5">
            <img src={attachedImage} alt="Attachment" className="h-16 rounded object-cover" />
            <button
              onClick={() => setAttachedImage(null)}
              className="absolute -top-2 -right-2 p-1 bg-rose-600 text-white rounded-full shadow"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSend();
          }}
          className="flex items-center gap-2"
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors"
            title="Attach handwritten attempt photo"
          >
            <Paperclip className="w-4 h-4" />
          </button>

          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Answer the Socratic question, or ask 'Why did we do that?'..."
            disabled={isLoading}
            className="flex-1 bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-amber-500/60 transition-all font-mono"
          />

          <button
            type="submit"
            disabled={isLoading || (!inputText.trim() && !attachedImage)}
            className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs shadow-md shadow-amber-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center gap-1.5"
          >
            <span>Reply</span>
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>
    </div>
  );
};
