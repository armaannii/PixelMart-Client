"use client";

import { ExternalLink } from "lucide-react";
import { useCallback, useEffect, useState, type FormEvent } from "react";

import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { TextBlockSkeleton } from "@/components/feedback/skeletons";
import { toast } from "@/components/feedback/toaster";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  approveSellerVerification,
  listSellerVerifications,
  rejectSellerVerification,
  type SellerVerificationSummary,
} from "@/lib/features-api";
import type { PaginatedResult } from "@/lib/server-api";
import { cn } from "@/lib/utils";

const statusBadgeStyles: Record<string, string> = {
  unverified: "border-transparent bg-secondary text-secondary-foreground",
  pending: "border-transparent bg-secondary text-secondary-foreground",
  verified: "border-transparent bg-accent text-accent-foreground",
  rejected: "border-transparent bg-destructive/10 text-destructive",
};

export default function AdminSellerVerificationsPage() {
  const [result, setResult] = useState<PaginatedResult<SellerVerificationSummary> | null>(null);
  const [status, setStatus] = useState("pending");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [actingId, setActingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setResult(await listSellerVerifications({ status, search, page }));
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Verifications could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    void load();
  }, [load]);

  async function handleApprove(seller: SellerVerificationSummary) {
    if (!window.confirm(`Verify ${seller.name} as a trusted seller?`)) {
      return;
    }
    setActingId(seller.id);
    try {
      await approveSellerVerification(seller.id);
      toast.success("Seller verified", { description: seller.name });
      await load();
    } catch (approveError) {
      toast.error("Could not verify seller", {
        description: approveError instanceof Error ? approveError.message : "Please try again.",
      });
    } finally {
      setActingId(null);
    }
  }

  async function handleReject(
    event: FormEvent<HTMLFormElement>,
    seller: SellerVerificationSummary,
  ) {
    event.preventDefault();
    const trimmed = reason.trim();
    if (trimmed.length < 3) {
      toast.error("Rejection reason required", {
        description: "Tell the seller what to improve (at least 3 characters).",
      });
      return;
    }
    setActingId(seller.id);
    try {
      await rejectSellerVerification(seller.id, trimmed);
      toast.success("Verification rejected", { description: seller.name });
      setRejectingId(null);
      setReason("");
      await load();
    } catch (rejectError) {
      toast.error("Could not reject verification", {
        description: rejectError instanceof Error ? rejectError.message : "Please try again.",
      });
    } finally {
      setActingId(null);
    }
  }

  return (
    <Container className="py-8 sm:py-10">
      <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
        Seller verifications
      </h1>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
        Review sellers requesting a verified badge. Approval is recorded with your admin account;
        rejection requires a reason the seller can act on.
      </p>

      <form
        className="mt-8 flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setSearch(searchInput);
          setPage(1);
        }}
      >
        <div className="grid gap-2">
          <Label htmlFor="verification-status-filter">Status</Label>
          <Select
            id="verification-status-filter"
            className="w-44"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setPage(1);
            }}
          >
            <option value="pending">Pending</option>
            <option value="verified">Verified</option>
            <option value="rejected">Rejected</option>
            <option value="unverified">Unverified</option>
            <option value="all">All sellers</option>
          </Select>
        </div>
        <div className="grid flex-1 gap-2 sm:max-w-xs">
          <Label htmlFor="verification-search">Search name or email</Label>
          <Input
            id="verification-search"
            type="search"
            value={searchInput}
            placeholder="Seller name or email…"
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </div>
        <Button type="submit">Search</Button>
      </form>

      {loading ? (
        <div role="status" className="mt-8">
          <span className="sr-only">Loading verifications…</span>
          <TextBlockSkeleton lines={6} />
        </div>
      ) : error ? (
        <div className="mt-8">
          <ErrorState
            title="Verifications unavailable"
            description={error}
            action={
              <Button variant="outline" onClick={() => void load()}>
                Try again
              </Button>
            }
          />
        </div>
      ) : !result || result.items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No verification requests found"
            description="Nothing matches this filter yet."
          />
        </div>
      ) : (
        <>
          <ul className="mt-8 space-y-5">
            {result.items.map((seller) => (
              <li
                key={seller.id}
                className="rounded-lg border border-border bg-card p-6 shadow-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    {seller.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={seller.avatarUrl}
                        alt={seller.name}
                        loading="lazy"
                        className="size-12 rounded-full object-cover"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="inline-flex size-12 items-center justify-center rounded-full bg-accent font-display font-bold text-accent-foreground"
                      >
                        {seller.name.slice(0, 1)}
                      </span>
                    )}
                    <div>
                      <p className="font-display text-lg font-bold">{seller.name}</p>
                      <p className="text-sm text-muted-foreground">
                        {seller.email} · {seller.role} · {seller.accountStatus}
                      </p>
                    </div>
                  </div>
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold capitalize",
                      statusBadgeStyles[seller.verificationStatus] ?? "",
                    )}
                  >
                    {seller.verificationStatus}
                  </span>
                </div>

                {seller.bio ? (
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">{seller.bio}</p>
                ) : null}
                {seller.verificationNotes ? (
                  <div className="mt-4 rounded-md bg-secondary px-4 py-3 text-sm leading-6 text-secondary-foreground">
                    <p className="font-semibold">Seller notes</p>
                    <p className="mt-1">{seller.verificationNotes}</p>
                  </div>
                ) : null}

                <div className="mt-3 flex flex-wrap gap-3 text-sm">
                  {seller.verificationPortfolioUrl ? (
                    <a
                      href={seller.verificationPortfolioUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Portfolio <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                  ) : null}
                  {seller.verificationWebsiteUrl ? (
                    <a
                      href={seller.verificationWebsiteUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Website <ExternalLink className="size-3.5" aria-hidden="true" />
                    </a>
                  ) : null}
                </div>

                {seller.verificationStatus === "rejected" && seller.verificationRejectionReason ? (
                  <p className="mt-3 rounded-md bg-destructive/[0.06] px-4 py-3 text-sm text-destructive">
                    Rejected: {seller.verificationRejectionReason}
                  </p>
                ) : null}

                {seller.verificationStatus === "pending" ? (
                  rejectingId === seller.id ? (
                    <form
                      onSubmit={(event) => void handleReject(event, seller)}
                      className="mt-4 space-y-3"
                    >
                      <div className="grid gap-2">
                        <Label htmlFor={`verification-reason-${seller.id}`}>
                          Rejection reason (required)
                        </Label>
                        <Textarea
                          id={`verification-reason-${seller.id}`}
                          value={reason}
                          autoFocus
                          placeholder="What should the seller improve before reapplying?"
                          onChange={(event) => setReason(event.target.value)}
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="submit"
                          variant="outline"
                          className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          loading={actingId === seller.id}
                          disabled={actingId === seller.id}
                        >
                          Confirm rejection
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          disabled={actingId === seller.id}
                          onClick={() => {
                            setRejectingId(null);
                            setReason("");
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <div className="mt-4 flex flex-wrap gap-2">
                      <Button
                        loading={actingId === seller.id}
                        disabled={actingId === seller.id}
                        onClick={() => void handleApprove(seller)}
                      >
                        Approve verification
                      </Button>
                      <Button
                        variant="outline"
                        className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                        disabled={actingId === seller.id}
                        onClick={() => {
                          setRejectingId(seller.id);
                          setReason("");
                        }}
                      >
                        Reject
                      </Button>
                    </div>
                  )
                ) : null}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex items-center justify-between gap-3">
            <p className="text-sm text-muted-foreground" role="status">
              Page {result.page} of {result.totalPages} · {result.total} sellers
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={page <= 1 || loading}
                onClick={() => setPage((v) => Math.max(1, v - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                disabled={page >= result.totalPages || loading}
                onClick={() => setPage((v) => v + 1)}
              >
                Next
              </Button>
            </div>
          </div>
        </>
      )}
    </Container>
  );
}
