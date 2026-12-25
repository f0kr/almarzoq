"use client"

import { UploadDropzone } from "@/lib/uploadthing"
import { ourFileRouter } from "@/app/api/uploadthing/core"
import { useI18n } from "@/components/providers/I18nProvider"
import { uploadErrorMessage } from "@/lib/uploadError"
import toast from "react-hot-toast"

/** Image size limits in MB, as set in app/api/uploadthing/core.ts. */
const IMAGE_LIMIT_MB: Partial<Record<keyof typeof ourFileRouter, number>> = {
    userAvatar: 4,
    articleCover: 8,
    articleImage: 8,
    courseImage: 4,
    categoryIcon: 4,
    profileUrl: 8,
    masterCover: 8,
}

interface FileUploadProps {
    onChange: (url?: string, name?: string, key?: string) => void
    endpoint: keyof typeof ourFileRouter
    /** Return an error message to reject the file before upload, or null to accept. */
    validate?: (file: File) => Promise<string | null>
}

export default function FileUpload({onChange, endpoint, validate}: FileUploadProps) {
    const { t } = useI18n()
    const imageLimit = IMAGE_LIMIT_MB[endpoint]

    return (
        <UploadDropzone
            onBeforeUploadBegin={async (files) => {
                if (!validate) return files
                for (const file of files) {
                    const error = await validate(file)
                    if (error) {
                        toast.error(error)
                        return []
                    }
                }
                return files
            }}
            appearance={{
                container: "rounded-xl border-[1.5px] border-dashed border-beige bg-paper",
                label: "text-ink text-sm font-semibold hover:text-clay",
                allowedContent: "text-grey",
                uploadIcon: "text-clay",
                button: "rounded-full bg-primary text-sm font-semibold ut-uploading:bg-tan after:bg-tan",
            }}
            content={{
                label: ({ ready }) => (ready ? t.upload.choose : t.common.loading),
                allowedContent: imageLimit
                    ? t.upload.imageUpTo(imageLimit)
                    : endpoint === "chapterVideo"
                      ? t.upload.video
                      : t.upload.attachment,
                button: ({ ready, isUploading, files }) => {
                    if (!ready) return t.common.loading
                    // The library's own progress percentage and cancel icon.
                    if (isUploading) return null
                    return files.length > 0 ? t.upload.uploadButton : t.upload.chooseButton
                },
            }}
            endpoint={endpoint}
            onClientUploadComplete={(res) => {
              if (!res || res.length === 0) return;

              const file = res[0]; 

             console.log("Uploaded file:", file);
             onChange(file.ufsUrl, file.name, file.key);
  }}
            onUploadError={(error: Error) => {
                toast.error(uploadErrorMessage(error, t))
                console.log(error)
            }}
        />
    )
}