import type { ReactNode } from "react";

import { Container } from "@/components/layout/container";
import { Reveal } from "@/components/motion/reveal";

/** Centered card layout shared by the login and sign-up pages. */
export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <Container className="py-12 sm:py-20">
      <Reveal className="mx-auto w-full max-w-md">
        <section
          aria-labelledby="auth-heading"
          className="rounded-lg border border-border bg-card p-6 shadow-card sm:p-8"
        >
          <h1 id="auth-heading" className="font-display text-3xl font-extrabold tracking-tight">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">{description}</p>
          <div className="mt-6">{children}</div>
        </section>
        {footer ? (
          <div className="mt-5 text-center text-sm text-muted-foreground">{footer}</div>
        ) : null}
      </Reveal>
    </Container>
  );
}

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm font-medium text-destructive">
      {message}
    </p>
  );
}

export function FormError({ message }: { message?: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="rounded-md border border-destructive/25 bg-destructive/[0.04] px-4 py-3 text-sm font-medium text-destructive"
    >
      {message}
    </div>
  );
}

export function OrDivider() {
  return (
    <div className="flex items-center gap-3" aria-hidden="true">
      <span className="h-px flex-1 bg-border" />
      <span className="text-xs font-medium text-muted-foreground">or continue with email</span>
      <span className="h-px flex-1 bg-border" />
    </div>
  );
}
