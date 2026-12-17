import { UTApi } from "uploadthing/server";
import { db } from "@/lib/db";
import { isTeacher } from "@/lib/teacher";

export type DeleteAccountResult =
  | { ok: true }
  | { ok: false; reason: "not_found" | "staff" };

/** Only files we host on UploadThing; a Google profile photo isn't ours to delete. */
function uploadThingKey(url: string | null): string | null {
  if (!url) return null;
  try {
    const { hostname, pathname } = new URL(url);
    if (!hostname.endsWith("ufs.sh") && !hostname.endsWith("utfs.io")) return null;
    return pathname.split("/").pop() || null;
  } catch {
    return null;
  }
}

/**
 * Permanently deletes a student's account and their personal data:
 * the user row (and with it any verification tokens), course progress,
 * enrollments, class-group membership, the Stripe customer link and the
 * uploaded profile photo.
 *
 * Kept: FIB payment records (amount, course, date), which the academy needs
 * for its accounts; they hold no name or email once the user row is gone.
 *
 * Teacher and journal-editor accounts are refused: deleting them would also
 * delete or orphan courses and articles, so the academy handles those by hand.
 */
export async function deleteAccount(userId: string): Promise<DeleteAccountResult> {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      role: true,
      imageUrl: true,
      editorProfile: { select: { id: true } },
    },
  });
  if (!user) return { ok: false, reason: "not_found" };
  if (user.role !== "STUDENT" || user.editorProfile || isTeacher(userId)) {
    return { ok: false, reason: "staff" };
  }

  const groups = await db.groupUrl.findMany({
    where: { studentIds: { has: userId } },
    select: { id: true, studentIds: true },
  });

  await db.$transaction([
    db.userProgress.deleteMany({ where: { userId } }),
    db.purchase.deleteMany({ where: { userId } }),
    db.stripeCustomer.deleteMany({ where: { userId } }),
    ...groups.map((group) =>
      db.groupUrl.update({
        where: { id: group.id },
        data: { studentIds: group.studentIds.filter((id) => id !== userId) },
      })
    ),
    db.user.delete({ where: { id: userId } }),
  ]);

  // After the commit: a failed file delete must not undo the account deletion.
  const key = uploadThingKey(user.imageUrl);
  if (key) {
    await new UTApi().deleteFiles(key).catch((error) => {
      console.error("[ACCOUNT_DELETE] avatar cleanup failed", error);
    });
  }

  return { ok: true };
}
