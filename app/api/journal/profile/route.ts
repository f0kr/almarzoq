import { NextResponse } from "next/server"
import { auth } from "@/lib/auth"
import { db } from "@/lib/db"
import { parseAuthorProfile } from "@/lib/journal/profileInput"
import { isTeacher } from "@/lib/teacher"

/**
 * Save a journal author profile: name, picture, short bio, CV and links.
 *
 * Without `authorId` it is the caller's own profile, created on first save.
 * With one, it is an admin editing someone else's — admins only, and only a
 * profile that already exists.
 */
export async function PATCH(req: Request) {
  try {
    const { userId } = await auth()
    if (!userId) return new NextResponse("Unauthorized", { status: 401 })

    const body = (await req.json()) as Record<string, unknown>
    const authorId = typeof body.authorId === "string" ? body.authorId : null

    const parsed = parseAuthorProfile(body)
    if ("error" in parsed) return new NextResponse(parsed.error, { status: 400 })
    const { data } = parsed

    if (authorId) {
      const target = await db.editorProfile.findUnique({
        where: { id: authorId },
        select: { id: true, userId: true },
      })
      if (!target) return new NextResponse("Not Found", { status: 404 })
      // Your own profile by id is fine; anyone else's needs an admin.
      if (target.userId !== userId && !isTeacher(userId)) {
        return new NextResponse("Unauthorized", { status: 401 })
      }

      const profile = await db.editorProfile.update({
        where: { id: authorId },
        data,
        select: { id: true },
      })
      return NextResponse.json(profile)
    }

    const profile = await db.editorProfile.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
      select: { id: true },
    })
    return NextResponse.json(profile)
  } catch (error) {
    console.log("[JOURNAL_PROFILE]", error)
    return new NextResponse("Internal Server Error", { status: 500 })
  }
}
