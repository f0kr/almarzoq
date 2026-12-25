"use client";

import { useMemo, useState, Suspense } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { MailCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AuthCard } from "@/components/auth/AuthCard";
import { useI18n } from "@/components/providers/I18nProvider";

type FormValues = { email: string };

function ForgotPasswordForm() {
  const searchParams = useSearchParams();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { t } = useI18n();
  const formSchema = useMemo(
    () => z.object({ email: z.string().email(t.auth.emailInvalid) }),
    [t]
  );

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { email: searchParams.get("email") ?? "" },
  });

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      setSentTo(values.email);
    } catch {
      toast.error(t.common.somethingWentWrong);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (sentTo) {
    return (
      <AuthCard title={t.auth.checkEmail} subtitle={t.auth.linkOnWay}>
        <div className="flex flex-col items-center gap-4 text-center">
          <MailCheck className="h-10 w-10 text-clay" />
          <p className="text-sm text-muted-foreground">
            {t.auth.resetSentA}{" "}
            <span dir="ltr" className="font-semibold text-ink">{sentTo}</span>{t.auth.resetSentB}
          </p>
          <Link
            href="/sign-in"
            className="text-sm font-semibold text-clay hover:underline"
          >
            {t.auth.backToSignIn}
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title={t.auth.forgotTitle}
      subtitle={t.auth.forgotSubtitle}
    >
      <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Input
            type="email"
            placeholder={t.auth.email}
            autoComplete="email"
            disabled={isSubmitting}
            {...form.register("email")}
          />
          {form.formState.errors.email && (
            <p className="mt-1 text-xs text-destructive">
              {form.formState.errors.email.message}
            </p>
          )}
        </div>
        <Button type="submit" className="w-full rounded-full" disabled={isSubmitting}>
          {isSubmitting ? t.auth.sending : t.auth.sendResetLink}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        <Link href="/sign-in" className="font-semibold text-clay hover:underline">
          {t.auth.backToSignIn}
        </Link>
      </p>
    </AuthCard>
  );
}

export default function ForgotPasswordPage() {
  return (
    <Suspense>
      <ForgotPasswordForm />
    </Suspense>
  );
}
