"use client";

import { ArrowRight, Scale, X } from "lucide-react";
import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import { toast } from "@/components/feedback/toaster";
import { Button } from "@/components/ui/button";

const MAX_COMPARE = 3;
const STORAGE_KEY = "pixelmart-compare";

export interface CompareEntry {
  id: string;
  name: string;
}

interface CompareContextValue {
  ids: string[];
  entries: CompareEntry[];
  toggle: (id: string, name?: string) => void;
  remove: (id: string) => void;
  clear: () => void;
  isCompared: (id: string) => boolean;
}

const CompareContext = createContext<CompareContextValue | null>(null);

export function useCompare(): CompareContextValue {
  const context = useContext(CompareContext);
  if (!context) {
    throw new Error("useCompare must be used within CompareProvider");
  }
  return context;
}

function readStored(): CompareEntry[] {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (!stored) return [];
    const parsed = JSON.parse(stored) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is CompareEntry =>
          typeof entry === "object" &&
          entry !== null &&
          typeof (entry as CompareEntry).id === "string",
      )
      .map((entry) => ({ id: entry.id, name: entry.name ?? "Product" }))
      .slice(0, MAX_COMPARE);
  } catch {
    return [];
  }
}

export function CompareProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<CompareEntry[]>([]);

  useEffect(() => {
    setEntries(readStored());
    // Keep the comparison in sync when another tab changes it.
    const onStorage = (event: StorageEvent) => {
      if (event.key === STORAGE_KEY) {
        setEntries(readStored());
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const persist = useCallback((next: CompareEntry[]) => {
    setEntries(next);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // storage unavailable — comparison still works in memory
    }
  }, []);

  const toggle = useCallback((id: string, name?: string) => {
    setEntries((current) => {
      if (current.some((entry) => entry.id === id)) {
        const next = current.filter((entry) => entry.id !== id);
        try {
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {}
        return next;
      }
      if (current.length >= MAX_COMPARE) {
        toast.error("Compare limit reached", {
          description: `You can compare up to ${MAX_COMPARE} products. Remove one first.`,
        });
        return current;
      }
      const next = [...current, { id, name: name ?? "Product" }];
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      if (name) {
        toast.success("Added to comparison", { description: name });
      }
      return next;
    });
  }, []);

  const remove = useCallback(
    (id: string) => {
      persist(entries.filter((entry) => entry.id !== id));
    },
    [entries, persist],
  );

  const clear = useCallback(() => persist([]), [persist]);

  const ids = useMemo(() => entries.map((entry) => entry.id), [entries]);
  const isCompared = useCallback(
    (id: string) => entries.some((entry) => entry.id === id),
    [entries],
  );

  const value = useMemo(
    () => ({ ids, entries, toggle, remove, clear, isCompared }),
    [clear, entries, ids, isCompared, remove, toggle],
  );

  return (
    <CompareContext.Provider value={value}>
      {children}
      <CompareBar entries={entries} onRemove={remove} onClear={clear} />
    </CompareContext.Provider>
  );
}

function CompareBar({
  entries,
  onRemove,
  onClear,
}: {
  entries: CompareEntry[];
  onRemove: (id: string) => void;
  onClear: () => void;
}) {
  if (entries.length === 0) return null;

  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 px-4 pb-4"
      role="region"
      aria-label="Product comparison"
    >
      <div className="mx-auto flex max-w-2xl items-center gap-3 rounded-lg border border-border bg-card/95 p-3 shadow-lift backdrop-blur">
        <span className="hidden items-center gap-2 text-sm font-semibold sm:flex">
          <Scale className="size-4 text-primary" aria-hidden="true" />
          Compare ({entries.length}/{MAX_COMPARE})
        </span>
        <ul
          className="flex flex-1 items-center gap-2 overflow-x-auto"
          aria-label="Selected products"
        >
          {entries.map((entry) => (
            <li
              key={entry.id}
              className="inline-flex shrink-0 items-center gap-1 rounded-full bg-secondary py-1 pl-3 pr-1 text-xs font-medium"
            >
              <span className="max-w-28 truncate">{entry.name}</span>
              <button
                type="button"
                onClick={() => onRemove(entry.id)}
                aria-label={`Remove ${entry.name} from comparison`}
                className="inline-flex size-6 items-center justify-center rounded-full transition-colors hover:bg-destructive/10 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
        <Button variant="ghost" size="sm" onClick={onClear}>
          Clear
        </Button>
        {entries.length >= 2 ? (
          <Button size="sm" asChild>
            <Link href="/compare">
              Compare now
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
        ) : (
          <Button size="sm" disabled title="Add at least 2 products to compare">
            Compare now
          </Button>
        )}
      </div>
    </div>
  );
}
