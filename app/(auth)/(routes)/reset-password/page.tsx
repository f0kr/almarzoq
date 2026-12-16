"use client";

import { useMemo, useState, Suspense } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { PasswordInput } from "@/components/ui/password-input";
import { AuthCard } from "@/components/auth/AuthCard";
import { useSession } from "@/components/providers/SessionProvider";
import { useI18n } from "@/components/providers/I18nProvider";
import type { Dictionary } from "@/lib/i18n/dictionaries";

const buildSchema = (t: Dictionary) =>
  z
    .object({
      newPassword: z.string().min(8, t.auth.passwordMin),
      confirmPassword: z.string(),
    })
    .refine((data) => data.newPassword === data.confirmPassword, {
      message: t.auth.passwordsMismatch,
      path: ["confirmPassword"],
    });
type FormValues = z.infer<ReturnType<typeof buildSchema>>;

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useSession();
  const { t } = useI18n();
  const formSchema = useMemo(() => buildSchema(t), [t]);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const token = searchParams.get("token");

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { newPassword: "", confirmPassword: "" },
  });

  const onSubmit = async (values: FormValues) => {
    if (!token) {
      toast.error(t.auth.resetInvalid);
      return;
    }
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword: values.newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? t.common.somethingWentWrong);
        return;
      }
      toast.success(t.profile.passwordUpdated);
      await refresh();
      router.push("/dashboard");
      router.refresh();
    } catch {
      toast.error(t.common.somethingWentWrong);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!token) {
    return (
      <AuthCard title={t.auth.invalidLink} subtitle={t.auth.invalidLinkSubtitle}>
        <p className="text-center text-sm text-muted-foreground">
          <Link href="/forgot-password" className="font-semibold text-clay hover:underline">
            {t.auth.requestNewLink}
          </Link>
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t.auth.newPasswordTitle} subtitle={t.auth.newPasswordSubtitle}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <PasswordInput
            placeholder={t.profile.newPassword}
            autoComplete="new-password"
            disabled={isSubmitting}
            {...form.register("newPassword")}
          />
          {form.formState.errors.newPassword && (
            <p className="mt-1 text-xs text-destructive">
              {form.formState.errors.newPassword.message}
            </p>
          )}
        </div>
        <div>
          <PasswordInput
            placeholder={t.profile.confirmNewPassword}
            autoComplete="new-password"
            disabled={isSubmitting}
            {...form.register("confirmPassword")}
          />
          {form.formState.errors.confirmPassword && (
            <p className="mt-1 text-xs text-destructive">
              {form.formState.errors.confirmPassword.message}
            </p>
          )}
        </div>
        <Button type="submit" className="w-full rounded-full" disabled={isSubmitting}>
          {isSubmitting ? t.auth.updating : t.profile.updatePassword}
        </Button>
      </form>
    </AuthCard>
  );
}

export default function Page() {
  return (
    <Suspense>
      <ResetPasswordForm />
    </Suspense>
  );
}
