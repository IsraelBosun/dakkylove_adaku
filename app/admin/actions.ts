"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import {
  ADMIN_COOKIE,
  ADMIN_MAX_AGE,
  authConfigured,
  checkCredentials,
  makeSessionToken,
  requireAdmin,
} from "@/lib/admin-auth";
import { sendShippedNotice } from "@/lib/emails";
import { setFulfilment } from "@/lib/orders-db";
import { REFERENCE_PATTERN } from "@/lib/paystack";

export type LoginState = { error?: string; email?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "");
  if (!authConfigured()) {
    return { error: "Sign-in is not set up on the server (Supabase settings are missing).", email };
  }
  const password = String(formData.get("password") ?? "");
  const result = await checkCredentials(email, password);
  if (!result.ok) {
    // A short pause makes guessing slow.
    await new Promise((r) => setTimeout(r, 800));
    return { error: result.error, email };
  }
  (await cookies()).set(ADMIN_COOKIE, makeSessionToken(result.email), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/admin",
    maxAge: ADMIN_MAX_AGE,
  });
  redirect("/admin");
}

/** Marks a paid order as sent (emails the customer) or delivered. */
export async function updateFulfilment(formData: FormData) {
  await requireAdmin();
  const reference = String(formData.get("reference") ?? "");
  const next = formData.get("fulfilment");
  if (!REFERENCE_PATTERN.test(reference) || (next !== "sent" && next !== "delivered")) return;

  const row = await setFulfilment(reference, next);
  if (row && next === "sent") {
    try {
      await sendShippedNotice(row);
    } catch (err) {
      console.error("Shipped email failed:", err);
    }
  }
  refresh();
}

export async function logout() {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin/login");
}
