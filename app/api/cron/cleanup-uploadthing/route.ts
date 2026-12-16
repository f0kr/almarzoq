import { NextResponse } from "next/server"
import { UTApi } from "uploadthing/server"

import { db } from "@/lib/db"
import { findOrphans, isSuspiciouslyLarge, type UploadedFile } from "@/lib/uploadCleanup"

const utapi = new UTApi()

const PAGE_SIZE = 500
const DELETE_BATCH = 100

/**
 * Deletes UploadThing files that nothing in the database refers to.
 *
 * Authenticated by CRON_SECRET, exactly like /api/cron/publish-articles: the
 * route is exempt from the session gate in middleware.ts (Vercel Cron has no
 * session), so it must check the secret itself and refuse to run without it.
 * Before this check existed, anyone who requested the URL triggered a delete.
 *
 * Call it with `Authorization: Bearer $CRON_SECRET`. Add `?dryRun=1` to see
 * what would be deleted without deleting anything.
 *
 * Safety rails, all fail-closed:
 * - Every column that can hold an upload is collected (see collectCorpus); a
 *   failed query aborts the run before anything is deleted.
 * - Only fully uploaded files older than 7 days are considered.
 * - If the orphans are an implausibly large share of the bucket, nothing is
 *   deleted and the run reports why (lib/uploadCleanup.ts).
 *
 * Adding a new kind of upload? Add the column that stores it to collectCorpus,
 * or this job will eventually delete it.
 */
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET
  if (!secret) {
    console.log("[CRON_UPLOAD_CLEANUP] CRON_SECRET is not set; refusing to run")
    return new NextResponse("CRON_SECRET not configured", { status: 500 })
  }
  if (req.headers.get("authorization") !== `Bearer ${secret}`) {
    return new NextResponse("Unauthorized", { status: 401 })
  }

  const dryRun = new URL(req.url).searchParams.get("dryRun") === "1"

  try {
    const [files, corpus] = await Promise.all([listAllFiles(), collectCorpus()])
    const orphans = findOrphans(files, corpus)

    if (isSuspiciouslyLarge(orphans.length, files.length)) {
      console.log(
        `[CRON_UPLOAD_CLEANUP] refusing: ${orphans.length} of ${files.length} files look unreferenced`
      )
      return NextResponse.json(
        {
          error:
            "Refusing to delete: too many files look unreferenced. Some upload type is probably missing from collectCorpus.",
          totalFiles: files.length,
          orphanCount: orphans.length,
          sample: orphans.slice(0, 20),
        },
        { status: 409 }
      )
    }

    if (!dryRun) {
      for (let i = 0; i < orphans.length; i += DELETE_BATCH) {
        await utapi.deleteFiles(orphans.slice(i, i + DELETE_BATCH))
      }
    }

    console.log(
      `[CRON_UPLOAD_CLEANUP] ${dryRun ? "dry run: would delete" : "deleted"} ${orphans.length} of ${files.length} files`
    )
    // Names and dates make a dry run reviewable by a person, not just countable.
    const byKey = new Map(files.map((file) => [file.key, file]))
    return NextResponse.json({
      dryRun,
      totalFiles: files.length,
      [dryRun ? "wouldDelete" : "deleted"]: orphans.length,
      files: orphans.map((key) => {
        const file = byKey.get(key)
        return {
          key,
          name: file?.name,
          size: file?.size,
          uploadedAt: file ? new Date(file.uploadedAt).toISOString() : undefined,
        }
      }),
    })
  } catch (error) {
    console.log("[CRON_UPLOAD_CLEANUP]", error)
    return new NextResponse("Internal Server Error", { status: 500 })
  }
}

/** The whole bucket — listFiles is paged, and one page used to be all we read. */
async function listAllFiles(): Promise<UploadedFile[]> {
  const files: UploadedFile[] = []
  for (let offset = 0; ; offset += PAGE_SIZE) {
    const page = await utapi.listFiles({ limit: PAGE_SIZE, offset })
    files.push(...page.files)
    if (!page.hasMore || page.files.length === 0) return files
  }
}

/**
 * Every value in the database that can contain an UploadThing key or URL —
 * plain URL columns, stored keys, and HTML that can embed uploaded images.
 * Over-collecting is harmless (it can only keep a file); missing a column
 * deletes that column's files.
 */
async function collectCorpus(): Promise<(string | null)[]> {
  const [
    attachments,
    chapters,
    courses,
    categories,
    teachers,
    users,
    editors,
    articles,
    resources,
    groupUrls,
  ] = await Promise.all([
    // courseAttachment
    db.attachment.findMany({ select: { url: true, key: true } }),
    // chapterVideo, plus anything embedded in the description editor
    db.chapter.findMany({ select: { videoUrl: true, description: true } }),
    // courseImage
    db.course.findMany({ select: { imageUrl: true, description: true } }),
    // categoryIcon
    db.category.findMany({ select: { iconUrl: true } }),
    // profileUrl, masterCover; bio is rich text
    db.teacher.findMany({ select: { profileUrl: true, coverUrl: true, bio: true } }),
    // userAvatar on the account
    db.user.findMany({ select: { imageUrl: true, bio: true } }),
    // userAvatar on the journal profile; articleImage inside the CV
    db.editorProfile.findMany({ select: { avatarUrl: true, cv: true } }),
    // articleCover; articleImage inside the body
    db.article.findMany({ select: { coverUrl: true, coverKey: true, contentHtml: true } }),
    db.articleResource.findMany({ select: { url: true } }),
    db.groupUrl.findMany({ select: { url: true } }),
  ])

  return [
    ...attachments.flatMap((row) => [row.url, row.key]),
    ...chapters.flatMap((row) => [row.videoUrl, row.description]),
    ...courses.flatMap((row) => [row.imageUrl, row.description]),
    ...categories.map((row) => row.iconUrl),
    ...teachers.flatMap((row) => [row.profileUrl, row.coverUrl, row.bio]),
    ...users.flatMap((row) => [row.imageUrl, row.bio]),
    ...editors.flatMap((row) => [row.avatarUrl, row.cv]),
    ...articles.flatMap((row) => [row.coverUrl, row.coverKey, row.contentHtml]),
    ...resources.map((row) => row.url),
    ...groupUrls.map((row) => row.url),
  ]
}
