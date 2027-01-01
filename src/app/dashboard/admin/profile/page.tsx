"use client";

import Link from "next/link";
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
import { isValidHttpUrl } from "@/lib/auth-validators";
import { fetchCurrentUser, type CurrentUserProfile } from "@/lib/seller-applications-api";
import { updateSellerProfile, uploadProductImage } from "@/lib/seller-dashboard-api";
import { cn } from "@/lib/utils";

export default function AdminProfilePage() {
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

  async function loadProfile() {
    setLoading(true);
    setError(null);
    try {
      const current = await fetchCurrentUser();
      setProfile(current);
      setName(current.name);
      setAvatarUrl(current.avatarUrl ?? "");
      setBio(current.bio ?? "");
      setPhone(current.phone ?? "");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Profile could not be loaded.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadProfile();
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
      toast.success("Profile updated", { description: "Your admin profile was saved." });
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
            <Button variant="outline" onClick={() => void loadProfile()}>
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
          <Badge
            variant="outline"
            className={cn(
              "border-transparent capitalize",
              profile.accountStatus === "active"
                ? "bg-secondary text-secondary-foreground"
                : "bg-destructive/10 text-destructive",
            )}
          >
            {profile.accountStatus}
          </Badge>
        </div>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          Your administrator profile. Email, role, and account status are managed by PixelMart and
          cannot be changed here.
        </p>

        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-8 space-y-5 rounded-lg border border-border bg-card p-6 shadow-card sm:p-8"
        >
          <FormError message={formError} />

          <div className="grid gap-2">
            <Label htmlFor="admin-profile-name">Name</Label>
            <Input
              id="admin-profile-name"
              autoComplete="name"
              value={name}
              disabled={saving}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? "admin-profile-name-error" : undefined}
              onChange={(event) => setName(event.target.value)}
            />
            <FieldError id="admin-profile-name-error" message={fieldErrors.name} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="admin-profile-email">Email</Label>
            <Input
              id="admin-profile-email"
              type="email"
              autoComplete="email"
              value={profile.email}
              disabled
              readOnly
            />
            <p className="text-xs text-muted-foreground">
              Sign-in emails cannot be changed from here.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="grid gap-2">
              <Label htmlFor="admin-profile-avatar-file">Profile image</Label>
              <Input
                id="admin-profile-avatar-file"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                disabled={saving}
                onChange={(event) => setAvatarFile(event.target.files?.[0] ?? null)}
              />
              <p className="text-xs text-muted-foreground">
                JPEG, PNG, WebP, GIF, or AVIF — up to 5 MB.
              </p>
              <FieldError id="admin-profile-avatar-file-error" message={fieldErrors.avatarFile} />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="admin-profile-avatar-url">…or image URL</Label>
              <Input
                id="admin-profile-avatar-url"
                type="url"
                value={avatarUrl}
                disabled={saving}
                aria-invalid={Boolean(fieldErrors.avatarUrl)}
                aria-describedby={
                  fieldErrors.avatarUrl ? "admin-profile-avatar-url-error" : undefined
                }
                placeholder="https://…"
                onChange={(event) => setAvatarUrl(event.target.value)}
              />
              <FieldError id="admin-profile-avatar-url-error" message={fieldErrors.avatarUrl} />
            </div>
          </div>

          <div className="grid gap-2">
            <Label htmlFor="admin-profile-bio">
              Bio <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="admin-profile-bio"
              rows={4}
              value={bio}
              disabled={saving}
              aria-invalid={Boolean(fieldErrors.bio)}
              aria-describedby={fieldErrors.bio ? "admin-profile-bio-error" : undefined}
              placeholder="A line about you…"
              onChange={(event) => setBio(event.target.value)}
            />
            <FieldError id="admin-profile-bio-error" message={fieldErrors.bio} />
          </div>

          <div className="grid gap-2">
            <Label htmlFor="admin-profile-phone">Phone</Label>
            <Input
              id="admin-profile-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              disabled={saving}
              aria-invalid={Boolean(fieldErrors.phone)}
              aria-describedby={fieldErrors.phone ? "admin-profile-phone-error" : undefined}
              onChange={(event) => setPhone(event.target.value)}
            />
            <FieldError id="admin-profile-phone-error" message={fieldErrors.phone} />
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Button type="submit" size="lg" loading={saving} disabled={saving}>
              Save profile
            </Button>
            <Link
              href="/dashboard/admin"
              className="rounded-sm text-sm font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              Back to admin overview
            </Link>
          </div>
        </form>

        <div className="mt-6">
          <ChangePasswordForm />
        </div>
      </div>
    </Container>
  );
}
