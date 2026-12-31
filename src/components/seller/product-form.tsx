"use client";

import { CircleAlert, FileUp, ImagePlus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";

import { FormError } from "@/components/auth/auth-shell";
import { toast } from "@/components/feedback/toaster";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { isValidHttpUrl } from "@/lib/auth-validators";
import type { ProductCardData } from "@/components/product/product-card";
import {
  createSellerProduct,
  updateSellerProduct,
  uploadProductFile,
  uploadProductImage,
} from "@/lib/seller-dashboard-api";
import { fetchApiData, type PaginatedResult } from "@/lib/server-api";

const IMAGE_ACCEPT = "image/jpeg,image/png,image/webp,image/gif,image/avif";
const FILE_ACCEPT =
  ".zip,.pdf,.epub,.psd,.fig,.sketch,.ai,.mp3,.wav,.mp4,.mov,.txt,.md,.csv,.json,.ttf,.otf,.woff,.woff2,.jpg,.jpeg,.png,.webp,.gif";
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const MAX_FILE_BYTES = 200 * 1024 * 1024;

interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

export function ProductForm({
  initial,
  productId,
}: {
  initial?: ProductCardData;
  productId?: string;
}) {
  const router = useRouter();
  const isEdit = Boolean(productId);
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [name, setName] = useState(initial?.name ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState(
    typeof initial?.category === "object" && initial?.category?.id ? initial.category.id : "",
  );
  const [price, setPrice] = useState(initial ? String(initial.price) : "");
  const [discountPrice, setDiscountPrice] = useState(
    initial?.discountPrice != null ? String(initial.discountPrice) : "",
  );
  const [thumbnailUrl, setThumbnailUrl] = useState(initial?.thumbnailUrl ?? "");
  const [previewImages, setPreviewImages] = useState<string[]>(initial?.previewImages ?? []);
  const [tags, setTags] = useState((initial?.tags ?? []).join(", "));
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [previewFiles, setPreviewFiles] = useState<File[]>([]);
  const [digitalFile, setDigitalFile] = useState<File | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | undefined>();
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const data = await fetchApiData<PaginatedResult<CategoryOption>>("/categories?limit=100");
      if (!cancelled && data) {
        setCategories(data.items);
        setCategory((current) => current || data.items[0]?.id || "");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors: Record<string, string> = {};
    const parsedPrice = Number(price);
    const parsedDiscount = discountPrice.trim() === "" ? undefined : Number(discountPrice);

    if (name.trim().length < 3) errors.name = "Name must be at least 3 characters.";
    if (description.trim().length < 10)
      errors.description = "Description must be at least 10 characters.";
    if (!category) errors.category = "Choose a category.";
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) errors.price = "Enter a valid price.";
    if (parsedDiscount !== undefined && (!Number.isFinite(parsedDiscount) || parsedDiscount < 0)) {
      errors.discountPrice = "Enter a valid discount price.";
    } else if (parsedDiscount !== undefined && parsedDiscount >= parsedPrice) {
      errors.discountPrice = "Discount price must be lower than the regular price.";
    }
    if (thumbnailUrl.trim() && !isValidHttpUrl(thumbnailUrl.trim())) {
      errors.thumbnailUrl = "Enter a valid image URL, or upload an image.";
    }
    if (thumbnailFile && thumbnailFile.size > MAX_IMAGE_BYTES) {
      errors.thumbnailFile = "Thumbnail must be 5 MB or smaller.";
    }
    if (previewFiles.some((file) => file.size > MAX_IMAGE_BYTES)) {
      errors.previewFiles = "Each preview image must be 5 MB or smaller.";
    }
    if (digitalFile && digitalFile.size > MAX_FILE_BYTES) {
      errors.digitalFile = "Product file must be 200 MB or smaller.";
    }
    setFieldErrors(errors);
    setFormError(undefined);
    if (Object.keys(errors).length > 0) return;

    setSubmitting(true);
    try {
      setStatusMessage("Uploading images…");
      let finalThumbnailUrl = thumbnailUrl.trim();
      if (thumbnailFile) {
        finalThumbnailUrl = (await uploadProductImage(thumbnailFile)).url;
      }

      const uploadedPreviews: string[] = [];
      for (const file of previewFiles) {
        uploadedPreviews.push((await uploadProductImage(file)).url);
      }

      let finalDigitalFile:
        { storageKey: string; fileName?: string; fileType?: string; fileSize?: number } | undefined;
      if (digitalFile) {
        setStatusMessage("Uploading product file…");
        finalDigitalFile = await uploadProductFile(digitalFile, productId);
      } else if (initial?.digitalFile?.storageKey) {
        finalDigitalFile = {
          storageKey: initial.digitalFile.storageKey,
          fileName: initial.digitalFile.fileName ?? undefined,
          fileType: initial.digitalFile.fileType ?? undefined,
          fileSize: initial.digitalFile.fileSize ?? undefined,
        };
      }

      const payload: Record<string, unknown> = {
        name: name.trim(),
        description: description.trim(),
        category,
        price: parsedPrice,
        tags: tags
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        previewImages: [...previewImages, ...uploadedPreviews].slice(0, 8),
      };
      if (parsedDiscount !== undefined) payload.discountPrice = parsedDiscount;
      if (finalThumbnailUrl) payload.thumbnailUrl = finalThumbnailUrl;
      if (finalDigitalFile) payload.digitalFile = finalDigitalFile;

      if (isEdit && productId) {
        await updateSellerProduct(productId, payload);
        toast.success("Product updated", {
          description:
            initial?.status === "Approved"
              ? "Important changes send the product back for re-approval."
              : "Your changes were saved.",
        });
      } else {
        await createSellerProduct(payload);
        toast.success("Product submitted", {
          description: "It is now Pending review by a PixelMart admin.",
        });
      }
      router.push("/dashboard/seller/products");
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Could not save the product.";
      setFormError(message);
      toast.error("Could not save product", { description: message });
    } finally {
      setSubmitting(false);
      setStatusMessage(null);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-6">
      {initial?.status === "Rejected" && initial.rejectionReason ? (
        <div
          role="alert"
          className="flex gap-3 rounded-lg border border-destructive/25 bg-destructive/[0.04] px-5 py-4"
        >
          <CircleAlert className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
          <p className="text-sm leading-6">
            <strong>Rejected:</strong> {initial.rejectionReason} Fix the issues and save — the
            product will be resubmitted for review.
          </p>
        </div>
      ) : null}
      {initial?.status === "Approved" ? (
        <p className="rounded-md bg-accent px-4 py-3 text-sm text-accent-foreground">
          This product is approved. Editing its details, prices, images, or file will send it back
          to Pending for re-approval.
        </p>
      ) : null}

      <FormError message={formError} />

      <div className="grid gap-2">
        <Label htmlFor="product-name">Product name</Label>
        <Input
          id="product-name"
          value={name}
          disabled={submitting}
          aria-invalid={Boolean(fieldErrors.name)}
          aria-describedby={fieldErrors.name ? "product-name-error" : undefined}
          placeholder="e.g. Dashboard UI Kit"
          onChange={(event) => setName(event.target.value)}
        />
        <FieldErrorText id="product-name-error" message={fieldErrors.name} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="product-category">Category</Label>
        <Select
          id="product-category"
          value={category}
          disabled={submitting || categories.length === 0}
          aria-invalid={Boolean(fieldErrors.category)}
          onChange={(event) => setCategory(event.target.value)}
        >
          <option value="">Select a category</option>
          {categories.map((option) => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </Select>
        <FieldErrorText id="product-category-error" message={fieldErrors.category} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="product-description">Description</Label>
        <Textarea
          id="product-description"
          rows={5}
          value={description}
          disabled={submitting}
          aria-invalid={Boolean(fieldErrors.description)}
          aria-describedby={fieldErrors.description ? "product-description-error" : undefined}
          placeholder="What buyers get, what's included, and licensing notes (at least 10 characters)"
          onChange={(event) => setDescription(event.target.value)}
        />
        <FieldErrorText id="product-description-error" message={fieldErrors.description} />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="product-price">Regular price (USD)</Label>
          <Input
            id="product-price"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={price}
            disabled={submitting}
            aria-invalid={Boolean(fieldErrors.price)}
            aria-describedby={fieldErrors.price ? "product-price-error" : undefined}
            onChange={(event) => setPrice(event.target.value)}
          />
          <FieldErrorText id="product-price-error" message={fieldErrors.price} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="product-discount-price">
            Discount price <span className="font-normal text-muted-foreground">(optional)</span>
          </Label>
          <Input
            id="product-discount-price"
            type="number"
            min="0"
            step="0.01"
            inputMode="decimal"
            value={discountPrice}
            disabled={submitting}
            aria-invalid={Boolean(fieldErrors.discountPrice)}
            aria-describedby={fieldErrors.discountPrice ? "product-discount-error" : undefined}
            placeholder="Lower than regular price"
            onChange={(event) => setDiscountPrice(event.target.value)}
          />
          <FieldErrorText id="product-discount-error" message={fieldErrors.discountPrice} />
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="grid gap-2">
          <Label htmlFor="product-thumbnail-file">
            <ImagePlus className="mr-1 inline size-4" aria-hidden="true" />
            Thumbnail image
          </Label>
          <Input
            id="product-thumbnail-file"
            type="file"
            accept={IMAGE_ACCEPT}
            disabled={submitting}
            onChange={(event) => setThumbnailFile(event.target.files?.[0] ?? null)}
          />
          <p className="text-xs text-muted-foreground">
            JPEG, PNG, WebP, GIF, or AVIF — up to 5 MB.
          </p>
          <FieldErrorText id="product-thumbnail-file-error" message={fieldErrors.thumbnailFile} />
        </div>
        <div className="grid gap-2">
          <Label htmlFor="product-thumbnail-url">…or thumbnail URL</Label>
          <Input
            id="product-thumbnail-url"
            type="url"
            value={thumbnailUrl}
            disabled={submitting}
            aria-invalid={Boolean(fieldErrors.thumbnailUrl)}
            aria-describedby={fieldErrors.thumbnailUrl ? "product-thumbnail-url-error" : undefined}
            placeholder="https://…"
            onChange={(event) => setThumbnailUrl(event.target.value)}
          />
          <FieldErrorText id="product-thumbnail-url-error" message={fieldErrors.thumbnailUrl} />
        </div>
      </div>

      <div className="grid gap-2">
        <Label htmlFor="product-previews">
          Preview images{" "}
          <span className="font-normal text-muted-foreground">(optional, up to 8 total)</span>
        </Label>
        <Input
          id="product-previews"
          type="file"
          accept={IMAGE_ACCEPT}
          multiple
          disabled={submitting}
          onChange={(event) => setPreviewFiles(Array.from(event.target.files ?? []))}
        />
        <FieldErrorText id="product-previews-error" message={fieldErrors.previewFiles} />
        {previewImages.length > 0 ? (
          <ul className="flex flex-wrap gap-2" aria-label="Existing preview images">
            {previewImages.map((src) => (
              <li key={src} className="group relative">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt=""
                  className="size-16 rounded-md border border-border object-cover"
                />
                <button
                  type="button"
                  aria-label="Remove preview image"
                  className="absolute -right-1.5 -top-1.5 inline-flex size-6 items-center justify-center rounded-full bg-charcoal text-white shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() =>
                    setPreviewImages((current) => current.filter((item) => item !== src))
                  }
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        ) : null}
      </div>

      <div className="grid gap-2">
        <Label htmlFor="product-file">
          <FileUp className="mr-1 inline size-4" aria-hidden="true" />
          Product file {isEdit ? "(replace to update)" : ""}
        </Label>
        <Input
          id="product-file"
          type="file"
          accept={FILE_ACCEPT}
          disabled={submitting}
          onChange={(event) => setDigitalFile(event.target.files?.[0] ?? null)}
        />
        <p className="text-xs text-muted-foreground">
          ZIP, PDF, design sources, media, or fonts — up to 200 MB. Stored privately; buyers receive
          it only after payment.
        </p>
        {isEdit && initial?.digitalFile?.storageKey && !digitalFile ? (
          <p className="text-xs font-medium text-muted-foreground">
            Current file: {initial.digitalFile.fileName ?? initial.digitalFile.storageKey}
            {initial.digitalFile.fileType ? ` (${initial.digitalFile.fileType})` : ""}
          </p>
        ) : null}
        <FieldErrorText id="product-file-error" message={fieldErrors.digitalFile} />
      </div>

      <div className="grid gap-2">
        <Label htmlFor="product-tags">
          Tags{" "}
          <span className="font-normal text-muted-foreground">(comma-separated, up to 10)</span>
        </Label>
        <Input
          id="product-tags"
          value={tags}
          disabled={submitting}
          placeholder="dashboard, saas, dark-mode"
          onChange={(event) => setTags(event.target.value)}
        />
      </div>

      {statusMessage ? (
        <p role="status" className="text-sm font-medium text-primary">
          {statusMessage}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" loading={submitting} disabled={submitting}>
          {isEdit ? "Save changes" : "Submit for review"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          disabled={submitting}
          onClick={() => router.push("/dashboard/seller/products")}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}

function FieldErrorText({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="text-sm font-medium text-destructive">
      {message}
    </p>
  );
}
