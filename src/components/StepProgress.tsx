import React from 'react';
import { ProblemContext } from '../types';
import { KaTeXSnippet } from './KaTeXMath';
import { CheckCircle2, Circle, ArrowRight, Lightbulb, Compass, BookOpen } from 'lucide-react';

interface StepProgressProps {
  problemContext: ProblemContext;
  onSelectConceptDeepDive?: (conceptName: string) => void;
}

export const StepProgress: React.FC<StepProgressProps> = ({
  problemContext,
  onSelectConceptDeepDive,
}) => {
  const { problemTitle, topic, transcription, roadmapSteps, currentStepIndex, keyConcept } =
    problemContext;

  return (
    <div className="bg-slate-900/95 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
      {/* Top Title & Topic */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
              {topic || 'Mathematics'}
            </span>
            <span className="text-xs text-slate-400">Step {currentStepIndex + 1} of {roadmapSteps.length || 4}</span>
          </div>
          <h3 className="font-academic text-lg font-bold text-slate-100">{problemTitle}</h3>
        </div>

        {/* LaTeX problem preview */}
        {transcription && (
          <div className="bg-slate-950/80 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-slate-200 self-start sm:self-auto">
            <KaTeXSnippet math={transcription} block={false} />
          </div>
        )}
      </div>

      {/* Steps Roadmap Progress Bar */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400 font-semibold">
          <span className="flex items-center gap-1.5 text-slate-300">
            <Compass className="w-3.5 h-3.5 text-amber-400" />
            Solution Roadmap:
          </span>
          <span className="text-amber-400">
            {Math.min(100, Math.round(((currentStepIndex + 1) / (roadmapSteps.length || 1)) * 100))}% Complete
          </span>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
          {roadmapSteps.map((stepTitle, idx) => {
            const isCompleted = idx < currentStepIndex;
            const isCurrent = idx === currentStepIndex;

            return (
              <div
                key={idx}
                className={`p-2.5 rounded-xl border text-xs transition-all flex items-start gap-2 ${
                  isCurrent
                    ? 'bg-amber-500/15 border-amber-500/40 text-amber-200 ring-1 ring-amber-500/20'
                    : isCompleted
                    ? 'bg-emerald-950/30 border-emerald-800/40 text-emerald-300'
                    : 'bg-slate-950/40 border-slate-800/80 text-slate-500 opacity-70'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                ) : isCurrent ? (
                  <div className="w-4 h-4 rounded-full border-2 border-amber-400 border-t-transparent animate-spin shrink-0 mt-0.5" />
                ) : (
                  <Circle className="w-4 h-4 text-slate-600 shrink-0 mt-0.5" />
                )}
                <div className="space-y-0.5">
                  <div className="font-bold text-[10px] uppercase tracking-wider opacity-80">
                    Step {idx + 1}
                  </div>
                  <div className="font-medium line-clamp-2 leading-tight">{stepTitle}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Active Key Concept Highlight Card */}
      {keyConcept && (
        <div className="bg-gradient-to-r from-amber-950/30 to-slate-950 border border-amber-500/20 rounded-xl p-3.5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20 shrink-0">
              <Lightbulb className="w-4 h-4" />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-amber-300">{keyConcept.name}</span>
                <span className="text-[10px] text-slate-400 font-mono">Formula</span>
              </div>
              <div className="text-xs text-slate-200">
                <KaTeXSnippet math={keyConcept.formula} block={false} />
              </div>
              <p className="text-[11px] text-slate-400 leading-snug">{keyConcept.whyItWorks}</p>
            </div>
          </div>

          {onSelectConceptDeepDive && (
            <button
              onClick={() => onSelectConceptDeepDive(keyConcept.name)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 transition-colors whitespace-nowrap self-end sm:self-center"
            >
              Why did we do that?
            </button>
          )}
        </div>
      )}
    </div>
  );
};
