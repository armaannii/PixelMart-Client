"use client";

import { ExternalLink, ShieldAlert } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";

import { SellerApplicationStatusBadge } from "@/components/seller-applications/status-badge";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { TextBlockSkeleton } from "@/components/feedback/skeletons";
import { toast } from "@/components/feedback/toaster";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { fetchCurrentUser } from "@/lib/seller-applications-api";
import {
  approveSellerApplication,
  listAdminSellerApplications,
  rejectSellerApplication,
  type SellerApplicationSummary,
} from "@/lib/seller-applications-api";
import type { PaginatedResult } from "@/lib/server-api";
import { useSession } from "@/lib/auth-client";

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(value));
}

export default function AdminApplicationsPage() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [applications, setApplications] =
    useState<PaginatedResult<SellerApplicationSummary> | null>(null);
  const [statusFilter, setStatusFilter] = useState("pending");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [actingId, setActingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await listAdminSellerApplications({ status: statusFilter, search, page });
      setApplications(result);
    } catch (loadError) {
      setError(
        loadError instanceof Error ? loadError.message : "Applications could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter]);

  useEffect(() => {
    if (!sessionPending && !session?.user) {
      router.replace("/login?returnTo=%2Fadmin%2Fapplications");
      return;
    }
    if (!session?.user) return;

    let cancelled = false;
    (async () => {
      try {
        const current = await fetchCurrentUser();
        if (!cancelled) setIsAdmin(current.role === "Admin");
      } catch {
        if (!cancelled) setIsAdmin(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router, session?.user, sessionPending]);

  useEffect(() => {
    if (isAdmin) {
      void load();
    }
  }, [isAdmin, load]);

  async function handleApprove(application: SellerApplicationSummary) {
    const confirmed = window.confirm(
      `Approve ${application.storeName}? ${application.applicant?.name ?? "The applicant"} will immediately become a Seller.`,
    );
    if (!confirmed) return;

    setActingId(application.id);
    try {
      await approveSellerApplication(application.id);
      toast.success("Application approved", {
        description: `${application.applicant?.name ?? "Applicant"} is now a Seller.`,
      });
      await load();
    } catch (approveError) {
      toast.error("Could not approve", {
        description: approveError instanceof Error ? approveError.message : "Please try again.",
      });
    } finally {
      setActingId(null);
    }
  }

  async function handleReject(
    event: FormEvent<HTMLFormElement>,
    application: SellerApplicationSummary,
  ) {
    event.preventDefault();
    const reason = rejectReason.trim();
    if (reason.length < 3) {
      toast.error("Rejection reason required", {
        description: "Tell the applicant what to improve (at least 3 characters).",
      });
      return;
    }

    setActingId(application.id);
    try {
      await rejectSellerApplication(application.id, reason);
      toast.success("Application rejected", { description: application.storeName });
      setRejectingId(null);
      setRejectReason("");
      await load();
    } catch (rejectError) {
      toast.error("Could not reject", {
        description: rejectError instanceof Error ? rejectError.message : "Please try again.",
      });
    } finally {
      setActingId(null);
    }
  }

  if (sessionPending || isAdmin === null) {
    return (
      <Container className="py-10 sm:py-14">
        <div role="status" className="mx-auto max-w-4xl space-y-4">
          <span className="sr-only">Checking admin access…</span>
          <Skeleton className="h-10 w-64" aria-hidden="true" />
          <TextBlockSkeleton lines={5} />
        </div>
      </Container>
    );
  }

  if (!isAdmin) {
    return (
      <Container className="py-10 sm:py-14">
        <div className="mx-auto max-w-2xl">
          <ErrorState
            icon={ShieldAlert}
            title="Admins only"
            description="This page reviews seller applications and is restricted to Admin accounts."
            action={
              <Button variant="outline" asChild>
                <Link href="/">Back to marketplace</Link>
              </Button>
            }
          />
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-10 sm:py-14">
      <h1 className="font-display text-4xl font-extrabold tracking-tight sm:text-5xl">
        Seller applications
      </h1>
      <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
        Review store applications. Approving promotes the applicant to Seller immediately.
      </p>

      <form
        className="mt-8 flex flex-wrap items-end gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          setPage(1);
          void load();
        }}
      >
        <div className="grid gap-2">
          <Label htmlFor="admin-status-filter">Status</Label>
          <Select
            id="admin-status-filter"
            className="w-44"
            value={statusFilter}
            onChange={(event) => {
              setStatusFilter(event.target.value);
              setPage(1);
            }}
          >
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
            <option value="all">All applications</option>
          </Select>
        </div>
        <div className="grid flex-1 gap-2 sm:max-w-xs">
          <Label htmlFor="admin-search">Search store or email</Label>
          <Input
            id="admin-search"
            type="search"
            value={search}
            placeholder="Store name or contact email"
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <Button type="submit">Search</Button>
      </form>

      {loading ? (
        <div role="status" className="mt-8 space-y-4">
          <span className="sr-only">Loading applications…</span>
          <TextBlockSkeleton lines={6} />
        </div>
      ) : error ? (
        <div className="mt-8">
          <ErrorState
            title="Applications unavailable"
            description={error}
            action={
              <Button variant="outline" onClick={() => void load()}>
                Try again
              </Button>
            }
          />
        </div>
      ) : !applications || applications.items.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="No applications found"
            description="Nothing matches this filter yet. Try another status or search."
          />
        </div>
      ) : (
        <>
          <ul className="mt-8 space-y-5">
            {applications.items.map((application) => (
              <li
                key={application.id}
                className="rounded-lg border border-border bg-card p-6 shadow-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="font-display text-xl font-extrabold tracking-tight">
                      {application.storeName}
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {application.applicant?.name ?? "Applicant"} ·{" "}
                      {application.applicant?.email ?? ""}
                      {application.applicant?.role ? ` · ${application.applicant.role}` : ""}
                    </p>
                  </div>
                  <SellerApplicationStatusBadge status={application.status} />
                </div>

                <p className="mt-4 text-sm leading-6 text-muted-foreground">
                  {application.description}
                </p>

                <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-muted-foreground">Contact email</dt>
                    <dd className="font-medium">{application.contactEmail}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Phone</dt>
                    <dd className="font-medium">{application.phone}</dd>
                  </div>
                  <div>
                    <dt className="text-muted-foreground">Submitted</dt>
                    <dd className="font-medium">{formatDate(application.createdAt)}</dd>
                  </div>
                  <div className="flex flex-wrap gap-3">
                    {application.portfolioUrl ? (
                      <a
                        href={application.portfolioUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Portfolio <ExternalLink className="size-3.5" aria-hidden="true" />
                      </a>
                    ) : null}
                    {application.websiteUrl ? (
                      <a
                        href={application.websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      >
                        Website <ExternalLink className="size-3.5" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </dl>

                {application.status === "rejected" && application.rejectionReason ? (
                  <p className="mt-4 rounded-md bg-destructive/[0.06] px-4 py-3 text-sm text-destructive">
                    Rejected
                    {application.reviewedAt
                      ? ` on ${formatDate(application.reviewedAt)}`
                      : ""}: {application.rejectionReason}
                  </p>
                ) : null}
                {application.status === "approved" && application.reviewedAt ? (
                  <p className="mt-4 text-sm text-muted-foreground">
                    Approved {formatDate(application.reviewedAt)}
                    {application.reviewedBy?.name ? ` by ${application.reviewedBy.name}` : ""}
                  </p>
                ) : null}

                {application.status === "pending" ? (
                  rejectingId === application.id ? (
                    <form
                      onSubmit={(event) => void handleReject(event, application)}
                      className="mt-5 space-y-3"
                    >
                      <div className="grid gap-2">
                        <Label htmlFor={`reject-reason-${application.id}`}>
                          Rejection reason (required)
                        </Label>
                        <Textarea
                          id={`reject-reason-${application.id}`}
                          value={rejectReason}
                          onChange={(event) => setRejectReason(event.target.value)}
                          placeholder="What should the applicant improve before reapplying?"
                          autoFocus
                        />
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="submit"
                          variant="outline"
                          className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
                          loading={actingId === application.id}
                          disabled={actingId === application.id}
                        >
                          Confirm rejection
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setRejectingId(null);
                            setRejectReason("");
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <div className="mt-5 flex flex-wrap gap-2">
                      <Button
                        loading={actingId === application.id}
                        disabled={actingId === application.id}
                        onClick={() => void handleApprove(application)}
                      >
                        Approve seller
                      </Button>
                      <Button
                        variant="outline"
                        disabled={actingId === application.id}
                        onClick={() => {
                          setRejectingId(application.id);
                          setRejectReason("");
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
              Page {applications.page} of {applications.totalPages} · {applications.total}{" "}
              applications
            </p>
            <div className="flex gap-2">
              <Button
                variant="outline"
                disabled={page <= 1 || loading}
                onClick={() => setPage((value) => Math.max(1, value - 1))}
              >
                Previous
              </Button>
              <Button
                variant="outline"
                disabled={page >= applications.totalPages || loading}
                onClick={() => setPage((value) => value + 1)}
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
