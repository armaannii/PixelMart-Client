"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { NotificationBell } from "@/components/notifications/notification-bell";
import { toast } from "@/components/feedback/toaster";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { signOut, useSession } from "@/lib/auth-client";
import { cn } from "@/lib/utils";

const navLinks = [
  { label: "Marketplace", href: "/explore" },
  { label: "AI Discover", href: "/recommendations" },
  { label: "Trending", href: "/#trending" },
  { label: "My Orders", href: "/orders" },
  { label: "Sell on PixelMart", href: "/sell" },
];

export function Logo() {
  return (
    <Link
      href="/"
      className="inline-flex items-baseline gap-1.5 rounded-sm font-display text-xl font-extrabold tracking-tight text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      aria-label="PixelMart home"
    >
      <span
        aria-hidden="true"
        className="inline-block size-2.5 translate-y-[-1px] rounded-[3px] bg-coral"
      />
      PixelMart
    </Link>
  );
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function Navbar() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // An expired session is treated exactly like a signed-out visitor.
  const expiresAt = session?.session?.expiresAt
    ? new Date(session.session.expiresAt).getTime()
    : null;
  const user = expiresAt !== null && expiresAt < Date.now() ? null : (session?.user ?? null);

  async function handleSignOut() {
    setSigningOut(true);
    const { error } = await signOut();
    setSigningOut(false);
    setOpen(false);

    if (error) {
      toast.error("Could not sign out", { description: "Please try again." });
      return;
    }

    toast.success("Signed out", { description: "You have been signed out." });
    router.push("/");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <nav
        className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
        aria-label="Main"
      >
        <Logo />

        <ul className="hidden items-center gap-1 md:flex">
          {navLinks.map((link) => (
            <li key={link.label}>
              <Link
                href={link.href}
                className="rounded-md px-3.5 py-2 text-sm font-medium text-foreground/75 transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {link.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex" role="status">
          {isPending ? (
            <>
              <Skeleton className="h-9 w-20" />
              <Skeleton className="h-9 w-24" />
              <span className="sr-only">Checking your session…</span>
            </>
          ) : user ? (
            <>
              <NotificationBell />
              <span className="flex max-w-44 items-center gap-2 text-sm font-medium text-foreground/80">
                <span
                  aria-hidden="true"
                  className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-accent font-display text-xs font-bold text-accent-foreground"
                >
                  {initials(user.name)}
                </span>
                <span className="truncate">{user.name}</span>
              </span>
              <Button
                variant="ghost"
                loading={signingOut}
                disabled={signingOut}
                onClick={handleSignOut}
              >
                Sign out
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" asChild>
                <Link href="/login">Sign in</Link>
              </Button>
              <Button asChild>
                <Link href="/signup">Get started</Link>
              </Button>
            </>
          )}
        </div>

        <div className="flex items-center gap-1 md:hidden">
          <NotificationBell />
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((value) => !value)}
          >
            <span className="relative block h-5 w-5" aria-hidden="true">
              <span
                className={cn(
                  "absolute left-0 top-[5px] h-0.5 w-5 rounded bg-current transition-transform duration-200",
                  open && "translate-y-[3px] rotate-45",
                )}
              />
              <span
                className={cn(
                  "absolute left-0 top-[13px] h-0.5 w-5 rounded bg-current transition-transform duration-200",
                  open && "-translate-y-[3px] -rotate-45",
                )}
              />
            </span>
          </Button>
        </div>
      </nav>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id="mobile-nav"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-border md:hidden"
          >
            <ul className="space-y-1 px-4 py-4 sm:px-6">
              {navLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-md px-3 py-2.5 text-base font-medium text-foreground/80 transition-colors hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              {isPending ? (
                <li className="px-3 pt-3" role="status">
                  <Skeleton className="h-11 w-full" />
                  <span className="sr-only">Checking your session…</span>
                </li>
              ) : user ? (
                <li className="px-3 pt-3">
                  <p className="truncate pb-2 text-sm text-muted-foreground">
                    Signed in as {user.email}
                  </p>
                  <Button
                    variant="outline"
                    className="w-full"
                    loading={signingOut}
                    disabled={signingOut}
                    onClick={handleSignOut}
                  >
                    Sign out
                  </Button>
                </li>
              ) : (
                <li className="flex gap-2 px-3 pt-3">
                  <Button variant="outline" className="flex-1" asChild>
                    <Link href="/login" onClick={() => setOpen(false)}>
                      Sign in
                    </Link>
                  </Button>
                  <Button className="flex-1" asChild>
                    <Link href="/signup" onClick={() => setOpen(false)}>
                      Get started
                    </Link>
                  </Button>
                </li>
              )}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
