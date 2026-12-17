"use client";

import { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { PasswordInput } from "@/components/ui/password-input";
import { useI18n } from "@/components/providers/I18nProvider";

/**
 * Permanent account deletion, shared by the profile page and the public
 * /delete-account page. Password accounts re-enter their password; Google-only
 * accounts just confirm. On success the session cookie is already cleared,
 * so a full reload to the home page signs the browser out.
 */
export default function DeleteAccountForm({ hasPassword }: { hasPassword: boolean }) {
  const { t } = useI18n();
  const [password, setPassword] = useState("");
  const [confirmed, setConfirmed] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const canSubmit = confirmed && (!hasPassword || password.length > 0) && !deleting;

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit) return;
    setDeleting(true);
    try {
      await axios.delete("/api/account", {
        data: { ...(hasPassword && { password }), confirm: true },
      });
      toast.success(t.account.deleted);
      window.location.href = "/";
    } catch (error) {
      const message = axios.isAxiosError(error) ? error.response?.data?.message : null;
      toast.error(message ?? t.common.somethingWentWrong);
      setDeleting(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      <p className="rounded-xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
        {t.account.irreversible}
      </p>

      {hasPassword ? (
        <div className="space-y-2">
          <Label htmlFor="delete-password">{t.account.passwordLabel}</Label>
          <PasswordInput
            id="delete-password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={deleting}
          />
          <p className="text-xs text-grey">{t.account.passwordHint}</p>
        </div>
      ) : (
        <p className="text-sm text-grey">{t.account.googleHint}</p>
      )}

      <div className="flex items-start gap-3">
        <Checkbox
          id="delete-confirm"
          checked={confirmed}
          onCheckedChange={(value) => setConfirmed(value === true)}
          disabled={deleting}
          className="mt-0.5"
        />
        <Label htmlFor="delete-confirm" className="text-sm font-normal leading-snug">
          {t.account.confirmCheckbox}
        </Label>
      </div>

      <Button type="submit" variant="destructive" disabled={!canSubmit}>
        {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
        {deleting ? t.account.deleting : t.account.deleteButton}
      </Button>
    </form>
  );
}
