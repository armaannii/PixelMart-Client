"use client";

import { Scale } from "lucide-react";

import { useCompare } from "@/components/compare/compare-provider";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function CompareToggleButton({
  productId,
  productName,
  className,
}: {
  productId: string;
  productName: string;
  className?: string;
}) {
  const { toggle, isCompared } = useCompare();
  const active = isCompared(productId);

  return (
    <Button
      variant={active ? "default" : "outline"}
      size="sm"
      className={cn("shrink-0", className)}
      aria-pressed={active}
      aria-label={
        active ? `Remove ${productName} from comparison` : `Add ${productName} to comparison`
      }
      onClick={() => toggle(productId, productName)}
    >
      <Scale aria-hidden="true" />
      {active ? "Compared" : "Compare"}
    </Button>
  );
}
