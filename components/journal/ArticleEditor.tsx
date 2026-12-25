"use client"

import { EditorContent, useEditor } from "@tiptap/react"
import StarterKit from "@tiptap/starter-kit"
import Image from "@tiptap/extension-image"
import TextAlign from "@tiptap/extension-text-align"
import { CharacterCount, Placeholder } from "@tiptap/extensions"
import { Figure } from "@/components/journal/FigureExtension"
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Captions,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Link2,
  List,
  ListOrdered,
  Loader2,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
} from "lucide-react"
import { useCallback, useRef, useState } from "react"
import toast from "react-hot-toast"

import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { useUploadThing } from "@/lib/uploadthing"
import { uploadErrorMessage } from "@/lib/uploadError"
import { useI18n } from "@/components/providers/I18nProvider"

interface ArticleEditorProps {
  value: string
  onChange: (html: string) => void
  disabled?: boolean
  /** Empty-editor prompt. Defaults to the article one. */
  placeholder?: string
  /** Height of the writing surface; the CV editor is shorter than an article's. */
  minHeightClass?: string
}

const MAX_IMAGE_BYTES = 8 * 1024 * 1024

export function ArticleEditor({
  value,
  onChange,
  disabled,
  placeholder = "اكتب مقالك هنا…",
  minHeightClass = "min-h-[420px]",
}: ArticleEditorProps) {
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isUploading, setIsUploading] = useState(false)
  const { t } = useI18n()
  const tx = t.journalEditor

  const { startUpload } = useUploadThing("articleImage", {
    onClientUploadComplete: (res) => {
      const uploaded = res?.[0]
      setIsUploading(false)
      if (!uploaded) return
      // New images arrive as captioned figures, cursor in the caption.
      editor?.chain().focus().insertFigure({ src: uploaded.ufsUrl }).run()
    },
    onUploadError: (error) => {
      setIsUploading(false)
      toast.error(uploadErrorMessage(error, t))
    },
  })

  const editor = useEditor({
    // Tiptap renders on the client only; without this Next warns about an SSR
    // mismatch on every mount.
    immediatelyRender: false,
    editable: !disabled,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, HTMLAttributes: { rel: "noopener noreferrer nofollow" } },
      }),
      // Still registered so articles written before captions existed load
      // their bare <img> tags unchanged.
      Image.configure({ HTMLAttributes: { class: "rounded-xl" } }),
      Figure,
      TextAlign.configure({ types: ["heading", "paragraph"] }),
      // showOnlyCurrent: false so every empty caption gets `is-empty`, which
      // the caption placeholder in globals.css keys off. The body placeholder
      // is unaffected: its CSS only matches the first node of an empty editor.
      Placeholder.configure({ placeholder, showOnlyCurrent: false }),
      CharacterCount,
    ],
    content: value,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
    editorProps: {
      attributes: {
        // The article is Arabic: the writing surface is RTL by default, and
        // carries the same class the published article uses so the editor is a
        // true preview rather than an approximation.
        dir: "rtl",
        lang: "ar",
        class: `prose-article ${minHeightClass} px-4 py-4 outline-none`,
      },
    },
  })

  const onPickImage = useCallback(
    async (file: File | undefined) => {
      if (!file) return
      if (file.size > MAX_IMAGE_BYTES) {
        toast.error(tx.imageTooLarge)
        return
      }
      setIsUploading(true)
      await startUpload([file])
    },
    [startUpload, tx]
  )

  const onSetLink = useCallback(() => {
    if (!editor) return
    const previous = editor.getAttributes("link").href as string | undefined
    const url = window.prompt(tx.linkPrompt, previous ?? "https://")

    if (url === null) return
    if (url === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run()
      return
    }
    if (!/^https?:\/\//i.test(url)) {
      toast.error(tx.linkInvalid)
      return
    }
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run()
  }, [editor, tx])

  if (!editor) {
    return (
      <div className="rounded-2xl border border-beige bg-card">
        <div className="h-[480px] animate-pulse rounded-2xl bg-paper" />
      </div>
    )
  }

  const words = editor.storage.characterCount.words()

  return (
    <div
      className="rounded-2xl border border-beige bg-card overflow-hidden"
      // Read by the empty-caption placeholder in globals.css. CSS `content`
      // needs a quoted string, hence JSON.stringify.
      style={{ ["--caption-placeholder" as string]: JSON.stringify(tx.captionPlaceholder) }}
    >
      {/* Toolbar stays LTR: these are tools, not content. */}
      <div className="flex flex-wrap items-center gap-1 border-b border-beige bg-paper px-2 py-2">
        <ToolButton
          onClick={() => editor.chain().focus().toggleBold().run()}
          active={editor.isActive("bold")}
          label={tx.bold}
        >
          <Bold className="h-4 w-4" />
        </ToolButton>
        <ToolButton
          onClick={() => editor.chain().focus().toggleItalic().run()}
          active={editor.isActive("italic")}
          label={tx.italic}
        >
          <Italic className="h-4 w-4" />
        </ToolButton>
        <ToolButton
          onClick={() => editor.chain().focus().toggleUnderline().run()}
          active={editor.isActive("underline")}
          label={tx.underline}
        >
          <Underline className="h-4 w-4" />
        </ToolButton>
        <ToolButton
          onClick={() => editor.chain().focus().toggleStrike().run()}
          active={editor.isActive("strike")}
          label={tx.strike}
        >
          <Strikethrough className="h-4 w-4" />
        </ToolButton>

        <Divider />

        <ToolButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
          active={editor.isActive("heading", { level: 2 })}
          label={tx.heading}
        >
          <Heading2 className="h-4 w-4" />
        </ToolButton>
        <ToolButton
          onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
          active={editor.isActive("heading", { level: 3 })}
          label={tx.subheading}
        >
          <Heading3 className="h-4 w-4" />
        </ToolButton>
        <ToolButton
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          active={editor.isActive("bulletList")}
          label={tx.bulletList}
        >
          <List className="h-4 w-4" />
        </ToolButton>
        <ToolButton
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          active={editor.isActive("orderedList")}
          label={tx.numberedList}
        >
          <ListOrdered className="h-4 w-4" />
        </ToolButton>
        <ToolButton
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          active={editor.isActive("blockquote")}
          label={tx.quote}
        >
          <Quote className="h-4 w-4" />
        </ToolButton>

        <Divider />

        <ToolButton onClick={onSetLink} active={editor.isActive("link")} label={tx.link}>
          <Link2 className="h-4 w-4" />
        </ToolButton>
        <ToolButton
          onClick={() => fileInputRef.current?.click()}
          active={false}
          disabled={isUploading}
          label={tx.insertImage}
        >
          {isUploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ImagePlus className="h-4 w-4" />
          )}
        </ToolButton>
        {/* Only for images inserted before captions existed — new ones are
            figures from the start. */}
        {editor.isActive("image") && (
          <ToolButton
            onClick={() => editor.chain().focus().imageToFigure().run()}
            active={false}
            label={tx.addCaption}
          >
            <Captions className="h-4 w-4" />
          </ToolButton>
        )}

        <Divider />

        {/* Right-aligned first: it's the default for Arabic. */}
        <ToolButton
          onClick={() => editor.chain().focus().setTextAlign("right").run()}
          active={editor.isActive({ textAlign: "right" })}
          label={tx.alignRight}
        >
          <AlignRight className="h-4 w-4" />
        </ToolButton>
        <ToolButton
          onClick={() => editor.chain().focus().setTextAlign("center").run()}
          active={editor.isActive({ textAlign: "center" })}
          label={tx.alignCenter}
        >
          <AlignCenter className="h-4 w-4" />
        </ToolButton>
        <ToolButton
          onClick={() => editor.chain().focus().setTextAlign("left").run()}
          active={editor.isActive({ textAlign: "left" })}
          label={tx.alignLeft}
        >
          <AlignLeft className="h-4 w-4" />
        </ToolButton>
        <ToolButton
          onClick={() => editor.chain().focus().setTextAlign("justify").run()}
          active={editor.isActive({ textAlign: "justify" })}
          label={tx.justify}
        >
          <AlignJustify className="h-4 w-4" />
        </ToolButton>

        <div className="ms-auto flex items-center gap-1">
          <ToolButton
            onClick={() => editor.chain().focus().undo().run()}
            active={false}
            disabled={!editor.can().undo()}
            label={tx.undo}
          >
            <Undo2 className="h-4 w-4" />
          </ToolButton>
          <ToolButton
            onClick={() => editor.chain().focus().redo().run()}
            active={false}
            disabled={!editor.can().redo()}
            label={tx.redo}
          >
            <Redo2 className="h-4 w-4" />
          </ToolButton>
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void onPickImage(e.target.files?.[0])
          // Reset so picking the same file twice still fires a change.
          e.target.value = ""
        }}
      />

      <EditorContent editor={editor} />

      <div className="border-t border-beige bg-paper px-4 py-2 text-xs text-muted-foreground">
        {tx.words(words)}
      </div>
    </div>
  )
}

function Divider() {
  return <span className="mx-1 h-5 w-px bg-beige" aria-hidden />
}

function ToolButton({
  onClick,
  active,
  disabled,
  label,
  children,
}: {
  onClick: () => void
  active: boolean
  disabled?: boolean
  label: string
  children: React.ReactNode
}) {
  return (
    <Button
      type="button"
      size="icon"
      variant="ghost"
      aria-label={label}
      title={label}
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={cn(
        "h-8 w-8 bg-transparent text-foreground hover:bg-beige hover:text-foreground",
        active && "bg-clay text-paper hover:bg-clay hover:text-paper"
      )}
    >
      {children}
    </Button>
  )
}
