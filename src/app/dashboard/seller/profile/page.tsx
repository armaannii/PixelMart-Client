"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { FieldError, FormError } from "@/components/auth/auth-shell";
import { ChangePasswordForm } from "@/components/auth/change-password-form";
import { ErrorState } from "@/components/feedback/error-state";
import { toast } from "@/components/feedback/toaster";
import { Container } from "@/components/layout/container";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { BadgeCheck, Clock } from "lucide-react";

import { isValidHttpUrl } from "@/lib/auth-validators";
import { requestSellerVerification } from "@/lib/features-api";
import { fetchCurrentUser, type CurrentUserProfile } from "@/lib/seller-applications-api";
import { updateSellerProfile, uploadProductImage } from "@/lib/seller-dashboard-api";

export default function SellerProfilePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<CurrentUserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | undefined>();
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [name, setName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [bio, setBio] = useState("");
  const [phone, setPhone] = useState("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [verificationForm, setVerificationForm] = useState({
    portfolioUrl: "",
    websiteUrl: "",
    notes: "",
  });
  const [verificationErrors, setVerificationErrors] = useState<Record<string, string>>({});
  const [requestingVerification, setRequestingVerification] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const current = await fetchCurrentUser();
        if (!cancelled) {
          setProfile(current);
          setName(current.name);
          setAvatarUrl(current.avatarUrl ?? "");
          setBio(current.bio ?? "");
          setPhone(current.phone ?? "");
        }
      } catch (loadError) {
        if (!cancelled) {
          setError(loadError instanceof Error ? loadError.message : "Profile could not be loaded.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors: Record<string, string> = {};
    if (name.trim().length < 2) errors.name = "Name must be at least 2 characters.";
    if (avatarUrl.trim() && !isValidHttpUrl(avatarUrl.trim())) {
      errors.avatarUrl = "Enter a valid image URL, or upload an image.";
    }
    if (bio.trim().length > 500) errors.bio = "Bio must be at most 500 characters.";
    if (phone.trim().length > 20) errors.phone = "Phone must be at most 20 characters.";
    if (avatarFile && avatarFile.size > 5 * 1024 * 1024) {
      errors.avatarFile = "Avatar must be 5 MB or smaller.";
    }
    setFieldErrors(errors);
    setFormError(undefined);
    if (Object.keys(errors).length > 0) return;

    setSaving(true);
    try {
      let finalAvatarUrl = avatarUrl.trim();
      if (avatarFile) {
        finalAvatarUrl = (await uploadProductImage(avatarFile)).url;
      }
      await updateSellerProfile({
        name: name.trim(),
        avatarUrl: finalAvatarUrl || undefined,
        bio: bio.trim(),
        phone: phone.trim(),
      });
      toast.success("Profile updated", { description: "Your seller profile was saved." });
      router.refresh();
    } catch (saveError) {
      const message =
        saveError instanceof Error ? saveError.message : "Could not save your profile.";
      setFormError(message);
      toast.error("Could not save profile", { description: message });
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <Container className="py-8 sm:py-10">
        <div role="status" className="mx-auto max-w-2xl space-y-4">
          <span className="sr-only">Loading profile…</span>
          <Skeleton className="h-10 w-56" aria-hidden="true" />
          <Skeleton className="h-80 w-full" aria-hidden="true" />
        </div>
      </Container>
    );
  }

  if (error || !profile) {
    return (
      <Container className="py-8 sm:py-10">
        <ErrorState
          title="Profile unavailable"
          description={error ?? "Profile could not be loaded."}
          action={
            <Button variant="outline" onClick={() => router.refresh()}>
              Try again
            </Button>
          }
        />
      </Container>
    );
  }

  return (
    <Container className="py-8 sm:py-10">
      <div className="mx-auto max-w-2xl">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            Profile
          </h1>
          <Badge variant="outline" className="border-transparent bg-accent text-accent-foreground">
            {profile.role}
          </Badge>
        </div>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Your public seller profile. Email, role, and account status cannot be changed here.
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-8 space-y-5 rounded-lg border border-border bg-card p-6 shadow-card sm:p-8"
        >
          <FormError message={formError} />

          <div className="grid gap-2">
            <Label htmlFor="profile-name">Display name</Label>
            <Input
              id="profile-name"
              autoComplete="name"
              value={name}
              disabled={saving}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "profile-name-error" : undefined}
              onChange={(event) => setName(event.target.value)}
            />
            <FieldError id="profile-name-error" message={fieldErrors.name} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="profile-email">Email</Label>
            <Input
              id="profile-email"
              type="email"
              autoComplete="email"
              value={profile.email}
              disabled
              readOnly
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="profile-avatar-file">Avatar image</Label>
              <Input
                id="profile-avatar-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                disabled={saving}
                onChange={(event) => setAvatarFile(event.target.files?.[0] ?? null)}
              />
              <p className="text-xs text-muted-foreground">
                JPEG, PNG, WebP, GIF, or AVIF — up to 5 MB.
              </p>
              <FieldError id="profile-avatar-file-error" message={fieldErrors.avatarFile} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="profile-avatar-url">…or avatar URL</Label>
              <Input
                id="profile-avatar-url"
                type="url"
                value={avatarUrl}
                disabled={saving}
                aria-invalid={Boolean(fieldErrors.avatarUrl)}
                aria-describedby={fieldErrors.avatarUrl ? "profile-avatar-url-error" : undefined}
                placeholder="https://…"
                onChange={(event) => setAvatarUrl(event.target.value)}
              />
              <FieldError id="profile-avatar-url-error" message={fieldErrors.avatarUrl} />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="profile-bio">
              Bio{" "}
              <span className="font-normal text-muted-foreground">
                (shown on your seller profile)
              </span>
            </Label>
            <Textarea
              id="profile-bio"
              rows={4}
              value={bio}
              disabled={saving}
              aria-invalid={Boolean(fieldErrors.bio)}
              aria-describedby={fieldErrors.bio ? "profile-bio-error" : undefined}
              placeholder="Tell buyers about your store and your work…"
              onChange={(event) => setBio(event.target.value)}
            />
            <FieldError id="profile-bio-error" message={fieldErrors.bio} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="profile-phone">Phone</Label>
            <Input
              id="profile-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              disabled={saving}
              aria-invalid={Boolean(fieldErrors.phone)}
              aria-describedby={fieldErrors.phone ? "profile-phone-error" : undefined}
              onChange={(event) => setPhone(event.target.value)}
            />
            <FieldError id="profile-phone-error" message={fieldErrors.phone} />
          </div>

          <Button type="submit" size="lg" loading={saving} disabled={saving}>
            Save profile
          </Button>
        </form>

        <div className="mt-8">
          <ChangePasswordForm />
        </div>

        <SellerVerificationSection
          profile={profile}
          form={verificationForm}
          setForm={setVerificationForm}
          errors={verificationErrors}
          submitting={requestingVerification}
          onSubmit={async (event) => {
            event.preventDefault();
            const errors: Record<string, string> = {};
            if (verificationForm.notes.trim().length < 20) {
              errors.notes = "Tell the review team about your business (at least 20 characters).";
            }
            if (
              verificationForm.portfolioUrl.trim() &&
              !isValidHttpUrl(verificationForm.portfolioUrl.trim())
            ) {
              errors.portfolioUrl = "Enter a valid URL, or leave this empty.";
            }
            if (
              verificationForm.websiteUrl.trim() &&
              !isValidHttpUrl(verificationForm.websiteUrl.trim())
            ) {
              errors.websiteUrl = "Enter a valid URL, or leave this empty.";
            }
            setVerificationErrors(errors);
            if (Object.keys(errors).length > 0) return;

            setRequestingVerification(true);
            try {
              await requestSellerVerification({
                portfolioUrl: verificationForm.portfolioUrl.trim() || undefined,
                websiteUrl: verificationForm.websiteUrl.trim() || undefined,
                notes: verificationForm.notes.trim(),
              });
              toast.success("Verification requested", {
                description: "An admin will review your seller verification.",
              });
              const current = await fetchCurrentUser();
              setProfile(current);
            } catch (requestError) {
              toast.error("Could not request verification", {
                description:
                  requestError instanceof Error ? requestError.message : "Please try again.",
              });
            } finally {
              setRequestingVerification(false);
            }
          }}
        />
      </div>
    </Container>
  );
}

function SellerVerificationSection({
  profile,
  form,
  setForm,
  errors,
  submitting,
  onSubmit,
}: {
  profile: CurrentUserProfile;
  form: { portfolioUrl: string; websiteUrl: string; notes: string };
  setForm: React.Dispatch<
    React.SetStateAction<{ portfolioUrl: string; websiteUrl: string; notes: string }>
  >;
  errors: Record<string, string>;
  submitting: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => Promise<void>;
}) {
  const status = profile.verificationStatus ?? "unverified";

  if (status === "verified") {
    return (
      <section
        aria-labelledby="verification-heading"
        className="mt-8 rounded-lg border border-border bg-card p-6 shadow-card sm:p-8"
      >
        <h2
          id="verification-heading"
          className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight"
        >
          <BadgeCheck className="size-5 text-primary" aria-hidden="true" />
          Verified seller
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Your seller account is verified. Buyers see the verified badge on your products and
          creator profile.
        </p>
      </section>
    );
  }

  if (status === "pending") {
    return (
      <section
        aria-labelledby="verification-heading"
        className="mt-8 rounded-lg border border-border bg-card p-6 shadow-card sm:p-8"
      >
        <h2
          id="verification-heading"
          className="flex items-center gap-2 font-display text-xl font-extrabold tracking-tight"
        >
          <Clock className="size-5 text-primary" aria-hidden="true" />
          Verification under review
        </h2>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          An admin is reviewing your verification request. You will see the verified badge here once
          it is approved.
        </p>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="verification-heading"
      className="mt-8 rounded-lg border border-border bg-card p-6 shadow-card sm:p-8"
    >
      <h2 id="verification-heading" className="font-display text-xl font-extrabold tracking-tight">
        Get verified
      </h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        Verified sellers earn a badge buyers trust. Tell an admin about your business so they can
        review and approve your verification.
      </p>
      {status === "rejected" && profile.verificationRejectionReason ? (
        <p
          role="alert"
          className="mt-4 rounded-md bg-destructive/[0.06] px-4 py-3 text-sm text-destructive"
        >
          Last request rejected: {profile.verificationRejectionReason}. You can apply again below.
        </p>
      ) : null}

      <form onSubmit={onSubmit} noValidate className="mt-5 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="grid gap-2">
            <Label htmlFor="verification-portfolio">
              Portfolio URL <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="verification-portfolio"
              type="url"
              value={form.portfolioUrl}
              disabled={submitting}
              aria-invalid={Boolean(errors.portfolioUrl)}
              aria-describedby={errors.portfolioUrl ? "verification-portfolio-error" : undefined}
              placeholder="https://…"
              onChange={(event) => setForm((c) => ({ ...c, portfolioUrl: event.target.value }))}
            />
            <FieldError id="verification-portfolio-error" message={errors.portfolioUrl} />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="verification-website">
              Website URL <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Input
              id="verification-website"
              type="url"
              value={form.websiteUrl}
              disabled={submitting}
              aria-invalid={Boolean(errors.websiteUrl)}
              aria-describedby={errors.websiteUrl ? "verification-website-error" : undefined}
              placeholder="https://…"
              onChange={(event) => setForm((c) => ({ ...c, websiteUrl: event.target.value }))}
            />
            <FieldError id="verification-website-error" message={errors.websiteUrl} />
          </div>
        </div>
        <div className="grid gap-2">
          <Label htmlFor="verification-notes">About your business</Label>
          <Textarea
            id="verification-notes"
            rows={4}
            value={form.notes}
            disabled={submitting}
            aria-invalid={Boolean(errors.notes)}
            aria-describedby={errors.notes ? "verification-notes-error" : undefined}
            placeholder="What do you sell, how long have you run your store, and where else do you sell? (at least 20 characters)"
            onChange={(event) => setForm((c) => ({ ...c, notes: event.target.value }))}
          />
          <FieldError id="verification-notes-error" message={errors.notes} />
        </div>
        <Button type="submit" loading={submitting} disabled={submitting}>
          Request verification
        </Button>
      </form>
    </section>
  );
}
