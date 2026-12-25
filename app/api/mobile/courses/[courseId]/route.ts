import { getI18n } from "@/lib/i18n/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { getCourseDuration } from "@/actions/getCourseDuration";
import { NextRequest, NextResponse } from "next/server";
import { addCorsHeaders, handleCorsPreFlight } from "@/lib/cors";

// Where paid-course enrollment sends the student: the academy's Instagram DM,
// the same link as the web course page's ENROLL_CONTACT. Overridable via env.
const ENROLL_CONTACT =
  process.env.ENROLL_CONTACT_URL || "https://ig.me/m/almrzoq.academy";

export async function OPTIONS(request: NextRequest) {
  return handleCorsPreFlight(request.headers.get("origin") || undefined);
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ courseId: string }> }
) {
  try {
    const { userId } = await auth();
    const { courseId } = await params;

    const course = await db.course.findFirst({
      where: { id: courseId, isPublished: true },
      include: {
        category: true,
        chapters: {
          where: { isPublished: true },
          orderBy: { position: "asc" },
          select: {
            id: true,
            title: true,
            isFree: true,
            lectureId: true,
            userProgress: {
              where: { userId: userId || "" },
              select: { isCompleted: true },
            },
          },
        },
        // Sections, as the web course page groups its chapters.
        lectures: {
          orderBy: { position: "asc" },
          select: { id: true, title: true },
        },
        teachers: {
          select: { id: true, name: true, profileUrl: true },
        },
        purchases: {
          where: { userId: userId || "" },
          select: { id: true },
        },
      },
    });

    if (!course) {
      const notFound = NextResponse.json({ error: (await getI18n()).t.apiErrors.notFound }, { status: 404 });
      return addCorsHeaders(notFound, req);
    }

    const isFree = !course.price || course.price === 0;
    const hasAccess = isFree || course.purchases.length > 0;
    const duration = await getCourseDuration(course.id);

    const response = NextResponse.json({
      id: course.id,
      title: course.title,
      imageUrl: course.imageUrl ?? null,
      description: course.description ?? null,
      category: course.category?.name ?? null,
      duration,
      price: course.price ?? null,
      isFree,
      hasAccess,
      // Deep-link the student to the academy contact for paid enrollment.
      enrollContactUrl: ENROLL_CONTACT,
      masters: course.teachers
        .filter((teacher) => teacher.name)
        .map((teacher) => ({
          id: teacher.id,
          name: teacher.name,
          profileUrl: teacher.profileUrl ?? null,
        })),
      chapters: course.chapters.map((chapter) => ({
        id: chapter.id,
        title: chapter.title,
        isFree: chapter.isFree,
        isLocked: !chapter.isFree && !hasAccess,
        isCompleted: chapter.userProgress[0]?.isCompleted ?? false,
        lectureId: chapter.lectureId ?? null,
      })),
      // Only sections that hold at least one published chapter. Chapters with
      // no section (lectureId null) are listed by the client on their own.
      lectures: course.lectures
        .filter((lecture) => course.chapters.some((c) => c.lectureId === lecture.id))
        .map((lecture) => ({ id: lecture.id, title: lecture.title })),
      chapterCount: course.chapters.length,
    });

    return addCorsHeaders(response, req);
  } catch (error) {
    console.log("[MOBILE_COURSE_DETAIL]", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
