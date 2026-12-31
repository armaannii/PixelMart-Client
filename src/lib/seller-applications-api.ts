import { authorizedRequest } from "@/lib/api-client";
import type { PaginatedResult } from "@/lib/server-api";

export type SellerApplicationStatus = "pending" | "approved" | "rejected";

export interface SellerApplicationSummary {
  id: string;
  storeName: string;
  description: string;
  contactEmail: string;
  phone: string | null;
  portfolioUrl: string | null;
  websiteUrl: string | null;
  status: SellerApplicationStatus;
  rejectionReason: string | null;
  reviewedBy: { id: string; name: string | null; email: string | null } | null;
  reviewedAt: string | null;
  applicant: { id: string; name: string | null; email: string | null; role?: string } | null;
  createdAt: string;
  updatedAt: string;
}

export interface CurrentUserProfile {
  id: string;
  authUserId: string;
  name: string;
  email: string;
  role: string;
  accountStatus: string;
  avatarUrl: string | null;
  bio: string | null;
  phone: string | null;
  verificationStatus?: string;
  verificationRejectionReason?: string | null;
  verificationReviewedAt?: string | null;
}

export interface MySellerApplications {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
    accountStatus: string;
  };
  applications: SellerApplicationSummary[];
}

export interface SubmitSellerApplicationInput {
  storeName: string;
  description: string;
  contactEmail: string;
  phone: string;
  portfolioUrl?: string;
  websiteUrl?: string;
}

export function fetchCurrentUser(): Promise<CurrentUserProfile> {
  return authorizedRequest<CurrentUserProfile>("/auth/me");
}

export function fetchMySellerApplications(): Promise<MySellerApplications> {
  return authorizedRequest<MySellerApplications>("/seller-applications/me");
}

export function submitSellerApplication(
  input: SubmitSellerApplicationInput,
): Promise<SellerApplicationSummary> {
  return authorizedRequest<SellerApplicationSummary>("/seller-applications", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function listAdminSellerApplications(params: {
  status?: string;
  search?: string;
  page: number;
}): Promise<PaginatedResult<SellerApplicationSummary>> {
  const query = new URLSearchParams();
  query.set("page", String(params.page));
  query.set("limit", "10");
  if (params.status && params.status !== "all") query.set("status", params.status);
  const search = params.search?.trim();
  if (search) query.set("search", search);
  return authorizedRequest<PaginatedResult<SellerApplicationSummary>>(
    `/seller-applications?${query.toString()}`,
  );
}

export function approveSellerApplication(id: string): Promise<SellerApplicationSummary> {
  return authorizedRequest<SellerApplicationSummary>(`/seller-applications/${id}/approve`, {
    method: "PATCH",
  });
}

export function rejectSellerApplication(
  id: string,
  reason: string,
): Promise<SellerApplicationSummary> {
  return authorizedRequest<SellerApplicationSummary>(`/seller-applications/${id}/reject`, {
    method: "PATCH",
    body: JSON.stringify({ reason }),
  });
}
