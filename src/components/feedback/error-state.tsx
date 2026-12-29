import type { LucideIcon } from "lucide-react";
import { TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** Explains what went wrong and how to recover. Errors stay calm and specific. */
export function ErrorState({
  icon: Icon = TriangleAlert,
  title = "Something went wrong",
  description = "This content could not be loaded. Check your connection and try again.",
  action,
  className,
}: {
  icon?: LucideIcon;
  title?: string;
  description?: string;
  /** Recovery action, e.g. a retry button supplied by the screen. */
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center rounded-lg border border-destructive/25 bg-destructive/[0.04] px-6 py-12 text-center",
        className,
      )}
    >
      <span className="inline-flex size-12 items-center justify-center rounded-full bg-destructive/10 text-destructive">
        <Icon className="size-6" aria-hidden="true" />
      </span>
      <h3 className="mt-4 font-display text-lg font-bold tracking-tight">{title}</h3>
      <p className="mt-1.5 max-w-sm text-sm leading-6 text-muted-foreground">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
