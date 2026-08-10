import React from 'react';
import { Sparkles, BookOpen, Volume2, VolumeX, Edit3, History, PlusCircle, HelpCircle } from 'lucide-react';

interface HeaderProps {
  onNewProblem: () => void;
  onToggleScratchpad: () => void;
  isScratchpadOpen: boolean;
  onOpenHistory: () => void;
  voiceEnabled: boolean;
  onToggleVoice: () => void;
  hasActiveProblem: boolean;
  subject: string;
  onSelectSubject: (subject: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  onNewProblem,
  onToggleScratchpad,
  isScratchpadOpen,
  onOpenHistory,
  voiceEnabled,
  onToggleVoice,
  hasActiveProblem,
  subject,
  onSelectSubject,
}) => {
  const subjects = ['Calculus', 'Algebra', 'Trigonometry', 'Linear Algebra', 'Differential Equations'];

  return (
    <header className="sticky top-0 z-30 bg-slate-900/90 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-8 py-3.5 shadow-lg shadow-slate-950/20">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Left: Branding */}
        <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-start">
          <button
            onClick={onNewProblem}
            className="flex items-center gap-2.5 group text-left focus:outline-none"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-500 to-amber-600 flex items-center justify-center text-slate-950 shadow-md shadow-amber-500/20 group-hover:scale-105 transition-transform">
              <Sparkles className="w-5 h-5 fill-slate-950" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="font-academic text-xl font-bold text-slate-100 tracking-tight leading-none group-hover:text-amber-400 transition-colors">
                  Socrates AI
                </h1>
                <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  Math Tutor
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">Step-by-step Socratic guidance</p>
            </div>
          </button>

          {/* Mobile Right Controls */}
          <div className="flex items-center gap-2 md:hidden">
            <button
              onClick={onToggleVoice}
              title={voiceEnabled ? 'Mute Tutor Voice' : 'Enable Tutor Voice'}
              className={`p-2 rounded-lg border transition-colors ${
                voiceEnabled
                  ? 'bg-amber-500/15 border-amber-500/30 text-amber-400'
                  : 'bg-slate-800/60 border-slate-700/60 text-slate-400 hover:text-slate-200'
              }`}
            >
              {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
            <button
              onClick={onOpenHistory}
              title="Saved Sessions"
              className="p-2 rounded-lg bg-slate-800/60 border border-slate-700/60 text-slate-300 hover:text-white transition-colors"
            >
              <History className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Center: Subject selector pill */}
        <div className="hidden lg:flex items-center bg-slate-950/60 p-1 rounded-xl border border-slate-800/80 text-xs">
          {subjects.map((sub) => (
            <button
              key={sub}
              onClick={() => onSelectSubject(sub)}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                subject === sub
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-2.5">
          {/* Voice Read Aloud Toggle */}
          <button
            onClick={onToggleVoice}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              voiceEnabled
                ? 'bg-amber-500/15 border-amber-500/30 text-amber-300 shadow-sm shadow-amber-500/10'
                : 'bg-slate-800/50 border-slate-700/60 text-slate-400 hover:text-slate-200'
            }`}
          >
            {voiceEnabled ? <Volume2 className="w-4 h-4 text-amber-400" /> : <VolumeX className="w-4 h-4" />}
            <span>{voiceEnabled ? 'Voice On' : 'Voice Off'}</span>
          </button>

          {/* Digital Scratchpad Toggle */}
          <button
            onClick={onToggleScratchpad}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              isScratchpadOpen
                ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 shadow-sm'
                : 'bg-slate-800/50 border-slate-700/60 text-slate-300 hover:text-white'
            }`}
          >
            <Edit3 className="w-4 h-4 text-cyan-400" />
            <span>Scratchpad</span>
          </button>

          {/* History button */}
          <button
            onClick={onOpenHistory}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-800/50 border border-slate-700/60 text-slate-300 hover:text-white transition-colors"
          >
            <History className="w-4 h-4 text-slate-400" />
            <span>History</span>
          </button>

          {/* New Problem Button */}
          {hasActiveProblem && (
            <button
              onClick={onNewProblem}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-amber-500 text-slate-950 hover:bg-amber-400 shadow-md shadow-amber-500/20 transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Problem</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
