"use client";

import { Eye, EyeOff } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { AuthShell, FieldError, FormError, OrDivider } from "@/components/auth/auth-shell";
import { GoogleButton } from "@/components/auth/google-button";
import { toast } from "@/components/feedback/toaster";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signIn } from "@/lib/auth-client";
import {
  dashboardPathForRole,
  getAuthErrorMessage,
  isValidEmail,
  readExplicitReturnTo,
} from "@/lib/auth-validators";
import { useRedirectIfAuthenticated } from "@/lib/use-auth-redirect";

export default function LoginPage() {
  const router = useRouter();
  useRedirectIfAuthenticated();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{ email?: string; password?: string }>({});
  const [formError, setFormError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const errors: { email?: string; password?: string } = {};
    if (!isValidEmail(email)) errors.email = "Enter a valid email address.";
    if (!password) errors.password = "Enter your password.";
    setFieldErrors(errors);
    setFormError(undefined);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    const { data, error } = await signIn.email({ email: email.trim(), password });
    setLoading(false);

    if (error) {
      const message = getAuthErrorMessage(error, "Could not sign in. Please try again.");
      setFormError(message);
      toast.error("Could not sign in", { description: message });
      return;
    }

    const role = (data?.user as { role?: string } | undefined)?.role;
    toast.success("Welcome back", { description: "You are signed in." });
    router.push(readExplicitReturnTo() ?? dashboardPathForRole(role));
    router.refresh();
  }

  return (
    <AuthShell
      title="Welcome back"
      description="Sign in to your PixelMart account to buy, sell, and manage your products."
      footer={
        <>
          New to PixelMart?{" "}
          <Link href="/signup" className="font-semibold text-primary hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <div className="space-y-4">
        <GoogleButton onError={setFormError} />
        <OrDivider />
        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <FormError message={formError} />
          <div className="grid gap-2">
            <Label htmlFor="login-email">Email address</Label>
            <Input
              id="login-email"
              type="email"
              autoComplete="email"
              placeholder="you@studio.com"
              value={email}
              disabled={loading}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "login-email-error" : undefined}
              onChange={(event) => setEmail(event.target.value)}
            />
            <FieldError id="login-email-error" message={fieldErrors.email} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="login-password">Password</Label>
            <div className="relative">
              <Input
                id="login-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                className="pr-11"
                value={password}
                disabled={loading}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? "login-password-error" : undefined}
                onChange={(event) => setPassword(event.target.value)}
              />
              <button
                type="button"
                className="absolute right-1.5 top-1/2 inline-flex size-8 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                disabled={loading}
                onClick={() => setShowPassword((value) => !value)}
              >
                {showPassword ? (
                  <EyeOff className="size-4" aria-hidden="true" />
                ) : (
                  <Eye className="size-4" aria-hidden="true" />
                )}
              </button>
            </div>
            <FieldError id="login-password-error" message={fieldErrors.password} />
          </div>

          <Button type="submit" className="w-full" loading={loading} disabled={loading}>
            Sign in
          </Button>
        </form>
      </div>
    </AuthShell>
  );
}
