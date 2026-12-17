import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { auth, SESSION_COOKIE, verifyPassword } from "@/lib/auth";
import { deleteAccount } from "@/lib/account/deleteAccount";
import { getI18n } from "@/lib/i18n/server";
import { addCorsHeaders, handleCorsPreFlight } from "@/lib/cors";

const schema = z.object({
  /** Required for accounts that have a password; Google-only accounts have none. */
  password: z.string().max(200).optional(),
  /** The user ticked "I understand this can't be undone". */
  confirm: z.literal(true),
});

export async function OPTIONS(req: NextRequest) {
  return handleCorsPreFlight(req.headers.get("origin") || undefined);
}

/**
 * Deletes the signed-in user's account. Used by the web profile page, the
 * public /delete-account page and the mobile app (Bearer token).
 */
export async function DELETE(req: NextRequest) {
  const { t } = await getI18n();
  const respond = async (): Promise<NextResponse> => {
    try {
      const { userId } = await auth();
      if (!userId) return new NextResponse("Unauthorized", { status: 401 });

      const parsed = schema.safeParse(await req.json().catch(() => null));
      if (!parsed.success) {
        return NextResponse.json({ message: t.account.confirmRequired }, { status: 400 });
      }

      const user = await db.user.findUnique({
        where: { id: userId },
        select: { passwordHash: true },
      });
      if (!user) return new NextResponse("Unauthorized", { status: 401 });

      if (user.passwordHash) {
        const password = parsed.data.password ?? "";
        if (!password || !(await verifyPassword(password, user.passwordHash))) {
          return NextResponse.json({ message: t.account.passwordIncorrect }, { status: 400 });
        }
      }

      const result = await deleteAccount(userId);
      if (!result.ok) {
        if (result.reason === "staff") {
          return NextResponse.json({ message: t.account.staffBlocked }, { status: 403 });
        }
        return new NextResponse("Unauthorized", { status: 401 });
      }

      const response = NextResponse.json({ success: true });
      response.cookies.set(SESSION_COOKIE, "", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 0,
      });
      return response;
    } catch (error) {
      console.error("[ACCOUNT_DELETE]", error);
      return NextResponse.json({ message: t.common.somethingWentWrong }, { status: 500 });
    }
  };
  return addCorsHeaders(await respond(), req);
}
