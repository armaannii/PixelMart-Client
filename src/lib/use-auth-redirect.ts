"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useSession } from "@/lib/auth-client";
import { dashboardPathForRole, readExplicitReturnTo } from "@/lib/auth-validators";

/**
 * For guest-only pages (login/signup): when a session already exists,
 * redirect to the preserved return target or the user's role dashboard.
 */
export function useRedirectIfAuthenticated(): void {
  const router = useRouter();
  const { data: session } = useSession();

  useEffect(() => {
    if (session?.user) {
      const role = (session.user as { role?: string }).role;
      router.replace(readExplicitReturnTo() ?? dashboardPathForRole(role));
    }
  }, [router, session]);
}
