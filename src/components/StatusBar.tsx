import React from 'react';
import { Check, Loader2, Minus, Plus } from 'lucide-react';
import type { EditorStats } from '../types';

interface StatusBarProps {
  saveState: 'saved' | 'saving';
  stats: EditorStats;
  zoom: number;
  typewriterMode: boolean;
  autoPageBreaks: boolean;
  dailyWords: number;
  dailyGoal: number;
  onZoomChange: (zoom: number) => void;
  onToggleTypewriter: () => void;
}

export const StatusBar: React.FC<StatusBarProps> = ({
  saveState,
  stats,
  zoom,
  typewriterMode,
  autoPageBreaks,
  dailyWords,
  dailyGoal,
  onZoomChange,
  onToggleTypewriter,
}) => {
  const goalPct = Math.min(100, Math.round((dailyWords / Math.max(1, dailyGoal)) * 100));

  return (
    <footer
      className="min-h-9 md:h-8 px-3 md:px-4 border-t flex items-center justify-between text-[11px] md:text-[11.5px] shrink-0 gap-2 md:gap-3 select-none"
      style={{
        background: 'var(--qp-surface)',
        borderColor: 'var(--qp-border)',
        color: 'var(--qp-text-muted)',
        paddingBottom: 'env(safe-area-inset-bottom, 0px)',
      }}
    >
      {/* Left Save & Counts */}
      <div className="flex items-center gap-2 md:gap-3 overflow-x-auto no-scrollbar whitespace-nowrap min-w-0">
        <span
          className="inline-flex items-center gap-1 font-medium shrink-0"
          style={{ color: saveState === 'saving' ? 'var(--qp-accent)' : 'var(--qp-text-secondary)' }}
        >
          {saveState === 'saving' ? (
            <>
              <Loader2 className="w-3 h-3 animate-spin" />
              <span className="hidden sm:inline">Saving…</span>
            </>
          ) : (
            <>
              <Check className="w-3 h-3 text-emerald-500" />
              <span className="hidden sm:inline">Saved locally (IndexedDB)</span>
            </>
          )}
        </span>

        <span className="opacity-40 hidden sm:inline">•</span>
        <span className="tabular-nums">
          <strong style={{ color: 'var(--qp-text-secondary)' }}>{stats.chapterWords.toLocaleString()}</strong>
          <span className="md:hidden"> w</span>
          <span className="hidden md:inline"> ch</span>
        </span>

        <span className="opacity-40">•</span>
        <span className="tabular-nums">
          <strong style={{ color: 'var(--qp-text-secondary)' }}>{stats.bookWords.toLocaleString()}</strong>
          <span className="md:hidden"> total</span>
          <span className="hidden md:inline"> words total</span>
        </span>

        <span className="opacity-40">•</span>
        <span className="tabular-nums">
          <span className="md:hidden">P.{stats.currentPage}/{stats.totalPages}</span>
          <span className="hidden md:inline">
            Page <strong style={{ color: 'var(--qp-text-secondary)' }}>{stats.currentPage}</strong> of {stats.totalPages}
            {autoPageBreaks ? '' : ' (est.)'}
          </span>
        </span>

        <span className="opacity-40 hidden md:inline">•</span>
        <span className="hidden md:inline tabular-nums">{stats.readingTimeMin} min read</span>

        <span className="opacity-40 hidden lg:inline">•</span>
        <span className="hidden lg:inline-flex items-center gap-1.5" title="Daily writing goal progress">
          <span>Goal:</span>
          <span
            className="w-16 h-1.5 rounded-full overflow-hidden inline-block"
            style={{ background: 'var(--qp-badge-bg)' }}
          >
            <span
              className="block h-full rounded-full transition-all"
              style={{ width: `${goalPct}%`, background: 'var(--qp-accent)' }}
            />
          </span>
          <span className="tabular-nums">{goalPct}%</span>
        </span>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-2 md:gap-3 shrink-0">
        <button
          onClick={onToggleTypewriter}
          className="hidden sm:inline-flex items-center gap-1 cursor-pointer hover:text-[var(--qp-text)] transition-colors"
          style={{ color: typewriterMode ? 'var(--qp-accent)' : 'var(--qp-text-muted)' }}
          title="Keep active typing line centered vertically"
        >
          Typewriter: {typewriterMode ? 'On' : 'Off'}
        </button>

        <div className="flex items-center gap-0.5 md:gap-1">
          <button
            onClick={() => onZoomChange(Math.max(75, zoom - 10))}
            className="w-6 h-6 md:w-5 md:h-5 rounded flex items-center justify-center hover:bg-[var(--qp-sidebar-hover)] cursor-pointer"
            title="Zoom out"
          >
            <Minus className="w-3 h-3" />
          </button>
          <span className="w-8 md:w-9 text-center tabular-nums">{zoom}%</span>
          <button
            onClick={() => onZoomChange(Math.min(140, zoom + 10))}
            className="w-6 h-6 md:w-5 md:h-5 rounded flex items-center justify-center hover:bg-[var(--qp-sidebar-hover)] cursor-pointer"
            title="Zoom in"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </div>
    </footer>
  );
};
