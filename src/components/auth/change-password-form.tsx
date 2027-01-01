"use client";

import { useState, type FormEvent } from "react";

import { FieldError, FormError } from "@/components/auth/auth-shell";
import { toast } from "@/components/feedback/toaster";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";
import { getAuthErrorMessage } from "@/lib/auth-validators";

/**
 * Password change for signed-in users (all roles). Validates locally with the
 * same policy the server enforces (6+ chars, upper + lower), then calls
 * Better Auth's changePassword with the current password. On success the
 * session is kept (Better Auth refreshes it) — other devices keep their
 * sessions until expiry.
 */
export function ChangePasswordForm() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors: Record<string, string> = {};
    if (!currentPassword) errors.currentPassword = "Enter your current password.";
    if (newPassword.length < 6 || !/[A-Z]/.test(newPassword) || !/[a-z]/.test(newPassword)) {
      errors.newPassword =
        "Password must be at least 6 characters and include uppercase and lowercase letters.";
    }
    if (confirmPassword !== newPassword) {
      errors.confirmPassword = "Passwords do not match.";
    }
    setFieldErrors(errors);
    setFormError(undefined);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    try {
      const { error } = await authClient.changePassword({ currentPassword, newPassword });
      if (error) {
        const message = getAuthErrorMessage(error, "Could not change your password.");
        setFormError(message);
        toast.error("Could not change password", { description: message });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      toast.success("Password changed", { description: "Your password was updated." });
    } catch (actionError) {
      const message =
        actionError instanceof Error ? actionError.message : "Could not change your password.";
      setFormError(message);
      toast.error("Could not change password", { description: message });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section
      aria-labelledby="change-password-heading"
      className="rounded-lg border border-border bg-card p-6 shadow-card"
    >
      <h2
        id="change-password-heading"
        className="font-display text-xl font-extrabold tracking-tight"
      >
        Change password
      </h2>
      <p className="mt-1 text-sm leading-6 text-muted-foreground">
        Enter your current password and choose a new one (at least 6 characters with uppercase and
        lowercase letters).
      </p>
      <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
        <FormError message={formError} />
        <div className="grid gap-2">
          <Label htmlFor="change-current-password">Current password</Label>
          <Input
            id="change-current-password"
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            disabled={saving}
            aria-invalid={Boolean(fieldErrors.currentPassword)}
            aria-describedby={
              fieldErrors.currentPassword ? "change-current-password-error" : undefined
            }
            onChange={(event) => setCurrentPassword(event.target.value)}
          />
          <FieldError id="change-current-password-error" message={fieldErrors.currentPassword} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="change-new-password">New password</Label>
          <Input
            id="change-new-password"
            type="password"
            autoComplete="new-password"
            value={newPassword}
            disabled={saving}
            aria-invalid={Boolean(fieldErrors.newPassword)}
            aria-describedby={fieldErrors.newPassword ? "change-new-password-error" : undefined}
            onChange={(event) => setNewPassword(event.target.value)}
          />
          <FieldError id="change-new-password-error" message={fieldErrors.newPassword} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="change-confirm-password">Confirm new password</Label>
          <Input
            id="change-confirm-password"
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            disabled={saving}
            aria-invalid={Boolean(fieldErrors.confirmPassword)}
            aria-describedby={
              fieldErrors.confirmPassword ? "change-confirm-password-error" : undefined
            }
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
          <FieldError id="change-confirm-password-error" message={fieldErrors.confirmPassword} />
        </div>
        <Button type="submit" loading={saving} disabled={saving}>
          Change password
        </Button>
      </form>
    </section>
  );
}
