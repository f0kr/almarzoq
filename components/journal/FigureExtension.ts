import { Node, mergeAttributes } from "@tiptap/core"
import { NodeSelection } from "@tiptap/pm/state"

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    figure: {
      /** Insert an image with an (initially empty) caption under it. */
      insertFigure: (attrs: { src: string; alt?: string | null }) => ReturnType
      /** Turn the selected bare image into a captioned figure. */
      imageToFigure: () => ReturnType
    }
  }
}

/**
 * An article image with a caption the writer types directly beneath it.
 *
 * Serialises to `<figure><img><figcaption>…</figcaption></figure>`, which the
 * sanitizer already allows and `.prose-article` already styles (small, grey,
 * centred). The caption is the node's own inline content, so it is edited in
 * place like any paragraph — no dialog — and may be left empty: an empty
 * `<figcaption>` is hidden on the published page.
 *
 * Bare `<img>` nodes from articles written before captions existed still load
 * through the stock Image extension; `imageToFigure` upgrades one on demand.
 */
export const Figure = Node.create({
  name: "figure",
  group: "block",
  content: "inline*",
  marks: "bold italic link",
  draggable: true,
  // Keeps Backspace/Delete in the caption from merging it into the
  // neighbouring paragraph (and dragging the image along with it).
  isolating: true,

  addAttributes() {
    return {
      src: { default: null },
      alt: { default: null },
    }
  },

  parseHTML() {
    return [
      {
        tag: "figure",
        contentElement: "figcaption",
        getAttrs: (element) => {
          const img = (element as HTMLElement).querySelector("img")
          if (!img?.getAttribute("src")) return false
          return { src: img.getAttribute("src"), alt: img.getAttribute("alt") }
        },
      },
    ]
  },

  renderHTML({ node, HTMLAttributes }) {
    const caption = node.textContent.trim()
    return [
      "figure",
      {},
      [
        "img",
        mergeAttributes({
          src: HTMLAttributes.src,
          // The caption doubles as alt text when the writer gave none, so a
          // captioned image is never silent to a screen reader.
          alt: HTMLAttributes.alt || caption,
          class: "rounded-xl",
        }),
      ],
      ["figcaption", 0],
    ]
  },

  addCommands() {
    return {
      insertFigure:
        ({ src, alt }) =>
        ({ commands }) =>
          commands.insertContent({ type: this.name, attrs: { src, alt: alt ?? null } }),

      imageToFigure:
        () =>
        ({ state, chain }) => {
          const { selection } = state
          if (!(selection instanceof NodeSelection) || selection.node.type.name !== "image") {
            return false
          }
          const { src, alt } = selection.node.attrs
          return chain()
            .insertContentAt(
              { from: selection.from, to: selection.to },
              { type: this.name, attrs: { src, alt } }
            )
            // Land the cursor in the new, empty caption.
            .setTextSelection(selection.from + 1)
            .run()
        },
    }
  },

  addKeyboardShortcuts() {
    return {
      // Enter finishes the caption and continues writing below the image,
      // instead of splitting the caption into a second figure.
      Enter: ({ editor }) => {
        const { $from } = editor.state.selection
        if ($from.parent.type.name !== this.name) return false
        const after = $from.after()
        // Reuse an empty paragraph that already follows (Tiptap adds one after
        // a block inserted at the end) rather than stacking a second.
        const next = editor.state.doc.nodeAt(after)
        if (next?.type.name === "paragraph" && next.content.size === 0) {
          return editor.commands.setTextSelection(after + 1)
        }
        return editor
          .chain()
          .insertContentAt(after, { type: "paragraph" })
          .setTextSelection(after + 1)
          .run()
      },
      // Backspace at the start of the caption: an empty caption deletes the
      // whole figure; a filled one selects it first, so a second press deletes
      // it. Without this, `isolating` would make the image undeletable from
      // the keyboard.
      Backspace: ({ editor }) => {
        const { $from, empty } = editor.state.selection
        if (!empty || $from.parent.type.name !== this.name || $from.parentOffset !== 0) {
          return false
        }
        const pos = $from.before()
        if ($from.parent.content.size === 0) {
          return editor.chain().deleteRange({ from: pos, to: $from.after() }).run()
        }
        return editor.commands.setNodeSelection(pos)
      },
    }
  },
})
