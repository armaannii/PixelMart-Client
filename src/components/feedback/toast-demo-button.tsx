"use client";

import { Button } from "@/components/ui/button";
import { toast } from "@/components/feedback/toaster";

/** Design-system demo only: shows a toast without sending any data. */
export function ToastDemoButton() {
  return (
    <Button
      type="button"
      variant="outline"
      onClick={() =>
        toast.success("You're on the list", {
          description: "Demo only — nothing was submitted.",
        })
      }
    >
      Show toast
    </Button>
  );
}
