import { Button } from "@/components/ui/button";

/**
 * Previous/Next pagination row shared by the dashboard and admin lists:
 * "Page X of Y · N <label>" status text plus bounded step buttons.
 */
export function PaginationControls({
  page,
  totalPages,
  total,
  label,
  loading = false,
  onPageChange,
}: {
  page: number;
  totalPages: number;
  total: number;
  label: string;
  loading?: boolean;
  onPageChange: (page: number) => void;
}) {
  return (
    <div className="mt-6 flex items-center justify-between gap-3">
      <p className="text-sm text-muted-foreground" role="status">
        Page {page} of {totalPages} · {total} {label}
      </p>
      <div className="flex gap-2">
        <Button
          variant="outline"
          disabled={page <= 1 || loading}
          onClick={() => onPageChange(Math.max(1, page - 1))}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          disabled={page >= totalPages || loading}
          onClick={() => onPageChange(page + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
