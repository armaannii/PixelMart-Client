"use client";

import { Download } from "lucide-react";
import { useEffect, useState } from "react";

import { toast } from "@/components/feedback/toaster";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/auth-client";
import { fetchDownloadAccess, generateDownloadUrl } from "@/lib/downloads-api";

/** Renders only for verified purchasers; generates a short-lived signed URL on click. */
export function DownloadButton({
  productId,
  productName,
  className,
}: {
  productId: string;
  productName: string;
  className?: string;
}) {
  const { data: session, isPending } = useSession();
  const [canDownload, setCanDownload] = useState<boolean | null>(null);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!session?.user) {
      setCanDownload(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const access = await fetchDownloadAccess(productId);
        if (!cancelled) setCanDownload(access.canDownload);
      } catch {
        if (!cancelled) setCanDownload(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [productId, session?.user]);

  if (isPending || canDownload === null) {
    return (
      <Button
        variant="outline"
        className={className}
        disabled
        aria-hidden="true"
        role="status"
        aria-label="Checking download access"
      >
        <Download aria-hidden="true" />
        Download
      </Button>
    );
  }

  if (!canDownload) {
    return null;
  }

  async function handleDownload() {
    setGenerating(true);
    try {
      const { downloadUrl } = await generateDownloadUrl(productId);
      window.open(downloadUrl, "_blank", "noopener,noreferrer");
      toast.success("Download ready", { description: `${productName} — link expires soon.` });
    } catch (error) {
      toast.error("Could not generate download link", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
      setCanDownload(false);
    } finally {
      setGenerating(false);
    }
  }

  return (
    <Button
      variant="outline"
      className={className}
      loading={generating}
      disabled={generating}
      onClick={() => void handleDownload()}
    >
      <Download aria-hidden="true" />
      Download
    </Button>
  );
}
