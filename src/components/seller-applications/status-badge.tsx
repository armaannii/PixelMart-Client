import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { SellerApplicationStatus } from "@/lib/seller-applications-api";

const labels: Record<SellerApplicationStatus, string> = {
  pending: "Pending review",
  approved: "Approved",
  rejected: "Rejected",
};

export function SellerApplicationStatusBadge({ status }: { status: SellerApplicationStatus }) {
  return (
    <Badge
      variant="outline"
      className={cn(
        "border-transparent",
        status === "pending" && "bg-secondary text-secondary-foreground",
        status === "approved" && "bg-accent text-accent-foreground",
        status === "rejected" && "bg-destructive/10 text-destructive",
      )}
    >
      {labels[status]}
    </Badge>
  );
}
