export const PASSWORD_MIN_LENGTH = 6;

export interface PasswordCheck {
  id: string;
  label: string;
  test: (password: string) => boolean;
}

/** Password policy shared by the sign-up form (mirrors the server rule). */
export const passwordChecks: PasswordCheck[] = [
  {
    id: "length",
    label: `At least ${PASSWORD_MIN_LENGTH} characters`,
    test: (password) => password.length >= PASSWORD_MIN_LENGTH,
  },
  {
    id: "uppercase",
    label: "One uppercase letter",
    test: (password) => /[A-Z]/.test(password),
  },
  {
    id: "lowercase",
    label: "One lowercase letter",
    test: (password) => /[a-z]/.test(password),
  },
];

/** Only same-origin relative paths are honored as post-login destinations. */
export function getSafeReturnPath(value: string | null | undefined): string {
  if (!value) return "/";
  try {
    const url = new URL(value, "http://localhost");
    if (url.origin !== "http://localhost") return "/";
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return "/";
  }
}

/** Maps a user role to its default dashboard route. */
export function dashboardPathForRole(role: string | undefined | null): string {
  if (role === "Admin") return "/dashboard/admin";
  if (role === "Seller") return "/dashboard/seller";
  return "/dashboard/buyer";
}

/** Reads ?returnTo=… from the current URL, or null when absent/root. */
export function readExplicitReturnTo(): string | null {
  if (typeof window === "undefined") return null;
  const raw = new URLSearchParams(window.location.search).get("returnTo");
  if (!raw) return null;
  const safe = getSafeReturnPath(raw);
  return safe === "/" ? null : safe;
}

/** Reads ?returnTo=… from the current URL (client-side only). */
export function readReturnTo(): string {
  if (typeof window === "undefined") return "/";
  return getSafeReturnPath(new URLSearchParams(window.location.search).get("returnTo"));
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

export function isValidHttpUrl(value: string): boolean {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

interface AuthErrorLike {
  code?: string;
  message?: string;
}

/** Maps Better Auth errors to plain, actionable messages (never raw codes). */
export function getAuthErrorMessage(
  error: AuthErrorLike | null | undefined,
  fallback: string,
): string {
  const code = (error?.code ?? "").toUpperCase();
  const message = (error?.message ?? "").toLowerCase();

  if (code.includes("INVALID_EMAIL_OR_PASSWORD") || message.includes("invalid email or password")) {
    return "Email or password is incorrect. Check both and try again.";
  }
  if (
    code.includes("USER_ALREADY_EXISTS") ||
    code.includes("ALREADY_EXISTS") ||
    message.includes("already exists") ||
    message.includes("already registered")
  ) {
    return "An account with this email already exists. Try signing in instead.";
  }
  if (code.includes("PASSWORD") || message.includes("password")) {
    return "Password must be at least 6 characters and include uppercase and lowercase letters.";
  }
  if (code.includes("INVALID_EMAIL") || message.includes("invalid email")) {
    return "Enter a valid email address.";
  }
  if (message.includes("failed to create user") || message.includes("internal")) {
    return fallback;
  }

  return error?.message || fallback;
}
