import { Node, mergeAttributes } from '@tiptap/core';

declare module '@tiptap/core' {
  interface Commands<ReturnType> {
    sceneBreak: {
      setSceneBreak: () => ReturnType;
    };
  }
}

export const SceneBreak = Node.create({
  name: 'sceneBreak',
  group: 'block',
  atom: true,
  selectable: true,
  draggable: true,

  parseHTML() {
    return [{ tag: 'div[data-scene-break]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return [
      'div',
      mergeAttributes(HTMLAttributes, {
        'data-scene-break': 'true',
        class: 'qp-scene-break',
        contenteditable: 'false',
      }),
      ['span', { class: 'qp-scene-break-glyph' }, '✦   ✦   ✦'],
    ];
  },

  addCommands() {
    return {
      setSceneBreak:
        () =>
        ({ chain }) => {
          return chain()
            .insertContent({ type: this.name })
            .createParagraphNear()
            .run();
        },
    };
  },
});
