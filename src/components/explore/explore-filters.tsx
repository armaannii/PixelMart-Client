"use client";

import { ChevronDown, Search, SlidersHorizontal } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { cn } from "@/lib/utils";

export interface ExploreFilterValues {
  search: string;
  category: string;
  minPrice: string;
  maxPrice: string;
  minRating: string;
  fileType: string;
}

export interface CategoryOption {
  id: string;
  name: string;
  slug: string;
}

function buildExploreUrl(values: ExploreFilterValues, sort: string): string {
  const params = new URLSearchParams();
  if (values.search.trim()) params.set("search", values.search.trim());
  if (values.category) params.set("category", values.category);
  if (values.minPrice) params.set("minPrice", values.minPrice);
  if (values.maxPrice) params.set("maxPrice", values.maxPrice);
  if (values.minRating) params.set("minRating", values.minRating);
  if (values.fileType) params.set("fileType", values.fileType);
  if (sort && sort !== "newest") params.set("sort", sort);
  const query = params.toString();
  return query ? `/explore?${query}` : "/explore";
}

export function ExploreFilters({
  initial,
  sort,
  categories,
  fileTypes,
}: {
  initial: ExploreFilterValues;
  sort: string;
  categories: CategoryOption[];
  fileTypes: string[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [values, setValues] = useState<ExploreFilterValues>(initial);

  function update(field: keyof ExploreFilterValues, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    router.push(buildExploreUrl(values, sort));
    setOpen(false);
  }

  function handleClear() {
    setValues({
      search: "",
      category: "",
      minPrice: "",
      maxPrice: "",
      minRating: "",
      fileType: "",
    });
    router.push(sort && sort !== "newest" ? `/explore?sort=${sort}` : "/explore");
    setOpen(false);
  }

  return (
    <div>
      <button
        type="button"
        className="flex w-full items-center justify-between rounded-md border border-border bg-card px-4 py-3 text-sm font-semibold shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
        aria-expanded={open}
        aria-controls="explore-filters"
        onClick={() => setOpen((value) => !value)}
      >
        <span className="inline-flex items-center gap-2">
          <SlidersHorizontal className="size-4" aria-hidden="true" />
          Filters
        </span>
        <ChevronDown
          className={cn("size-4 transition-transform", open && "rotate-180")}
          aria-hidden="true"
        />
      </button>

      <form
        id="explore-filters"
        onSubmit={handleSubmit}
        className={cn("mt-3 space-y-5 lg:mt-0 lg:block", open ? "block" : "hidden")}
      >
        <div className="grid gap-2">
          <Label htmlFor="filter-search">Search</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="filter-search"
              type="search"
              placeholder="Name, description, or tag…"
              className="pl-9"
              value={values.search}
              onChange={(event) => update("search", event.target.value)}
            />
          </div>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="filter-category">Category</Label>
          <Select
            id="filter-category"
            value={values.category}
            onChange={(event) => update("category", event.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.slug}>
                {category.name}
              </option>
            ))}
          </Select>
        </div>

        <fieldset className="grid gap-2">
          <legend className="text-sm font-medium">Price (USD)</legend>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <Label htmlFor="filter-min-price" className="sr-only">
                Minimum price
              </Label>
              <Input
                id="filter-min-price"
                type="number"
                min="0"
                inputMode="decimal"
                placeholder="Min"
                value={values.minPrice}
                onChange={(event) => update("minPrice", event.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="filter-max-price" className="sr-only">
                Maximum price
              </Label>
              <Input
                id="filter-max-price"
                type="number"
                min="0"
                inputMode="decimal"
                placeholder="Max"
                value={values.maxPrice}
                onChange={(event) => update("maxPrice", event.target.value)}
              />
            </div>
          </div>
        </fieldset>

        <div className="grid gap-2">
          <Label htmlFor="filter-rating">Minimum rating</Label>
          <Select
            id="filter-rating"
            value={values.minRating}
            onChange={(event) => update("minRating", event.target.value)}
          >
            <option value="">Any rating</option>
            <option value="3">3 stars &amp; up</option>
            <option value="4">4 stars &amp; up</option>
            <option value="4.5">4.5 stars &amp; up</option>
          </Select>
        </div>

        {fileTypes.length > 0 ? (
          <div className="grid gap-2">
            <Label htmlFor="filter-file-type">File type</Label>
            <Select
              id="filter-file-type"
              value={values.fileType}
              onChange={(event) => update("fileType", event.target.value)}
            >
              <option value="">Any file type</option>
              {fileTypes.map((fileType) => (
                <option key={fileType} value={fileType}>
                  {fileType}
                </option>
              ))}
            </Select>
          </div>
        ) : null}

        <div className="flex gap-2 pt-1">
          <Button type="submit" className="flex-1">
            Apply filters
          </Button>
          <Button type="button" variant="outline" onClick={handleClear}>
            Clear
          </Button>
        </div>
      </form>
    </div>
  );
}
