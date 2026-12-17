import type { Metadata } from "next";
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { getI18n } from "@/lib/i18n/server";
import { Button } from "@/components/ui/button";
import DeleteAccountForm from "@/components/account/DeleteAccountForm";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: t.account.deleteTitle,
    description: t.account.metaDescription,
    alternates: { canonical: "/delete-account" },
  };
}

/**
 * Public account-deletion page: the web link the app stores require. It
 * explains what's deleted; signed-in visitors can delete right here, others
 * are sent to sign in and brought back.
 */
export default async function DeleteAccountPage() {
  const [{ t }, user] = await Promise.all([getI18n(), getCurrentUser()]);

  return (
    <div className="mx-auto max-w-2xl space-y-6 p-6">
      <div className="space-y-2">
        <h1 className="font-serif text-2xl font-semibold md:text-[28px]">{t.account.deleteTitle}</h1>
        <p className="text-sm text-grey">{t.account.deleteLede}</p>
      </div>

      <section className="space-y-4 rounded-2xl border border-beige bg-card p-6">
        <div>
          <h2 className="mb-2 font-serif text-lg font-semibold">{t.account.whatDeleted}</h2>
          <ul className="list-disc space-y-1 ps-5 text-sm">
            {t.account.deletedItems.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="mb-2 font-serif text-lg font-semibold">{t.account.whatKept}</h2>
          <p className="text-sm">{t.account.keptBody}</p>
        </div>
      </section>

      <section className="rounded-2xl border border-beige bg-card p-6">
        {user ? (
          <>
            <p className="mb-5 text-sm text-grey">
              {t.profile.signedInAs}{" "}
              <span dir="ltr" className="font-medium text-ink">{user.email}</span>
            </p>
            <DeleteAccountForm hasPassword={!!user.passwordHash} />
          </>
        ) : (
          <div className="space-y-4">
            <h2 className="font-serif text-lg font-semibold">{t.account.signInToDelete}</h2>
            <p className="text-sm text-grey">{t.account.signInToDeleteBody}</p>
            <Button asChild>
              <Link href={`/sign-in?redirect_url=${encodeURIComponent("/delete-account")}`}>
                {t.common.signIn}
              </Link>
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
