import { authorizedRequest } from "@/lib/api-client";

export interface DownloadAccess {
  canDownload: boolean;
  orderId: string | null;
  orderNumber: string | null;
}

export interface GeneratedDownload {
  downloadUrl: string;
  expiresAt: string;
  fileName: string | null;
}

export function fetchDownloadAccess(productId: string): Promise<DownloadAccess> {
  return authorizedRequest<DownloadAccess>(`/downloads/${productId}/access`);
}

export function generateDownloadUrl(productId: string): Promise<GeneratedDownload> {
  return authorizedRequest<GeneratedDownload>(`/downloads/${productId}`);
}
