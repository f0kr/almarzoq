"use client"

import axios from "axios"
import { ImagePlus, Loader2 } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import toast from "react-hot-toast"

import FileUpload from "@/components/FileUpload"
import { ArticleEditor } from "@/components/journal/ArticleEditor"
import { AuthorAvatar } from "@/components/journal/AuthorAvatar"
import { useI18n } from "@/components/providers/I18nProvider"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { apiErrorMessage } from "@/lib/journal/apiError"
import { MAX_BIO_LENGTH } from "@/lib/journal/profileLimits"

export type AuthorProfileInitial = {
  displayName: string
  avatarUrl: string | null
  bio: string | null
  cv: string | null
  instagram: string | null
  facebook: string | null
  website: string | null
}

interface AuthorProfileFormProps {
  initial: AuthorProfileInitial
  /** Set when an admin edits someone else's profile. */
  authorId?: string
  /** Public page to link to after saving — only once the author has one. */
  publicHref?: string | null
}

export function AuthorProfileForm({ initial, authorId, publicHref }: AuthorProfileFormProps) {
  const router = useRouter()
  const { t } = useI18n()
  const p = t.journalProfile
  const f = t.journalForm

  const [displayName, setDisplayName] = useState(initial.displayName)
  const [avatarUrl, setAvatarUrl] = useState(initial.avatarUrl)
  const [bio, setBio] = useState(initial.bio ?? "")
  const [cv, setCv] = useState(initial.cv ?? "")
  const [instagram, setInstagram] = useState(initial.instagram ?? "")
  const [facebook, setFacebook] = useState(initial.facebook ?? "")
  const [website, setWebsite] = useState(initial.website ?? "")
  const [busy, setBusy] = useState(false)

  const save = async () => {
    try {
      setBusy(true)
      await axios.patch("/api/journal/profile", {
        authorId,
        displayName,
        avatarUrl,
        bio,
        cv,
        instagram,
        facebook,
        website,
      })
      toast.success(p.saved)
      router.refresh()
    } catch (error) {
      toast.error(apiErrorMessage(error, f.saveFailed))
      console.log(error)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="space-y-8">
      {/* --- Name, picture, short bio ------------------------------------ */}
      <section className="space-y-5 rounded-2xl border border-beige bg-card p-5">
        <h2 className="font-serif text-lg font-semibold">{p.basics}</h2>

        <div className="flex items-start gap-4">
          <AuthorAvatar name={displayName} avatarUrl={avatarUrl} size={64} className="border border-beige" />
          <div className="flex-1">
            <Field label={p.displayName}>
              <Input
                dir="rtl"
                lang="ar"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="الاسم"
              />
            </Field>
          </div>
        </div>

        <Field label={f.picture} hint={f.pictureHint}>
          {avatarUrl ? (
            <Button type="button" variant="ghost" onClick={() => setAvatarUrl(null)}>
              <ImagePlus className="me-2 h-4 w-4" />
              {f.replacePicture}
            </Button>
          ) : (
            <FileUpload
              endpoint="userAvatar"
              onChange={(url) => {
                if (!url) return
                setAvatarUrl(url)
                toast.success(f.pictureUploaded)
              }}
            />
          )}
        </Field>

        <Field label={p.shortBio} hint={p.shortBioHint}>
          <Textarea
            dir="rtl"
            lang="ar"
            rows={3}
            maxLength={MAX_BIO_LENGTH}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="نبذة قصيرة عنك"
          />
          <p className="text-end text-[11px] text-muted-foreground tabular-nums">
            {bio.length}/{MAX_BIO_LENGTH}
          </p>
        </Field>
      </section>

      {/* --- CV ------------------------------------------------------------ */}
      <section className="space-y-3 rounded-2xl border border-beige bg-card p-5">
        <div>
          <h2 className="font-serif text-lg font-semibold">{p.cv}</h2>
          <p className="text-sm text-muted-foreground">{p.cvHint}</p>
        </div>
        <ArticleEditor
          value={cv}
          onChange={setCv}
          disabled={busy}
          placeholder="اكتب سيرتك الذاتية هنا…"
          minHeightClass="min-h-[240px]"
        />
      </section>

      {/* --- Links ----------------------------------------------------------- */}
      <section className="space-y-4 rounded-2xl border border-beige bg-card p-5">
        <h2 className="font-serif text-lg font-semibold">{p.links}</h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Instagram">
            <Input value={instagram} onChange={(e) => setInstagram(e.target.value)} placeholder="@handle" />
          </Field>
          <Field label="Facebook">
            <Input value={facebook} onChange={(e) => setFacebook(e.target.value)} placeholder="@handle" />
          </Field>
          <Field label={t.masterProfile.website}>
            <Input
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
              placeholder="https://…"
              type="url"
            />
          </Field>
        </div>
      </section>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" variant="soft" size="lg" className="h-12" disabled={busy} onClick={save}>
          {busy && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
          {p.save}
        </Button>
        {publicHref ? (
          <Button asChild variant="ghost" size="lg" className="h-12">
            <Link href={publicHref}>{p.viewPage}</Link>
          </Button>
        ) : (
          <p className="text-sm text-muted-foreground">{p.notPublicYet}</p>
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
