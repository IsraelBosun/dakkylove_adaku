// Admin sign-in: one shared password (ADMIN_PASSWORD), kept in a signed,
// http-only cookie for 7 days. Server-only.
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

export const ADMIN_COOKIE = "dkl_admin";
export const ADMIN_MAX_AGE = 60 * 60 * 24 * 7;

function password() {
  return process.env.ADMIN_PASSWORD ?? "";
}

function sign(payload: string) {
  return createHmac("sha256", password()).update(payload).digest("hex");
}

function safeEqual(a: string, b: string) {
  const x = createHmac("sha256", "compare").update(a).digest();
  const y = createHmac("sha256", "compare").update(b).digest();
  return timingSafeEqual(x, y);
}

export function passwordMatches(input: string) {
  return password().length > 0 && safeEqual(input, password());
}

export function makeSessionToken() {
  const payload = `admin.${Date.now() + ADMIN_MAX_AGE * 1000}`;
  return `${payload}.${sign(payload)}`;
}

export async function isAdmin() {
  // Always decided at request time (it reads the clock to check expiry).
  await connection();
  if (!password()) return false;
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;
  if (!token) return false;
  const cut = token.lastIndexOf(".");
  if (cut < 0) return false;
  const payload = token.slice(0, cut);
  const expires = Number(payload.split(".")[1]);
  if (!Number.isFinite(expires) || expires < Date.now()) return false;
  return safeEqual(token.slice(cut + 1), sign(payload));
}

export async function requireAdmin() {
  if (!(await isAdmin())) redirect("/admin/login");
}
