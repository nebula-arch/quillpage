import type { BookSettings, ChapterStatus, FontFamilyId, TrimSizePreset } from './types';

export const TRIM_SIZES: TrimSizePreset[] = [
  {
    id: '6x9',
    label: '6 × 9 in',
    description: 'Standard Paperback',
    widthIn: 6,
    heightIn: 9,
  },
  {
    id: '5.5x8.5',
    label: '5.5 × 8.5 in',
    description: 'Digest Trade Novel',
    widthIn: 5.5,
    heightIn: 8.5,
  },
  {
    id: 'a5',
    label: 'A5 (5.8 × 8.3 in)',
    description: 'International Paperback',
    widthIn: 5.83,
    heightIn: 8.27,
  },
  {
    id: 'letter',
    label: '8.5 × 11 in',
    description: 'US Letter Manuscript',
    widthIn: 8.5,
    heightIn: 11,
  },
  {
    id: 'a4',
    label: 'A4 (8.3 × 11.7 in)',
    description: 'Standard A4 Document',
    widthIn: 8.27,
    heightIn: 11.69,
  },
];

export const FONT_OPTIONS: Array<{ id: FontFamilyId; label: string; css: string; kind: string }> = [
  { id: 'EB Garamond', label: 'EB Garamond', css: '"EB Garamond", Georgia, serif', kind: 'Book Serif' },
  { id: 'Lora', label: 'Lora', css: '"Lora", Georgia, serif', kind: 'Modern Serif' },
  { id: 'Merriweather', label: 'Merriweather', css: '"Merriweather", Georgia, serif', kind: 'Crisp Serif' },
  { id: 'Georgia', label: 'Georgia', css: 'Georgia, "Times New Roman", serif', kind: 'Classic Serif' },
  { id: 'Inter', label: 'Inter', css: '"Inter", system-ui, sans-serif', kind: 'Clean Sans' },
  { id: 'JetBrains Mono', label: 'JetBrains Mono', css: '"JetBrains Mono", monospace', kind: 'Typewriter' },
];

export const STATUS_OPTIONS: Array<{ id: ChapterStatus; label: string; color: string }> = [
  { id: 'outline', label: 'Outline', color: '#94a3b8' },
  { id: 'draft', label: 'Draft', color: '#d97706' },
  { id: 'revised', label: 'Revised', color: '#2563eb' },
  { id: 'final', label: 'Final', color: '#059669' },
];

export const HIGHLIGHT_COLORS = [
  { name: 'Amber', value: '#fde68a' },
  { name: 'Mint', value: '#bbf7d0' },
  { name: 'Sky', value: '#bae6fd' },
  { name: 'Rose', value: '#fecdd3' },
  { name: 'Lavender', value: '#ddd6fe' },
];

export const TEXT_COLORS = [
  { name: 'Default', value: '' },
  { name: 'Ink', value: '#1f2937' },
  { name: 'Sepia', value: '#5c4033' },
  { name: 'Crimson', value: '#991b1b' },
  { name: 'Ocean', value: '#1d4ed8' },
  { name: 'Forest', value: '#166534' },
  { name: 'Amber', value: '#92400e' },
];

export const DEFAULT_SETTINGS: BookSettings = {
  theme: 'light',
  fontFamily: 'EB Garamond',
  fontSize: 18,
  lineHeight: 1.65,
  firstLineIndent: false,
  dropCap: true,
  trimSize: '6x9',
  marginTopIn: 0.74,
  marginBottomIn: 0.74,
  marginLeftIn: 0.74,
  marginRightIn: 0.74,
  autoPageBreaks: true,
  dailyWordGoal: 2000,
  typewriterMode: false,
  zoom: 100,
  showRunningHeaders: true,
  showPageNumbers: true,
  startChaptersOnNewPage: true,
  includeToc: true,
};

export const DPI = 96;
export const VISUAL_PAGE_GAP_PX = 36;

export function getFontCss(family: FontFamilyId): string {
  return FONT_OPTIONS.find((f) => f.id === family)?.css ?? '"EB Garamond", Georgia, serif';
}

export function getTrimPreset(id: string): TrimSizePreset {
  return TRIM_SIZES.find((t) => t.id === id) ?? TRIM_SIZES[0];
}
