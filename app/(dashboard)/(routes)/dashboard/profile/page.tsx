import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import Reveal from "@/components/Reveal";
import AvatarPicker from "./_components/AvatarPicker";
import ProfileForm from "./_components/ProfileForm";
import PasswordForm from "./_components/PasswordForm";
import DeleteAccountForm from "@/components/account/DeleteAccountForm";
import { getI18n } from "@/lib/i18n/server";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
    const { t } = await getI18n();
    return { title: t.profile.title, robots: { index: false, follow: false } };
}

export default async function ProfilePage() {
    const user = await getCurrentUser();
    const { t } = await getI18n();

    if (!user) {
        return redirect("/");
    }

    return (
        <div className="mx-auto max-w-3xl space-y-6 p-6">
            <div className="space-y-2">
                <Link
                    href="/dashboard"
                    className="inline-flex items-center text-sm text-grey transition hover:text-clay"
                >
                    <ArrowLeft className="me-1.5 h-4 w-4 rtl:rotate-180" />
                    {t.profile.back}
                </Link>
                <h1 className="font-serif text-2xl font-semibold md:text-[28px]">
                    {t.profile.title}
                </h1>
                <p className="text-sm text-grey">
                    {t.profile.lede}
                </p>
            </div>

            <Reveal>
                <section className="rounded-2xl border border-beige bg-card p-6">
                    <AvatarPicker
                        imageUrl={user.imageUrl}
                        name={user.name}
                        email={user.email}
                    />
                </section>
            </Reveal>

            <Reveal delay={70}>
                <section className="rounded-2xl border border-beige bg-card p-6">
                    <h2 className="mb-5 font-serif text-lg font-semibold">
                        {t.profile.personalDetails}
                    </h2>
                    <ProfileForm
                        initialData={{
                            name: user.name,
                            dateOfBirth: user.dateOfBirth
                                ? user.dateOfBirth.toISOString().slice(0, 10)
                                : null,
                            phone: user.phone,
                            gender: user.gender,
                            bio: user.bio,
                        }}
                    />
                </section>
            </Reveal>

            <Reveal delay={140}>
                <section className="rounded-2xl border border-beige bg-card p-6">
                    <h2 className="mb-1 font-serif text-lg font-semibold">{t.profile.security}</h2>
                    <p className="mb-5 text-sm text-grey">
                        {t.profile.signedInAs}{" "}
                        <span dir="ltr" className="font-medium text-ink">{user.email}</span>
                    </p>
                    <PasswordForm hasPassword={!!user.passwordHash} email={user.email} />
                </section>
            </Reveal>

            <Reveal delay={210}>
                <section className="rounded-2xl border border-destructive/30 bg-card p-6">
                    <h2 className="mb-1 font-serif text-lg font-semibold">{t.account.dangerZone}</h2>
                    <p className="mb-5 text-sm text-grey">{t.account.dangerZoneBody}</p>
                    <DeleteAccountForm hasPassword={!!user.passwordHash} />
                </section>
            </Reveal>
        </div>
    );
}
