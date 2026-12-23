import React, { useRef } from 'react';
import { Download, Upload, X } from 'lucide-react';
import { FONT_OPTIONS, TRIM_SIZES } from '../constants';
import type { Book, BookSettings, FontFamilyId, TrimSizeId } from '../types';
import { exportBookBackupJson } from '../utils/export/backup';

interface SettingsModalProps {
  open: boolean;
  book: Book;
  onClose: () => void;
  onUpdateBook: (patch: Partial<Book>) => void;
  onUpdateSettings: (patch: Partial<BookSettings>) => void;
  onImportBackup: (file: File) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  book,
  onClose,
  onUpdateBook,
  onUpdateSettings,
  onImportBackup,
}) => {
  const fileRef = useRef<HTMLInputElement>(null);
  if (!open) return null;

  const s = book.settings;

  return (
    <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[2px] flex items-center justify-center p-2.5 md:p-4">
      <div
        className="w-full max-w-xl max-h-[90dvh] rounded-xl border shadow-2xl flex flex-col overflow-hidden"
        style={{ background: 'var(--qp-surface)', borderColor: 'var(--qp-border)' }}
      >
        <div
          className="px-5 py-3.5 border-b flex items-center justify-between shrink-0"
          style={{ borderColor: 'var(--qp-border)' }}
        >
          <h2 className="text-sm font-semibold">Book & Typography Settings</h2>
          <button
            onClick={onClose}
            className="p-1 rounded hover:bg-[var(--qp-sidebar-hover)] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-5 overflow-y-auto text-xs">
          {/* Book metadata */}
          <div className="space-y-2.5">
            <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--qp-text-muted)' }}>
              Book Details
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="space-y-1">
                <span style={{ color: 'var(--qp-text-secondary)' }}>Title</span>
                <input
                  value={book.title}
                  onChange={(e) => onUpdateBook({ title: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border outline-none"
                  style={{ background: 'var(--qp-sidebar)', borderColor: 'var(--qp-border)', color: 'var(--qp-text)' }}
                />
              </label>
              <label className="space-y-1">
                <span style={{ color: 'var(--qp-text-secondary)' }}>Author</span>
                <input
                  value={book.author}
                  onChange={(e) => onUpdateBook({ author: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border outline-none"
                  style={{ background: 'var(--qp-sidebar)', borderColor: 'var(--qp-border)', color: 'var(--qp-text)' }}
                />
              </label>
            </div>
            <label className="block space-y-1">
              <span style={{ color: 'var(--qp-text-secondary)' }}>Subtitle</span>
              <input
                value={book.subtitle}
                onChange={(e) => onUpdateBook({ subtitle: e.target.value })}
                className="w-full px-2.5 py-1.5 rounded-lg border outline-none"
                style={{ background: 'var(--qp-sidebar)', borderColor: 'var(--qp-border)', color: 'var(--qp-text)' }}
              />
            </label>
          </div>

          {/* Typography */}
          <div className="space-y-2.5 pt-3 border-t" style={{ borderColor: 'var(--qp-border)' }}>
            <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--qp-text-muted)' }}>
              Typography & Layout
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <label className="space-y-1">
                <span style={{ color: 'var(--qp-text-secondary)' }}>Font Family</span>
                <select
                  value={s.fontFamily}
                  onChange={(e) => onUpdateSettings({ fontFamily: e.target.value as FontFamilyId })}
                  className="w-full px-2.5 py-1.5 rounded-lg border"
                  style={{ background: 'var(--qp-sidebar)', borderColor: 'var(--qp-border)', color: 'var(--qp-text)' }}
                >
                  {FONT_OPTIONS.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.label} ({f.kind})
                    </option>
                  ))}
                </select>
              </label>
              <label className="space-y-1">
                <span style={{ color: 'var(--qp-text-secondary)' }}>Page Trim Size</span>
                <select
                  value={s.trimSize}
                  onChange={(e) => onUpdateSettings({ trimSize: e.target.value as TrimSizeId })}
                  className="w-full px-2.5 py-1.5 rounded-lg border"
                  style={{ background: 'var(--qp-sidebar)', borderColor: 'var(--qp-border)', color: 'var(--qp-text)' }}
                >
                  {TRIM_SIZES.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.label} — {t.description}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-4 pt-1">
              <label className="space-y-1">
                <div className="flex justify-between">
                  <span style={{ color: 'var(--qp-text-secondary)' }}>Font Size</span>
                  <span className="tabular-nums">{s.fontSize}px</span>
                </div>
                <input
                  type="range"
                  min={14}
                  max={24}
                  value={s.fontSize}
                  onChange={(e) => onUpdateSettings({ fontSize: Number(e.target.value) })}
                  className="w-full accent-[var(--qp-accent)]"
                />
              </label>
              <label className="space-y-1">
                <div className="flex justify-between">
                  <span style={{ color: 'var(--qp-text-secondary)' }}>Line Spacing</span>
                  <span className="tabular-nums">{s.lineHeight.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min={1.3}
                  max={2.1}
                  step={0.05}
                  value={s.lineHeight}
                  onChange={(e) => onUpdateSettings({ lineHeight: Number(e.target.value) })}
                  className="w-full accent-[var(--qp-accent)]"
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              {[
                { key: 'autoPageBreaks', label: 'Automatic Page Breaks' },
                { key: 'dropCap', label: 'Chapter Drop Cap' },
                { key: 'firstLineIndent', label: 'First-Line Indent' },
                { key: 'typewriterMode', label: 'Typewriter Mode' },
              ].map((item) => (
                <label
                  key={item.key}
                  className="flex items-center justify-between p-2 rounded-lg border cursor-pointer"
                  style={{ borderColor: 'var(--qp-border)', background: 'var(--qp-sidebar)' }}
                >
                  <span>{item.label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(s[item.key as keyof BookSettings])}
                    onChange={(e) => onUpdateSettings({ [item.key]: e.target.checked })}
                    className="accent-[var(--qp-accent)]"
                  />
                </label>
              ))}
            </div>
          </div>

          {/* Goal */}
          <div className="space-y-2 pt-3 border-t" style={{ borderColor: 'var(--qp-border)' }}>
            <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--qp-text-muted)' }}>
              Writing Goal
            </div>
            <label className="flex items-center justify-between gap-4">
              <span style={{ color: 'var(--qp-text-secondary)' }}>Daily word count goal</span>
              <input
                type="number"
                min={100}
                step={100}
                value={s.dailyWordGoal}
                onChange={(e) =>
                  onUpdateSettings({ dailyWordGoal: Math.max(100, Number(e.target.value) || 1000) })
                }
                className="w-28 px-2.5 py-1.5 rounded-lg border text-right tabular-nums"
                style={{ background: 'var(--qp-sidebar)', borderColor: 'var(--qp-border)', color: 'var(--qp-text)' }}
              />
            </label>
          </div>

          {/* Backup */}
          <div className="space-y-2 pt-3 border-t" style={{ borderColor: 'var(--qp-border)' }}>
            <div className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: 'var(--qp-text-muted)' }}>
              Local Backup & Restore
            </div>
            <p style={{ color: 'var(--qp-text-muted)' }}>
              Everything is saved automatically in your browser’s IndexedDB storage (hundreds of MB capacity). Download a JSON backup anytime for safekeeping.
            </p>
            <div className="flex items-center gap-2">
              <button
                onClick={() => exportBookBackupJson(book)}
                className="flex-1 py-2 rounded-lg border font-medium flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[var(--qp-sidebar-hover)]"
                style={{ borderColor: 'var(--qp-border)' }}
              >
                <Download className="w-3.5 h-3.5" />
                Download Backup (.json)
              </button>
              <button
                onClick={() => fileRef.current?.click()}
                className="flex-1 py-2 rounded-lg border font-medium flex items-center justify-center gap-1.5 cursor-pointer hover:bg-[var(--qp-sidebar-hover)]"
                style={{ borderColor: 'var(--qp-border)' }}
              >
                <Upload className="w-3.5 h-3.5" />
                Restore Backup
              </button>
              <input
                ref={fileRef}
                type="file"
                accept=".json,application/json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    onImportBackup(file);
                    e.target.value = '';
                  }
                }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
