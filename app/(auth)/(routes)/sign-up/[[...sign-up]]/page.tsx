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
import { PasswordInput } from "@/components/ui/password-input";
import { AuthCard } from "@/components/auth/AuthCard";
import { GoogleButton } from "@/components/auth/GoogleButton";
import { useI18n } from "@/components/providers/I18nProvider";
import type { Dictionary } from "@/lib/i18n/dictionaries";

const buildSchema = (t: Dictionary) =>
  z.object({
    name: z.string().min(1, t.auth.nameRequired),
    email: z.string().email(t.auth.emailInvalid),
    password: z.string().min(8, t.auth.passwordMin),
  });
type FormValues = z.infer<ReturnType<typeof buildSchema>>;

function SignUpForm() {
  const searchParams = useSearchParams();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);
  const { t } = useI18n();
  const formSchema = useMemo(() => buildSchema(t), [t]);

  const redirectUrl = searchParams.get("redirect_url") ?? "/";

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", password: "" },
  });

  const onSubmit = async (values: FormValues) => {
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/auth/sign-up", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? t.common.somethingWentWrong);
        return;
      }
      setSentTo(data.email ?? values.email);
    } catch {
      toast.error(t.common.somethingWentWrong);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (sentTo) {
    return (
      <AuthCard title={t.auth.checkEmail} subtitle={t.auth.oneMoreStep}>
        <div className="flex flex-col items-center gap-4 text-center">
          <MailCheck className="h-10 w-10 text-clay" />
          <p className="text-sm text-muted-foreground">
            {t.auth.sentConfirmationA}{" "}
            <span dir="ltr" className="font-semibold text-ink">{sentTo}</span>{t.auth.sentConfirmationB}
          </p>
          <Link
            href={`/sign-in?redirect_url=${encodeURIComponent(redirectUrl)}`}
            className="text-sm font-semibold text-clay hover:underline"
          >
            {t.auth.backToSignIn}
          </Link>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title={t.auth.createAccountTitle} subtitle={t.auth.createAccountSubtitle}>
      <GoogleButton redirectUrl={redirectUrl} />
      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-border" />
        <span className="text-xs uppercase tracking-wider text-muted-foreground">
          {t.auth.or}
        </span>
        <div className="h-px flex-1 bg-border" />
      </div>
      <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Input
            placeholder={t.profile.fullName}
            autoComplete="name"
            disabled={isSubmitting}
            {...form.register("name")}
          />
          {form.formState.errors.name && (
            <p className="mt-1 text-xs text-destructive">
              {form.formState.errors.name.message}
            </p>
          )}
        </div>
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
        <div>
          <PasswordInput
            placeholder={t.auth.passwordHint}
            autoComplete="new-password"
            disabled={isSubmitting}
            {...form.register("password")}
          />
          {form.formState.errors.password && (
            <p className="mt-1 text-xs text-destructive">
              {form.formState.errors.password.message}
            </p>
          )}
        </div>
        <Button type="submit" className="w-full rounded-full" disabled={isSubmitting}>
          {isSubmitting ? t.auth.creatingAccount : t.auth.createAccount}
        </Button>
      </form>
      <p className="mt-6 text-center text-sm text-muted-foreground">
        {t.auth.haveAccount}{" "}
        <Link
          href={`/sign-in?redirect_url=${encodeURIComponent(redirectUrl)}`}
          className="font-semibold text-clay hover:underline"
        >
          {t.common.signIn}
        </Link>
      </p>
    </AuthCard>
  );
}

export default function Page() {
  return (
    <Suspense>
      <SignUpForm />
    </Suspense>
  );
}
