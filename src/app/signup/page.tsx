"use client";

import { Check, Eye, EyeOff, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { AuthShell, FieldError, FormError, OrDivider } from "@/components/auth/auth-shell";
import { GoogleButton } from "@/components/auth/google-button";
import { toast } from "@/components/feedback/toaster";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { signUp, useSession } from "@/lib/auth-client";
import {
  getAuthErrorMessage,
  isValidEmail,
  isValidHttpUrl,
  passwordChecks,
  readReturnTo,
} from "@/lib/auth-validators";
import { cn } from "@/lib/utils";

export default function SignupPage() {
  const router = useRouter();
  const { data: session } = useSession();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [image, setImage] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<{
    name?: string;
    email?: string;
    image?: string;
    password?: string;
  }>({});
  const [formError, setFormError] = useState<string | undefined>();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (session?.user) {
      router.replace(readReturnTo());
    }
  }, [router, session]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const errors: typeof fieldErrors = {};
    if (name.trim().length < 2) errors.name = "Enter your name.";
    if (!isValidEmail(email)) errors.email = "Enter a valid email address.";
    if (image.trim() && !isValidHttpUrl(image.trim())) {
      errors.image = "Enter a valid image URL, or leave this empty.";
    }
    if (passwordChecks.some((check) => !check.test(password))) {
      errors.password =
        "Password must be at least 6 characters and include uppercase and lowercase letters.";
    }
    setFieldErrors(errors);
    setFormError(undefined);
    if (Object.keys(errors).length > 0) return;

    setLoading(true);
    // Role is never sent: every registration starts as a Buyer on the server.
    const { error } = await signUp.email({
      name: name.trim(),
      email: email.trim(),
      password,
      image: image.trim() || undefined,
    });
    setLoading(false);

    if (error) {
      const message = getAuthErrorMessage(
        error,
        "Could not create your account. Please try again.",
      );
      setFormError(message);
      toast.error("Could not create account", { description: message });
      return;
    }

    toast.success("Welcome to PixelMart", { description: "Your buyer account is ready." });
    router.push(readReturnTo());
    router.refresh();
  }

  return (
    <AuthShell
      title="Create your account"
      description="Join PixelMart as a buyer. You can apply to become a seller later."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary hover:underline">
            Sign in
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
            <Label htmlFor="signup-name">Name</Label>
            <Input
              id="signup-name"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              value={name}
              disabled={loading}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "signup-name-error" : undefined}
              onChange={(event) => setName(event.target.value)}
            />
            <FieldError id="signup-name-error" message={fieldErrors.name} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="signup-email">Email address</Label>
            <Input
              id="signup-email"
              type="email"
              autoComplete="email"
              placeholder="you@studio.com"
              value={email}
              disabled={loading}
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? "signup-email-error" : undefined}
              onChange={(event) => setEmail(event.target.value)}
            />
            <FieldError id="signup-email-error" message={fieldErrors.email} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="signup-image">
              Profile image URL{" "}
              <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="signup-image"
              type="url"
              autoComplete="photo"
              placeholder="https://example.com/avatar.png"
              value={image}
              disabled={loading}
              aria-invalid={Boolean(fieldErrors.image)}
              aria-describedby={fieldErrors.image ? "signup-image-error" : undefined}
              onChange={(event) => setImage(event.target.value)}
            />
            <FieldError id="signup-image-error" message={fieldErrors.image} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="signup-password">Password</Label>
            <div className="relative">
              <Input
                id="signup-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                className="pr-11"
                value={password}
                disabled={loading}
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby="signup-password-rules signup-password-error"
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
            <ul id="signup-password-rules" className="space-y-1" aria-live="polite">
              {passwordChecks.map((check) => {
                const satisfied = check.test(password);
                return (
                  <li
                    key={check.id}
                    className={cn(
                      "flex items-center gap-1.5 text-xs",
                      satisfied ? "text-accent-foreground" : "text-muted-foreground",
                    )}
                  >
                    {satisfied ? (
                      <Check className="size-3.5" aria-hidden="true" />
                    ) : (
                      <X className="size-3.5" aria-hidden="true" />
                    )}
                    {check.label}
                  </li>
                );
              })}
            </ul>
            <FieldError id="signup-password-error" message={fieldErrors.password} />
          </div>

          <Button type="submit" className="w-full" loading={loading} disabled={loading}>
            Create account
          </Button>
        </form>
      </div>
    </AuthShell>
  );
}
