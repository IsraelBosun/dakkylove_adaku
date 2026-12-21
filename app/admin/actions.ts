"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { refresh } from "next/cache";
import { ADMIN_COOKIE, ADMIN_MAX_AGE, makeSessionToken, passwordMatches, requireAdmin } from "@/lib/admin-auth";
import { sendShippedNotice } from "@/lib/emails";
import { setFulfilment } from "@/lib/orders-db";
import { REFERENCE_PATTERN } from "@/lib/paystack";

export type LoginState = { error?: string };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  if (!process.env.ADMIN_PASSWORD) {
    return { error: "ADMIN_PASSWORD is not set on the server." };
  }
  const input = String(formData.get("password") ?? "");
  if (!passwordMatches(input)) {
    // A short pause makes guessing the password slow.
    await new Promise((r) => setTimeout(r, 800));
    return { error: "That password is not right." };
  }
  (await cookies()).set(ADMIN_COOKIE, makeSessionToken(), {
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
