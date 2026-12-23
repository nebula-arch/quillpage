import React from 'react';
import { BubbleMenu, type Editor } from '@tiptap/react';
import {
  Bold,
  Italic,
  Link as LinkIcon,
  MessageSquarePlus,
  SeparatorHorizontal,
  Strikethrough,
  Underline,
} from 'lucide-react';
import { HIGHLIGHT_COLORS } from '../constants';

interface FloatingToolbarProps {
  editor: Editor;
  onAddComment: (excerpt: string) => void;
}

export const FloatingToolbar: React.FC<FloatingToolbarProps> = ({ editor, onAddComment }) => {
  const handleLink = () => {
    const prev = editor.getAttributes('link').href as string | undefined;
    const url = window.prompt('Enter URL (leave empty to remove link):', prev ?? 'https://');
    if (url === null) return;
    if (url === '') {
      editor.chain().focus().unsetLink().run();
      return;
    }
    editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
  };

  const handleComment = () => {
    const { from, to } = editor.state.selection;
    const excerpt = editor.state.doc.textBetween(from, to, ' ').trim();
    if (excerpt) onAddComment(excerpt);
  };

  const item = (active: boolean) =>
    `w-7 h-7 rounded flex items-center justify-center cursor-pointer transition-colors ${
      active
        ? 'bg-amber-500/25 text-amber-300'
        : 'text-zinc-200 hover:bg-white/10'
    }`;

  return (
    <BubbleMenu
      editor={editor}
      tippyOptions={{ duration: 120, placement: 'top' }}
      shouldShow={({ state }) => {
        const { from, to } = state.selection;
        if (from === to) return false;
        const selectedNode = state.doc.nodeAt(from);
        if (selectedNode?.type.name === 'pageBreak' || selectedNode?.type.name === 'sceneBreak') {
          return false;
        }
        return true;
      }}
    >
      <div className="flex items-center gap-0.5 px-1.5 py-1 rounded-lg bg-zinc-900/95 border border-zinc-700/80 shadow-xl backdrop-blur-sm max-w-[94vw] overflow-x-auto no-scrollbar">
        <button
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={item(editor.isActive('bold'))}
          title="Bold"
        >
          <Bold className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={item(editor.isActive('italic'))}
          title="Italic"
        >
          <Italic className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          className={item(editor.isActive('underline'))}
          title="Underline"
        >
          <Underline className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => editor.chain().focus().toggleStrike().run()}
          className={item(editor.isActive('strike'))}
          title="Strikethrough"
        >
          <Strikethrough className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={() => editor.chain().focus().toggleHighlight({ color: HIGHLIGHT_COLORS[0].value }).run()}
          className="w-7 h-7 rounded flex items-center justify-center cursor-pointer hover:bg-white/10"
          title="Highlight"
        >
          <span className="w-3 h-3 rounded-full bg-amber-300 border border-amber-100/50" />
        </button>

        <div className="w-px h-4 bg-zinc-700 mx-1" />

        <button onClick={handleLink} className={item(editor.isActive('link'))} title="Add Link">
          <LinkIcon className="w-3.5 h-3.5" />
        </button>
        <button onClick={handleComment} className={item(false)} title="Save Margin Note">
          <MessageSquarePlus className="w-3.5 h-3.5" />
        </button>

        <div className="w-px h-4 bg-zinc-700 mx-1" />

        <button
          onClick={() => editor.chain().focus().setPageBreak().run()}
          className="h-7 px-2 rounded text-[11px] font-medium text-zinc-200 hover:bg-white/10 inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
          title="Insert Page Break"
        >
          <SeparatorHorizontal className="w-3 h-3" />
          Page Break
        </button>
      </div>
    </BubbleMenu>
  );
};
