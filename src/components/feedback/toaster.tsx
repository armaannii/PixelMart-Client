"use client";

import { Toaster as SonnerToaster } from "sonner";

// Re-exported so screens can show toasts without importing sonner directly.
export { toast } from "sonner";

/** Themed toast notifications (Sonner), styled from the design tokens. */
export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-right"
      visibleToasts={3}
      closeButton
      toastOptions={{
        style: {
          background: "hsl(var(--card))",
          border: "1px solid hsl(var(--border))",
          color: "hsl(var(--foreground))",
        },
        classNames: {
          title: "font-display font-bold",
          description: "text-muted-foreground",
        },
      }}
    />
  );
}
