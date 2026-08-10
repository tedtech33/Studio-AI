import React from 'react';
import { KeyConcept } from '../types';
import { KaTeXSnippet } from './KaTeXMath';
import { Lightbulb, X, BookOpen, CheckCircle, HelpCircle } from 'lucide-react';

interface ConceptModalProps {
  concept: KeyConcept | null;
  isOpen: boolean;
  onClose: () => void;
  onAskFollowUp: (prompt: string) => void;
}

export const ConceptModal: React.FC<ConceptModalProps> = ({
  concept,
  isOpen,
  onClose,
  onAskFollowUp,
}) => {
  if (!isOpen || !concept) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-amber-500/30 rounded-2xl overflow-hidden max-w-lg w-full p-6 space-y-5 shadow-2xl shadow-amber-500/10">
        {/* Header */}
        <div className="flex items-start justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
              <Lightbulb className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                Concept Deep-Dive
              </span>
              <h3 className="font-academic text-xl font-bold text-slate-100">{concept.name}</h3>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Formula Box */}
        {concept.formula && (
          <div className="bg-slate-950/90 border border-slate-800 rounded-xl p-4 text-center space-y-1">
            <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">
              Core Mathematical Formula / Rule
            </span>
            <div className="text-amber-300 font-bold py-1">
              <KaTeXSnippet math={concept.formula} block={true} />
            </div>
          </div>
        )}

        {/* Why it works */}
        <div className="space-y-2">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-amber-400" />
            <span>Why did we use this step?</span>
          </h4>
          <p className="text-sm text-slate-200 leading-relaxed bg-slate-950/40 p-3.5 rounded-xl border border-slate-800/80">
            {concept.whyItWorks}
          </p>
        </div>

        {/* Actions */}
        <div className="pt-2 flex flex-col sm:flex-row items-center gap-2.5">
          <button
            onClick={() => {
              onAskFollowUp(`Can you give me a simpler 1-line example of ${concept.name}?`);
              onClose();
            }}
            className="w-full sm:w-auto flex-1 px-4 py-2.5 rounded-xl border border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 text-xs font-bold transition-colors"
          >
            Show Simpler Example
          </button>
          <button
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition-colors"
          >
            Back to Problem
          </button>
        </div>
      </div>
    </div>
  );
};
