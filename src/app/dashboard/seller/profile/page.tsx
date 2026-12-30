"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { FieldError, FormError } from "@/components/auth/auth-shell";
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
            <Input id="profile-email" type="email" value={profile.email} disabled readOnly />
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
      </div>
    </Container>
  );
}
