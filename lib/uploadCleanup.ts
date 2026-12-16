/**
 * Deciding which UploadThing files are orphans — kept free of I/O so the rule
 * can be tested on its own. The cron route (app/api/cron/cleanup-uploadthing)
 * does the fetching and the deleting.
 *
 * The rule is deliberately "the key appears somewhere", not "a URL we know how
 * to parse points at it". A file is kept if its key occurs anywhere in the
 * text we collected from the database: a stored key, a URL in any of
 * UploadThing's formats (utfs.io/f/…, <app>.ufs.sh/f/…, utfs.io/a/<app>/…), or
 * an <img> buried in article, CV or course HTML. A false match can only ever
 * keep a file, never delete one.
 */

export type UploadedFile = {
  key: string
  name?: string
  size?: number
  status: string
  /** Epoch milliseconds. */
  uploadedAt: number
}

/** Files younger than this are never touched — they may belong to a form that
 * hasn't been saved yet (a cover uploaded, the article still being written). */
export const MIN_AGE_MS = 7 * 24 * 60 * 60 * 1000

/**
 * Above this share of all files, the run refuses to delete anything. A real
 * cleanup removes a handful of abandoned uploads; deleting a quarter of the
 * bucket means a new kind of upload exists that the corpus doesn't cover yet.
 */
export const MAX_DELETE_FRACTION = 0.25
/** …but a small absolute number is always fine, so a tiny bucket isn't stuck. */
export const ALWAYS_OK_COUNT = 10

/** Separates tokens; a key never contains any of these characters. */
const TOKEN_SEPARATOR = /[\s"'<>()=,;?#&/\\]+/

export function findOrphans(
  files: readonly UploadedFile[],
  corpus: readonly (string | null | undefined)[],
  now: number = Date.now()
): string[] {
  const text = corpus.filter((value): value is string => Boolean(value)).join("\n")
  // Fast path: every token in the corpus. Covers keys stored bare and keys as
  // the last segment of a URL.
  const tokens = new Set(text.split(TOKEN_SEPARATOR))

  return files
    .filter((file) => file.status === "Uploaded")
    .filter((file) => now - file.uploadedAt > MIN_AGE_MS)
    .filter((file) => !tokens.has(file.key))
    // Slow path, only for the few files the token set didn't find: a plain
    // substring search, raw and URL-encoded, in case the key sits inside a
    // URL in a shape the tokenizer split differently.
    .filter((file) => !text.includes(file.key) && !text.includes(encodeURIComponent(file.key)))
    .map((file) => file.key)
}

/** Whether a run would delete suspiciously much — see MAX_DELETE_FRACTION. */
export function isSuspiciouslyLarge(orphanCount: number, totalFiles: number): boolean {
  return orphanCount > ALWAYS_OK_COUNT && orphanCount > totalFiles * MAX_DELETE_FRACTION
}
