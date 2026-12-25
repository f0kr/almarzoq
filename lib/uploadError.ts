import type { Dictionary } from "@/lib/i18n/dictionaries"

/**
 * UploadThing reports problems in English ("Invalid config: FileSizeMismatch"),
 * so map the ones a person can act on and give a general message for the rest.
 */
export function uploadErrorMessage(error: Error, t: Dictionary): string {
  const message = error.message ?? ""
  if (/FileSizeMismatch|too large/i.test(message)) return t.upload.tooLarge
  if (/InvalidFileType|UnknownFileType|not allowed/i.test(message)) return t.upload.wrongType
  if (/FileCountMismatch/i.test(message)) return t.upload.tooMany
  return t.upload.failed
}
