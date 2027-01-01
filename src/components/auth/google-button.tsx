"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/feedback/toaster";
import { signIn } from "@/lib/auth-client";
import { readReturnTo } from "@/lib/auth-validators";

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true" focusable="false">
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.9-.1-1.5-.3-2.2H12v4.3h6.5c-.3 1.4-1.7 2.6-3.6 2.6-2.2 0-4-1.8-4-4s1.8-4 4-4c1.2 0 2 .5 2.6 1l3.5-3.4C18.9 4.6 17.1 3.8 12 3.8 6.4 3.8 1.8 7.4 1.8 12S6.4 20.2 12 20.2c5.2 0 9.5-3.6 9.5-8.2 0-.3 0-.5 0-.7Z"
      />
    </svg>
  );
}

/** Starts Google OAuth through Better Auth; the browser redirects to Google and back. */
export function GoogleButton({ onError }: { onError?: (message: string) => void }) {
  const [loading, setLoading] = useState(false);

  async function handleClick() {
    setLoading(true);
    const returnTo = readReturnTo();
    const callbackURL =
      typeof window !== "undefined" ? `${window.location.origin}${returnTo}` : returnTo;
    const { error } = await signIn.social({ provider: "google", callbackURL });
    if (error) {
      setLoading(false);
      const message = "Could not continue with Google. Please try again or use email instead.";
      onError?.(message);
      toast.error("Google sign-in failed", { description: message });
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      className="w-full"
      loading={loading}
      disabled={loading}
      onClick={handleClick}
    >
      <GoogleIcon />
      Continue with Google
    </Button>
  );
}
