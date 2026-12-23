import React, { useMemo, useState } from 'react';
import { Replace, Search, X } from 'lucide-react';
import type { Chapter } from '../types';
import { extractPlainText } from '../utils/wordCount';

interface FindReplaceModalProps {
  open: boolean;
  chapters: Chapter[];
  activeChapterId: string | null;
  onClose: () => void;
  onJumpToChapter: (chapterId: string) => void;
  onReplaceAllInBook: (search: string, replace: string, caseSensitive: boolean) => number;
}

export const FindReplaceModal: React.FC<FindReplaceModalProps> = ({
  open,
  chapters,
  activeChapterId,
  onClose,
  onJumpToChapter,
  onReplaceAllInBook,
}) => {
  const [query, setQuery] = useState('');
  const [replacement, setReplacement] = useState('');
  const [caseSensitive, setCaseSensitive] = useState(false);
  const [status, setStatus] = useState('');

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const needle = caseSensitive ? query : query.toLowerCase();
    return chapters
      .map((ch) => {
        const text = extractPlainText(ch.content);
        const hay = caseSensitive ? text : text.toLowerCase();
        let count = 0;
        let idx = 0;
        let firstIdx = -1;
        while ((idx = hay.indexOf(needle, idx)) !== -1) {
          if (firstIdx === -1) firstIdx = idx;
          count += 1;
          idx += needle.length;
        }
        const snippet =
          firstIdx === -1
            ? ''
            : text.slice(Math.max(0, firstIdx - 32), Math.min(text.length, firstIdx + query.length + 52)).replace(/\n+/g, ' ');
        return { chapter: ch, count, snippet };
      })
      .filter((r) => r.count > 0);
  }, [chapters, query, caseSensitive]);

  if (!open) return null;

  const totalMatches = results.reduce((sum, r) => sum + r.count, 0);

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-start justify-center pt-10 md:pt-20 p-3 md:p-4">
      <div
        className="w-full max-w-lg max-h-[88dvh] flex flex-col rounded-xl border shadow-2xl overflow-hidden"
        style={{ background: 'var(--qp-surface)', borderColor: 'var(--qp-border)' }}
      >
        <div
          className="px-4 py-3 border-b flex items-center justify-between"
          style={{ borderColor: 'var(--qp-border)' }}
        >
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Search className="w-4 h-4" style={{ color: 'var(--qp-accent)' }} />
            Find & Replace Across Book
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-[var(--qp-sidebar-hover)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <div className="space-y-2">
            <input
              autoFocus
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setStatus('');
              }}
              placeholder="Find word or phrase…"
              className="w-full px-3 py-2 text-sm rounded-lg border outline-none"
              style={{
                background: 'var(--qp-sidebar)',
                borderColor: 'var(--qp-border)',
                color: 'var(--qp-text)',
              }}
            />
            <input
              value={replacement}
              onChange={(e) => {
                setReplacement(e.target.value);
                setStatus('');
              }}
              placeholder="Replace with…"
              className="w-full px-3 py-2 text-sm rounded-lg border outline-none"
              style={{
                background: 'var(--qp-sidebar)',
                borderColor: 'var(--qp-border)',
                color: 'var(--qp-text)',
              }}
            />
          </div>

          <div className="flex items-center justify-between gap-2 text-xs">
            <label className="inline-flex items-center gap-1.5 cursor-pointer" style={{ color: 'var(--qp-text-secondary)' }}>
              <input
                type="checkbox"
                checked={caseSensitive}
                onChange={(e) => setCaseSensitive(e.target.checked)}
              />
              Match case
            </label>
            <button
              disabled={!query.trim() || totalMatches === 0}
              onClick={() => {
                const count = onReplaceAllInBook(query, replacement, caseSensitive);
                setStatus(`Replaced ${count} occurrence${count === 1 ? '' : 's'} across the book.`);
              }}
              className="px-3 py-1.5 rounded-lg font-medium inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40"
              style={{ background: 'var(--qp-accent)', color: 'var(--qp-accent-text)' }}
            >
              <Replace className="w-3.5 h-3.5" />
              Replace All ({totalMatches})
            </button>
          </div>

          {status && (
            <div className="text-xs px-3 py-2 rounded-lg bg-emerald-500/10 text-emerald-600 font-medium">
              {status}
            </div>
          )}

          <div className="max-h-60 overflow-y-auto space-y-1.5 pt-1">
            {query.trim() && results.length === 0 && (
              <div className="text-xs text-center py-6" style={{ color: 'var(--qp-text-muted)' }}>
                No matches found for “{query}”.
              </div>
            )}
            {results.map(({ chapter, count, snippet }) => (
              <button
                key={chapter.id}
                onClick={() => {
                  onJumpToChapter(chapter.id);
                  onClose();
                }}
                className="w-full text-left p-2.5 rounded-lg border hover:bg-[var(--qp-sidebar-hover)] cursor-pointer transition-colors"
                style={{
                  borderColor:
                    chapter.id === activeChapterId ? 'var(--qp-accent)' : 'var(--qp-border)',
                }}
              >
                <div className="flex items-center justify-between text-xs font-medium">
                  <span>
                    {chapter.label}: {chapter.title}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded text-[10.5px]"
                    style={{ background: 'var(--qp-badge-bg)', color: 'var(--qp-badge-text)' }}
                  >
                    {count} {count === 1 ? 'match' : 'matches'}
                  </span>
                </div>
                <div className="text-[11px] mt-1 line-clamp-2" style={{ color: 'var(--qp-text-muted)' }}>
                  …{snippet}…
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
