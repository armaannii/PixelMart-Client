import { jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

/**
 * Official Better Auth client (React) configured for the Express API.
 * Better Auth serves at <API origin>/api/auth/* (its conventional base path),
 * while domain endpoints use NEXT_PUBLIC_API_URL (…/api/v1).
 * The JWT client plugin adds `authClient.token()` for Express API tokens.
 */
const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:5000/api/v1";
const authBaseUrl = new URL(apiUrl).origin;

export const authClient = createAuthClient({
  baseURL: authBaseUrl,
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession } = authClient;

/** Fetches a short-lived JWT for calling protected Express API routes. */
export async function fetchAccessToken(): Promise<string | null> {
  const { data, error } = await authClient.token();
  if (error || !data?.token) return null;
  return data.token;
}
