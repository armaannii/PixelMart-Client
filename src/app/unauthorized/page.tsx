import { ShieldAlert } from "lucide-react";
import Link from "next/link";

import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";

export const metadata = {
  title: "Unauthorized · PixelMart",
  description: "You do not have permission to view this page.",
};

export default function UnauthorizedPage() {
  return (
    <Container className="py-20 sm:py-28">
      <div className="mx-auto max-w-xl text-center">
        <span className="mx-auto inline-flex size-14 items-center justify-center rounded-full bg-destructive/15 text-destructive">
          <ShieldAlert className="size-7" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
          Access restricted
        </h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">
          You don&apos;t have permission to view this page with your current account role. Sign in
          with an authorized account or return to the marketplace.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/explore">Explore products</Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/login">Sign in</Link>
          </Button>
        </div>
      </div>
    </Container>
  );
}
