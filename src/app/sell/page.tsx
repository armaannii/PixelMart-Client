"use client";

import { BadgeCheck, Clock, CircleAlert, Store } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";

import { FieldError, FormError } from "@/components/auth/auth-shell";
import { SellerApplicationStatusBadge } from "@/components/seller-applications/status-badge";
import { ErrorState } from "@/components/feedback/error-state";
import { toast } from "@/components/feedback/toaster";
import { Container } from "@/components/layout/container";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { useSession } from "@/lib/auth-client";
import { isValidEmail, isValidHttpUrl } from "@/lib/auth-validators";
import {
  fetchMySellerApplications,
  submitSellerApplication,
  type MySellerApplications,
  type SellerApplicationSummary,
} from "@/lib/seller-applications-api";

const DESCRIPTION_MIN = 20;

function formatDate(value: string): string {
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(new Date(value));
}

export default function BecomeSellerPage() {
  const router = useRouter();
  const { data: session, isPending: sessionPending } = useSession();
  const [data, setData] = useState<MySellerApplications | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | undefined>();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [form, setForm] = useState({
    storeName: "",
    description: "",
    contactEmail: "",
    phone: "",
    portfolioUrl: "",
    websiteUrl: "",
  });

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const result = await fetchMySellerApplications();
      setData(result);
      const rejected = result.applications.find((a) => a.status === "rejected");
      if (rejected) {
        setForm({
          storeName: rejected.storeName,
          description: rejected.description,
          contactEmail: rejected.contactEmail,
          phone: rejected.phone ?? "",
          portfolioUrl: rejected.portfolioUrl ?? "",
          websiteUrl: rejected.websiteUrl ?? "",
        });
      } else {
        setForm((current) => ({
          ...current,
          contactEmail: current.contactEmail || result.user.email,
        }));
      }
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Your applications could not be loaded.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!sessionPending && !session?.user) {
      router.replace("/login?returnTo=%2Fsell");
      return;
    }
    if (session?.user) {
      void load();
    }
  }, [load, router, session?.user, sessionPending]);

  function update(field: keyof typeof form, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors: Record<string, string> = {};
    if (form.storeName.trim().length < 2) errors.storeName = "Enter your store name.";
    if (form.description.trim().length < DESCRIPTION_MIN) {
      errors.description = `Description must be at least ${DESCRIPTION_MIN} characters.`;
    }
    if (!isValidEmail(form.contactEmail)) errors.contactEmail = "Enter a valid contact email.";
    if (form.phone.trim().length < 7) errors.phone = "Enter a contact phone number.";
    if (form.portfolioUrl.trim() && !isValidHttpUrl(form.portfolioUrl.trim())) {
      errors.portfolioUrl = "Enter a valid URL, or leave this empty.";
    }
    if (form.websiteUrl.trim() && !isValidHttpUrl(form.websiteUrl.trim())) {
      errors.websiteUrl = "Enter a valid URL, or leave this empty.";
    }
    setFieldErrors(errors);
    setFormError(undefined);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      await submitSellerApplication({
        storeName: form.storeName.trim(),
        description: form.description.trim(),
        contactEmail: form.contactEmail.trim(),
        phone: form.phone.trim(),
        portfolioUrl: form.portfolioUrl.trim() || undefined,
        websiteUrl: form.websiteUrl.trim() || undefined,
      });
      toast.success("Application submitted", {
        description: "An admin will review your store. Track its status on this page.",
      });
      await load();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not submit your application.";
      setFormError(message);
      toast.error("Could not submit application", { description: message });
    } finally {
      setSubmitting(false);
    }
  }

  const latest: SellerApplicationSummary | undefined = data?.applications[0];
  const role = data?.user.role;

  return (
    <Container className="py-10 sm:py-14">
      <div className="mx-auto w-full max-w-3xl">
        <h1 className="font-display text-4xl font-extrabold tracking-tight text-balance sm:text-5xl">
          Become a seller
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-muted-foreground">
          Tell us about your store. Once an admin approves your application, your account becomes a
          Seller and you can list products on PixelMart.
        </p>

        {sessionPending || loading ? (
          <div role="status" className="mt-10 space-y-4">
            <span className="sr-only">Loading your seller application…</span>
            <Skeleton className="h-44 w-full" aria-hidden="true" />
            <Skeleton className="h-64 w-full" aria-hidden="true" />
          </div>
        ) : loadError ? (
          <div className="mt-10">
            <ErrorState
              title="Applications unavailable"
              description={loadError}
              action={
                <Button variant="outline" onClick={() => void load()}>
                  Try again
                </Button>
              }
            />
          </div>
        ) : data && role === "Seller" ? (
          <section className="mt-10 rounded-lg border border-border bg-card p-6 shadow-card sm:p-8">
            <span className="inline-flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground">
              <BadgeCheck className="size-6" aria-hidden="true" />
            </span>
            <h2 className="mt-4 font-display text-2xl font-extrabold tracking-tight">
              You are a seller
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Your seller application was approved. Head to your dashboard to manage your catalogue.
            </p>
            <Button className="mt-5" asChild>
              <Link href="/dashboard/seller">Open seller dashboard</Link>
            </Button>
          </section>
        ) : data && role === "Admin" ? (
          <section className="mt-10 rounded-lg border border-border bg-card p-6 shadow-card sm:p-8">
            <h2 className="font-display text-2xl font-extrabold tracking-tight">Admin account</h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Admin accounts do not need a seller application. Review seller applications from the
              admin page.
            </p>
            <Button className="mt-5" asChild>
              <Link href="/admin/applications">Review applications</Link>
            </Button>
          </section>
        ) : data && latest?.status === "pending" ? (
          <section className="mt-10 rounded-lg border border-border bg-card p-6 shadow-card sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight">
                  <Clock className="size-5 text-primary" aria-hidden="true" />
                  {latest.storeName}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Submitted {formatDate(latest.createdAt)} · {latest.contactEmail}
                </p>
              </div>
              <SellerApplicationStatusBadge status={latest.status} />
            </div>
            <p className="mt-4 text-sm leading-6 text-muted-foreground">{latest.description}</p>
            <p className="mt-4 rounded-md bg-secondary px-4 py-3 text-sm text-secondary-foreground">
              Your application is with an admin. You will become a Seller as soon as it is approved
              — you cannot submit another application while this one is pending.
            </p>
          </section>
        ) : (
          <>
            {latest?.status === "rejected" ? (
              <div
                role="alert"
                className="mt-8 flex gap-3 rounded-lg border border-destructive/25 bg-destructive/[0.04] px-5 py-4"
              >
                <CircleAlert
                  className="mt-0.5 size-5 shrink-0 text-destructive"
                  aria-hidden="true"
                />
                <div>
                  <p className="font-display text-base font-bold">
                    Your last application was rejected
                    {latest.reviewedAt ? ` on ${formatDate(latest.reviewedAt)}` : ""}
                  </p>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">
                    Reason: {latest.rejectionReason ?? "No reason provided."} You can update the
                    details below and apply again.
                  </p>
                </div>
              </div>
            ) : null}

            <form
              onSubmit={handleSubmit}
              noValidate
              className="mt-8 space-y-5 rounded-lg border border-border bg-card p-6 shadow-card sm:p-8"
            >
              <h2 className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight">
                <Store className="size-5 text-primary" aria-hidden="true" />
                Store details
              </h2>
              <FormError message={formError} />

              <div className="grid gap-2">
                <Label htmlFor="store-name">Store name</Label>
                <Input
                  id="store-name"
                  value={form.storeName}
                  disabled={submitting}
                  aria-invalid={Boolean(fieldErrors.storeName)}
                  aria-describedby={fieldErrors.storeName ? "store-name-error" : undefined}
                  placeholder="e.g. Northwind Studio"
                  onChange={(event) => update("storeName", event.target.value)}
                />
                <FieldError id="store-name-error" message={fieldErrors.storeName} />
              </div>

              <div className="grid gap-2">
                <Label htmlFor="store-description">Store description</Label>
                <Textarea
                  id="store-description"
                  value={form.description}
                  disabled={submitting}
                  aria-invalid={Boolean(fieldErrors.description)}
                  aria-describedby="store-description-hint store-description-error"
                  placeholder="What will you sell, and who is it for? (at least 20 characters)"
                  onChange={(event) => update("description", event.target.value)}
                />
                <p id="store-description-hint" className="text-xs text-muted-foreground">
                  {`${form.description.trim().length} / ${DESCRIPTION_MIN} minimum characters`}
                </p>
                <FieldError id="store-description-error" message={fieldErrors.description} />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="contact-email">Contact email</Label>
                  <Input
                    id="contact-email"
                    type="email"
                    autoComplete="email"
                    value={form.contactEmail}
                    disabled={submitting}
                    aria-invalid={Boolean(fieldErrors.contactEmail)}
                    aria-describedby={fieldErrors.contactEmail ? "contact-email-error" : undefined}
                    onChange={(event) => update("contactEmail", event.target.value)}
                  />
                  <FieldError id="contact-email-error" message={fieldErrors.contactEmail} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="contact-phone">Contact phone</Label>
                  <Input
                    id="contact-phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    disabled={submitting}
                    aria-invalid={Boolean(fieldErrors.phone)}
                    aria-describedby={fieldErrors.phone ? "contact-phone-error" : undefined}
                    placeholder="+880 1XXX-XXXXXX"
                    onChange={(event) => update("phone", event.target.value)}
                  />
                  <FieldError id="contact-phone-error" message={fieldErrors.phone} />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="grid gap-2">
                  <Label htmlFor="portfolio-url">
                    Portfolio URL{" "}
                    <span className="font-normal text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="portfolio-url"
                    type="url"
                    value={form.portfolioUrl}
                    disabled={submitting}
                    aria-invalid={Boolean(fieldErrors.portfolioUrl)}
                    aria-describedby={fieldErrors.portfolioUrl ? "portfolio-url-error" : undefined}
                    placeholder="https://…"
                    onChange={(event) => update("portfolioUrl", event.target.value)}
                  />
                  <FieldError id="portfolio-url-error" message={fieldErrors.portfolioUrl} />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="website-url">
                    Website URL{" "}
                    <span className="font-normal text-muted-foreground">(optional)</span>
                  </Label>
                  <Input
                    id="website-url"
                    type="url"
                    value={form.websiteUrl}
                    disabled={submitting}
                    aria-invalid={Boolean(fieldErrors.websiteUrl)}
                    aria-describedby={fieldErrors.websiteUrl ? "website-url-error" : undefined}
                    placeholder="https://…"
                    onChange={(event) => update("websiteUrl", event.target.value)}
                  />
                  <FieldError id="website-url-error" message={fieldErrors.websiteUrl} />
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                className="w-full sm:w-auto"
                loading={submitting}
                disabled={submitting}
              >
                Submit application
              </Button>
            </form>
          </>
        )}

        {data && data.applications.length > 0 ? (
          <section aria-labelledby="application-history" className="mt-10">
            <h2
              id="application-history"
              className="font-display text-xl font-extrabold tracking-tight"
            >
              Your applications
            </h2>
            <ul className="mt-4 space-y-3">
              {data.applications.map((application) => (
                <li
                  key={application.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card px-5 py-4 shadow-sm"
                >
                  <div>
                    <p className="font-semibold">{application.storeName}</p>
                    <p className="text-sm text-muted-foreground">
                      Submitted {formatDate(application.createdAt)}
                      {application.status === "rejected" && application.rejectionReason
                        ? ` · ${application.rejectionReason}`
                        : ""}
                    </p>
                  </div>
                  <SellerApplicationStatusBadge status={application.status} />
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </div>
    </Container>
  );
}
