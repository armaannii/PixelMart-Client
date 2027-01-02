import type { ReactNode } from "react";

import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils";

/**
 * Editorial section heading: large Space Grotesk title, quiet Inter supporting copy,
 * optional action aligned to the right on larger screens.
 */
export function SectionHeading({
  title,
  description,
  action,
  align = "left",
  className,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  align?: "left" | "center";
  className?: string;
}) {
  return (
    <Reveal className={cn(className)}>
      <div
        className={cn(
          "flex flex-col gap-4",
          align === "center" ? "items-center text-center" : "items-start",
          action && align === "left" && "sm:flex-row sm:items-end sm:justify-between",
        )}
      >
        <div className={cn(align === "center" && "max-w-2xl")}>
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-balance sm:text-4xl">
            {title}
          </h2>
          {description ? (
            <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
              {description}
            </p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
    </Reveal>
  );
}
