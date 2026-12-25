"use client"

import axios from "axios"

import { apiErrorMessage } from "@/lib/journal/apiError"
import { ExternalLink, Loader2, Plus, Send, Trash2, UserRoundPen, X } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import toast from "react-hot-toast"

import FileUpload from "@/components/FileUpload"
import { ArticleEditor } from "@/components/journal/ArticleEditor"
import { AuthorAvatar } from "@/components/journal/AuthorAvatar"
import { CoverImage } from "@/components/journal/CoverImage"
import { ArticleTerms } from "@/components/journal/ArticleTerms"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useI18n } from "@/components/providers/I18nProvider"
import { langAttrs } from "@/lib/lang"

export type ArticleFormCategory = { id: string; name: string; nameAr: string | null }

export type ArticleFormInitial = {
  id?: string
  title: string
  coverUrl: string | null
  coverKey: string | null
  categoryId: string | null
  proposedCategory: string | null
  contentHtml: string
  resources: { label: string; url: string }[]
}

/** The byline the article will carry — edited on the author profile, not here. */
export type ArticleFormAuthor = { displayName: string; avatarUrl: string | null }

interface ArticleFormProps {
  initial: ArticleFormInitial
  categories: ArticleFormCategory[]
  author: ArticleFormAuthor
}

/** The sentinel the category select uses for "none of these". */
const OTHER = "__other__"

export function ArticleForm({ initial, categories, author }: ArticleFormProps) {
  const router = useRouter()
  const { t } = useI18n()
  const f = t.journalForm
  const p = t.journalProfile

  const [title, setTitle] = useState(initial.title)
  const [coverUrl, setCoverUrl] = useState(initial.coverUrl)
  const [coverKey, setCoverKey] = useState(initial.coverKey)
  const [categoryId, setCategoryId] = useState<string>(
    initial.categoryId ?? (initial.proposedCategory ? OTHER : "")
  )
  const [proposedCategory, setProposedCategory] = useState(initial.proposedCategory ?? "")
  const [contentHtml, setContentHtml] = useState(initial.contentHtml)
  const [resources, setResources] = useState(initial.resources)

  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [busy, setBusy] = useState<"draft" | "submit" | null>(null)

  const isEdit = Boolean(initial.id)

  const save = async (action: "draft" | "submit") => {
    if (action === "submit" && !acceptedTerms) {
      toast.error(f.mustAccept)
      return
    }

    const payload = {
      action,
      acceptedTerms,
      title,
      coverUrl,
      coverKey,
      categoryId: categoryId === OTHER || !categoryId ? null : categoryId,
      proposedCategory: categoryId === OTHER ? proposedCategory : null,
      contentHtml,
      resources,
    }

    try {
      setBusy(action)

      if (isEdit) {
        await axios.patch(`/api/journal/articles/${initial.id}`, payload)
      } else {
        await axios.post("/api/journal/articles", payload)
      }

      toast.success(action === "submit" ? f.sentForReview : f.draftSaved)
      router.push("/journal/mine")
      router.refresh()
    } catch (error) {
      // The API answers in the site's language with the specific problem — show that, not a
      // generic failure.
      toast.error(apiErrorMessage(error, f.saveFailed))
      console.log(error)
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-8">
      {/* --- The article ------------------------------------------------- */}
      <section className="space-y-5 rounded-2xl border border-beige bg-card p-5">
        <h2 className="font-serif text-lg font-semibold">{f.theArticle}</h2>

        <Field label={f.title} hint={f.titleHint}>
          <Input
            dir="rtl"
            lang="ar"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="عنوان المقال"
            className="text-lg"
          />
        </Field>

        <Field
          label={f.cover}
          hint={f.coverHint}
        >
          {coverUrl ? (
            // Both places a reader will meet the cover, rendered by the same
            // component: whole on the article page, cropped from the top on
            // the journal's list cards — so the author can see what a crop
            // will cut before publishing.
            <div className="relative space-y-3">
              <CoverImage src={coverUrl} fit="mounted" sizes="(max-width:768px) 100vw, 640px" />
              <div className="flex items-center gap-3">
                <CoverImage
                  src={coverUrl}
                  fit="cover"
                  className="aspect-[16/10] w-40 shrink-0 rounded-xl border border-beige"
                  sizes="160px"
                />
                <p className="text-xs text-muted-foreground">{f.coverCardPreview}</p>
              </div>
              <Button
                type="button"
                size="icon"
                variant="ghost"
                aria-label={f.removeCover}
                className="absolute end-2 top-2 bg-card shadow-sm"
                onClick={() => {
                  setCoverUrl(null)
                  setCoverKey(null)
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ) : (
            <FileUpload
              endpoint="articleCover"
              onChange={(url, _name, key) => {
                if (!url) return
                setCoverUrl(url)
                setCoverKey(key ?? null)
                toast.success(f.coverUploaded)
              }}
            />
          )}
        </Field>

        <Field label={f.category}>
          <Select value={categoryId} onValueChange={setCategoryId}>
            <SelectTrigger>
              <SelectValue placeholder={f.chooseCategory} />
            </SelectTrigger>
            <SelectContent>
              {categories.map((category) => (
                <SelectItem key={category.id} value={category.id}>
                  {category.name}
                  {category.nameAr ? ` · ${category.nameAr}` : ""}
                </SelectItem>
              ))}
              <SelectItem value={OTHER}>{f.other}</SelectItem>
            </SelectContent>
          </Select>

          {categoryId === OTHER && (
            <Input
              dir="rtl"
              lang="ar"
              value={proposedCategory}
              onChange={(e) => setProposedCategory(e.target.value)}
              placeholder="اقترح تصنيفاً"
              className="mt-2"
            />
          )}
        </Field>

        <Field label={f.body}>
          <ArticleEditor value={contentHtml} onChange={setContentHtml} disabled={busy !== null} />
        </Field>
      </section>

      {/* --- Resources ---------------------------------------------------- */}
      <section className="space-y-4 rounded-2xl border border-beige bg-card p-5">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-lg font-semibold">{t.journal.resources}</h2>
            <p className="text-sm text-muted-foreground">
              {f.resourcesHint}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            onClick={() => setResources((rows) => [...rows, { label: "", url: "" }])}
          >
            <Plus className="me-1 h-4 w-4" />
            {f.add}
          </Button>
        </div>

        {resources.length === 0 && (
          <p className="text-sm italic text-muted-foreground">{f.noResources}</p>
        )}

        {resources.map((resource, index) => (
          <div key={index} className="flex flex-col gap-2 sm:flex-row">
            <Input
              dir="rtl"
              lang="ar"
              value={resource.label}
              placeholder="اسم المصدر"
              onChange={(e) =>
                setResources((rows) =>
                  rows.map((row, i) => (i === index ? { ...row, label: e.target.value } : row))
                )
              }
              className="sm:flex-1"
            />
            <Input
              value={resource.url}
              placeholder="https://…"
              type="url"
              onChange={(e) =>
                setResources((rows) =>
                  rows.map((row, i) => (i === index ? { ...row, url: e.target.value } : row))
                )
              }
              className="sm:flex-1"
            />
            <Button
              type="button"
              size="icon"
              variant="ghost"
              aria-label={f.removeResource}
              onClick={() => setResources((rows) => rows.filter((_, i) => i !== index))}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}
      </section>

      {/* --- The byline --------------------------------------------------- */}
      {/* Lives on the author profile. It opens in a new tab so a half-written
          article is never lost on the way there. */}
      <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-beige bg-card p-5">
        <AuthorAvatar name={author.displayName} avatarUrl={author.avatarUrl} size={52} />
        <div className="min-w-0 flex-1">
          <p className="text-xs text-muted-foreground">{p.writingAs}</p>
          <p {...langAttrs(author.displayName)} className="truncate font-semibold text-foreground">
            {author.displayName}
          </p>
          <p className="mt-1 text-xs text-muted-foreground">{p.writingAsHint}</p>
        </div>
        <Button asChild variant="outline">
          <a href="/journal/profile" target="_blank" rel="noopener">
            <UserRoundPen className="me-1.5 h-4 w-4" />
            {p.editInNewTab}
            <ExternalLink className="ms-1.5 h-3.5 w-3.5 opacity-60" />
          </a>
        </Button>
      </section>

      <ArticleTerms
        checked={acceptedTerms}
        onCheckedChange={setAcceptedTerms}
        disabled={busy !== null}
      />

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="soft"
          size="lg"
          className="h-12"
          disabled={busy !== null || !acceptedTerms}
          onClick={() => save("submit")}
        >
          {busy === "submit" ? (
            <Loader2 className="me-2 h-4 w-4 animate-spin" />
          ) : (
            <Send className="me-2 h-4 w-4" />
          )}
          {f.submit}
        </Button>
        <Button
          type="button"
          variant="default"
          size="lg"
          className="h-12"
          disabled={busy !== null}
          onClick={() => save("draft")}
        >
          {busy === "draft" && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
          {f.saveDraft}
        </Button>
        {!acceptedTerms && (
          <p className="text-sm text-muted-foreground">
            {f.acceptToSubmit}
          </p>
        )}
      </div>
    </div>
  )
}

function Field({
  label,
  hint,
  children,
}: {
  label: string
  hint?: string
  children: React.ReactNode
}) {
  return (
    <div className="space-y-1.5">
      <label className="text-sm font-semibold text-foreground">{label}</label>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
      {children}
    </div>
  )
}
