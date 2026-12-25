import { db } from "@/lib/db";
import { isTeacher } from "@/lib/teacher";
import { auth } from "@/lib/auth";
import { uniqueSlug } from "@/lib/journal/slug";
import { NextResponse } from "next/server";
import { getI18n } from "@/lib/i18n/server";

export async function POST(req: Request) {
  const { t } = await getI18n();
  try {
    const { userId } = await auth();

    if (!userId || !isTeacher(userId)) {
      return new NextResponse(t.apiErrors.unauthorized, { status: 401 });
    }

    const { name, nameAr, isActive, position } = await req.json();

    const trimmedName = typeof name === "string" ? name.trim() : "";
    if (trimmedName.length < 2) {
      return new NextResponse(t.apiErrors.nameTooShort, { status: 400 });
    }

    const existing = await db.journalCategory.findUnique({
      where: { name: trimmedName },
      select: { id: true },
    });
    if (existing) {
      return new NextResponse(t.apiErrors.categoryExists, { status: 409 });
    }

    const slug = await uniqueSlug(trimmedName, async (candidate) =>
      Boolean(
        await db.journalCategory.findUnique({
          where: { slug: candidate },
          select: { id: true },
        })
      )
    );

    const category = await db.journalCategory.create({
      data: {
        name: trimmedName,
        nameAr: typeof nameAr === "string" && nameAr.trim() ? nameAr.trim() : null,
        slug,
        isActive: typeof isActive === "boolean" ? isActive : true,
        position: Number.isInteger(position) ? position : 0,
      },
    });

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.log("[JOURNAL_CATEGORY_CREATE]", error);
    return new NextResponse(t.apiErrors.serverError, { status: 500 });
  }
}
