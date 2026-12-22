// Admin sign-in: email and password, checked against the users in Supabase
// (Authentication > Users). Only emails listed in ADMIN_EMAILS get in, so a
// stray sign-up can never open the dashboard. After signing in, a signed,
// http-only cookie keeps the session for 90 days. Server-only.
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

export const ADMIN_COOKIE = "dkl_admin";
export const ADMIN_MAX_AGE = 60 * 60 * 24 * 90;

const DEFAULT_ADMINS = "adaogbonnaya@gmail.com";

function secret() {
  // Signs the session cookie. The service role key is already secret and
  // server-only; ADMIN_SESSION_SECRET can replace it if ever needed.
  return process.env.ADMIN_SESSION_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
}

export function adminEmails() {
  return (process.env.ADMIN_EMAILS || DEFAULT_ADMINS)
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function authConfigured() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

function sign(payload: string) {
  return createHmac("sha256", secret()).update(payload).digest("hex");
}

function safeEqual(a: string, b: string) {
  const x = createHmac("sha256", "compare").update(a).digest();
  const y = createHmac("sha256", "compare").update(b).digest();
  return timingSafeEqual(x, y);
}

export type SignInResult = { ok: true; email: string } | { ok: false; error: string };

/** Checks an email and password with Supabase Auth. */
export async function checkCredentials(email: string, password: string): Promise<SignInResult> {
  const normalized = email.trim().toLowerCase();
  if (!adminEmails().includes(normalized)) {
    return { ok: false, error: "That email or password is not right." };
  }
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  let res: Response;
  try {
    res = await fetch(`${process.env.SUPABASE_URL}/auth/v1/token?grant_type=password`, {
      method: "POST",
      headers: { apikey: key, "Content-Type": "application/json" },
      body: JSON.stringify({ email: normalized, password }),
      cache: "no-store",
    });
  } catch {
    return { ok: false, error: "Could not reach the sign-in service. Try again in a moment." };
  }
  if (res.ok) {
    const data = (await res.json()) as { user?: { email?: string } };
    const confirmed = data.user?.email?.toLowerCase();
    if (confirmed && adminEmails().includes(confirmed)) return { ok: true, email: confirmed };
    return { ok: false, error: "That email or password is not right." };
  }
  const body = (await res.json().catch(() => ({}))) as { error_code?: string; code?: string };
  const code = body.error_code ?? body.code;
  if (code === "email_not_confirmed") {
    return { ok: false, error: "This email has not been confirmed yet. Check the inbox for the Supabase email." };
  }
  if (res.status === 429) {
    return { ok: false, error: "Too many attempts. Wait a few minutes and try again." };
  }
  return { ok: false, error: "That email or password is not right." };
}

export function makeSessionToken(email: string) {
  const who = Buffer.from(email, "utf8").toString("hex");
  const payload = `admin.${who}.${Date.now() + ADMIN_MAX_AGE * 1000}`;
  return `${payload}.${sign(payload)}`;
}

/** The signed-in admin's email, or null. */
export async function currentAdmin(): Promise<string | null> {
  // Always decided at request time (it reads the clock to check expiry).
  await connection();
  if (!secret()) return null;
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return null;
  const parts = token.split(".");
  if (parts.length !== 4 || parts[0] !== "admin") return null;
  const [, who, expiresRaw, signature] = parts;
  const payload = `admin.${who}.${expiresRaw}`;
  if (!safeEqual(signature, sign(payload))) return null;
  const expires = Number(expiresRaw);
  if (!Number.isFinite(expires) || expires < Date.now()) return null;
  const email = Buffer.from(who, "hex").toString("utf8");
  // Removing someone from ADMIN_EMAILS signs them out straight away.
  return adminEmails().includes(email) ? email : null;
}

export async function isAdmin() {
  return (await currentAdmin()) !== null;
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
