import React from 'react';
import { getFontCss } from '../constants';
import type { BookSettings, Chapter, TiptapNode } from '../types';

interface ChapterReadSectionProps {
  chapter: Chapter;
  settings: BookSettings;
  isMobile: boolean;
  pageWidthPx: number;
  pageHeightPx: number;
  padTop: number;
  padBottom: number;
  padLeft: number;
  padRight: number;
  scaledFontSize: number;
  pageNumber: number;
  onActivate: () => void;
}

const renderInline = (nodes: TiptapNode[] | undefined): React.ReactNode => {
  if (!nodes) return null;
  return nodes.map((n, i) => {
    if (n.type === 'hardBreak') return <br key={i} />;
    if (n.type !== 'text') return null;
    let el: React.ReactNode = n.text ?? '';
    let color: string | undefined;
    let bg: string | undefined;
    for (const m of n.marks ?? []) {
      if (m.type === 'bold') el = <strong key={`${i}-b`}>{el}</strong>;
      else if (m.type === 'italic') el = <em key={`${i}-i`}>{el}</em>;
      else if (m.type === 'underline') el = <u key={`${i}-u`}>{el}</u>;
      else if (m.type === 'strike') el = <s key={`${i}-s`}>{el}</s>;
      else if (m.type === 'superscript') el = <sup key={`${i}-sup`}>{el}</sup>;
      else if (m.type === 'subscript') el = <sub key={`${i}-sub`}>{el}</sub>;
      else if (m.type === 'code') el = <code key={`${i}-c`}>{el}</code>;
      else if (m.type === 'link' && m.attrs?.href) {
        el = (
          <a key={`${i}-a`} href={String(m.attrs.href)} target="_blank" rel="noreferrer">
            {el}
          </a>
        );
      } else if (m.type === 'textStyle' && m.attrs?.color) {
        color = String(m.attrs.color);
      } else if (m.type === 'highlight') {
        bg = String(m.attrs?.color ?? '#fde68a');
      }
    }
    if (bg) {
      el = (
        <mark key={`${i}-hl`} style={{ background: bg, color: '#1c1917', borderRadius: 2, padding: '0 2px' }}>
          {el}
        </mark>
      );
    }
    if (color) {
      el = (
        <span key={`${i}-col`} style={{ color }}>
          {el}
        </span>
      );
    }
    return <React.Fragment key={i}>{el}</React.Fragment>;
  });
};

const renderBlocks = (blocks: TiptapNode[] | undefined): React.ReactNode => {
  if (!blocks) return null;
  return blocks.map((block, i) => {
    const align = block.attrs?.textAlign as 'left' | 'center' | 'right' | 'justify' | undefined;
    switch (block.type) {
      case 'heading': {
        const lvl = Math.min(3, Math.max(1, Number(block.attrs?.level ?? 2)));
        const style = align ? { textAlign: align } : undefined;
        if (lvl === 1) return <h1 key={i} style={style}>{renderInline(block.content)}</h1>;
        if (lvl === 2) return <h2 key={i} style={style}>{renderInline(block.content)}</h2>;
        return <h3 key={i} style={style}>{renderInline(block.content)}</h3>;
      }
      case 'blockquote':
        return <blockquote key={i}>{renderBlocks(block.content)}</blockquote>;
      case 'bulletList':
        return (
          <ul key={i}>
            {(block.content ?? []).map((item, j) => (
              <li key={j}>{renderBlocks(item.content)}</li>
            ))}
          </ul>
        );
      case 'orderedList':
        return (
          <ol key={i}>
            {(block.content ?? []).map((item, j) => (
              <li key={j}>{renderBlocks(item.content)}</li>
            ))}
          </ol>
        );
      case 'sceneBreak':
        return (
          <div key={i} className="qp-scene-break">
            <span className="qp-scene-break-glyph">✦ &nbsp; ✦ &nbsp; ✦</span>
          </div>
        );
      case 'pageBreak':
        return (
          <div key={i} className="qp-manual-page-break">
            <div className="qp-manual-page-break-bar">
              <span className="qp-manual-page-break-label">Page Break</span>
            </div>
          </div>
        );
      case 'horizontalRule':
        return <hr key={i} />;
      default:
        return (
          <p key={i} style={align ? { textAlign: align } : undefined}>
            {renderInline(block.content)}
          </p>
        );
    }
  });
};

export const ChapterReadSection: React.FC<ChapterReadSectionProps> = ({
  chapter,
  settings,
  isMobile,
  pageWidthPx,
  pageHeightPx,
  padTop,
  padBottom,
  padLeft,
  padRight,
  scaledFontSize,
  pageNumber,
  onActivate,
}) => {
  const fontCss = getFontCss(settings.fontFamily);

  return (
    <section
      data-chapter-id={chapter.id}
      onClick={onActivate}
      className="qp-paper-card relative z-10 shrink-0 rounded-none md:rounded-[2px] transition-colors w-full md:w-auto cursor-text md:scroll-mt-6 flex flex-col"
      style={
        {
          width: isMobile ? '100%' : `${pageWidthPx}px`,
          maxWidth: isMobile ? '100%' : 'calc(100vw - 32px)',
          minHeight: isMobile ? 'auto' : `${Math.round(pageHeightPx * 0.72)}px`,
          paddingTop: `${padTop}px`,
          paddingBottom: `${padBottom}px`,
          paddingLeft: `${padLeft}px`,
          paddingRight: `${padRight}px`,
          fontFamily: fontCss,
          fontSize: `${scaledFontSize}px`,
          lineHeight: isMobile ? Math.max(1.68, settings.lineHeight) : settings.lineHeight,
          '--qp-pad-x': `${padLeft}px`,
          '--qp-pad-left': `${padLeft}px`,
          '--qp-pad-right': `${padRight}px`,
        } as React.CSSProperties
      }
      title="Tap or click to edit this chapter"
    >
      <div className="flex-1">
        {chapter.section !== 'front' && (
          <div
            className="text-center select-text"
            style={{
              paddingTop: 0,
              marginBottom: isMobile ? '22px' : '26px',
            }}
          >
            <div
              className="uppercase tracking-[0.2em]"
              style={{ fontSize: '0.72em', color: 'var(--qp-text-muted)', fontFamily: fontCss }}
            >
              {chapter.label}
            </div>
            <div
              className="font-medium mt-1.5 break-words"
              style={{
                fontSize: isMobile ? '1.48em' : '1.78em',
                lineHeight: 1.2,
                color: 'var(--qp-text)',
                fontFamily: fontCss,
              }}
            >
              {chapter.title}
            </div>
            <div
              className="mx-auto mt-4"
              style={{ width: '44px', height: '1px', background: 'var(--qp-border)' }}
            />
          </div>
        )}

        <div
          className={`${settings.firstLineIndent ? 'qp-indent' : ''} ${
            settings.dropCap && chapter.section !== 'front' ? 'qp-drop-cap' : ''
          }`}
        >
          <div className="qp-editor-prose" style={{ minHeight: 'auto' }}>
            {renderBlocks(chapter.content?.content)}
          </div>
        </div>
      </div>

      {settings.showPageNumbers && chapter.section !== 'front' && (
        <div
          className="text-center select-none pointer-events-none"
          style={{
            paddingTop: '20px',
            marginBottom: `-${Math.round(padBottom * 0.56)}px`,
          }}
        >
          <span className="qp-live-folio">{pageNumber}</span>
        </div>
      )}
    </section>
  );
};
