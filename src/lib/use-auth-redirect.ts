"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useSession } from "@/lib/auth-client";
import { readReturnTo } from "@/lib/auth-validators";

/**
 * For guest-only pages (login/signup): when a session already exists,
 * redirect to the preserved return target instead of showing the form.
 */
export function useRedirectIfAuthenticated(): void {
  const router = useRouter();
  const { data: session } = useSession();

  useEffect(() => {
    if (session?.user) {
      router.replace(readReturnTo());
    }
  }, [router, session]);
}
