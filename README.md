# QuillPage — Unlimited Book Writing Studio

A fast, local-first web studio designed for writing full-length books with **real-time pagination**, **continuous full-book scrolling**, **unlimited offline storage (IndexedDB)**, and **print-ready exports**.

## Features
- **Rich-Text Editor (Tiptap / ProseMirror):** Bold, italic, underline, strikethrough, headings (H1–H3), alignment, bullet/numbered lists, clean borderless italic blockquotes, text color, highlights, links, drop caps, first-line indents, and a floating selection toolbar.
- **Real-Time Physical Book Pages:** Live running headers, centered page numbers (folios), desk gaps between sheets, subtle margin guides while typing, automatic pagination, and manual page breaks (`Ctrl+Enter` or `/page`).
- **Continuous Full-Book Scroll:** Read from Front Matter through Appendix in one smooth vertical scroll, jump straight to any chapter from the sidebar (with scroll-spy highlighting), and click any paragraph to edit it in place.
- **Unlimited Local Storage:** Powered by IndexedDB (`Dexie`) with instant auto-save, multi-book switching, drag-and-drop chapter reordering, character/worldbuilding **Notes**, named **Version History Snapshots**, margin notes, and JSON backup/restore.
- **Themes & Focus Tools:** Light / Paper, Warm Sepia, and Dark Mode, distraction-free Focus Mode (`Ctrl+Shift+F`), Typewriter Mode, live word/page/reading-time counters, daily word goals, and whole-book Find & Replace (`Ctrl+F`).
- **Print Preview & Exports (`Ctrl+P`):** Optical `transform: scale()` Spread View and Single Page View with symmetric page margins, Table of Contents, running headers, auto page numbers, and lazy-loaded exports for **PDF**, **EPUB**, **DOCX**, **Markdown**, and **Plain Text**.
- **Mobile-First Ready:** Collapsible slide-over sidebar drawer, scrollable formatting strip, full-width reading view, and slide-up Export sheet.

## Keyboard Shortcuts
- `Ctrl/Cmd + Enter` — Insert manual page break
- `Ctrl/Cmd + F` — Find & Replace across the book
- `Ctrl/Cmd + Shift + F` — Toggle Focus Mode
- `Ctrl/Cmd + P` — Open Print Preview & Export
- `Esc` — Close open modal or exit Focus Mode
- `/` — Insert block menu (Page Break, Scene Break, Headings, Quote, Lists)

## Local Development
```bash
npm install
npm run dev
```

## Production Build & GitHub Pages
This repository includes `.github/workflows/deploy.yml` and `base: './'` in `vite.config.ts`.

1. Push this repo to GitHub on the `main` branch.
2. In your GitHub repo settings, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Every push to `main` automatically builds and publishes QuillPage live to `https://<your-username>.github.io/<repo-name>/`.
