// The orders table in Supabase (see supabase/schema.sql), over Supabase's REST
// API. Server-only: uses the service role key.
import type { Customer } from "./order";

export type Fulfilment = "new" | "sent" | "delivered";

export type OrderRow = {
  reference: string;
  created_at: string;
  status: "pending" | "paid" | "failed";
  paid_at: string | null;
  channel: string | null;
  amount: number;
  subtotal: number;
  delivery: number;
  items: { slug: string; title: string; qty: number; total: number }[];
  customer_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  note: string;
  fulfilment: Fulfilment;
  sent_at: string | null;
  delivered_at: string | null;
};

export function dbConfigured() {
  return !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

async function rest<T>(path: string, init: RequestInit & { prefer?: string } = {}): Promise<T> {
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY!;
  const res = await fetch(`${process.env.SUPABASE_URL!.replace(/\/$/, "")}/rest/v1/${path}`, {
    ...init,
    headers: {
      apikey: key,
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(init.prefer ? { Prefer: init.prefer } : {}),
    },
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Supabase ${init.method ?? "GET"} ${path} failed: ${res.status} ${await res.text()}`);
  const text = await res.text();
  return (text ? JSON.parse(text) : null) as T;
}

const enc = encodeURIComponent;

export async function insertPendingOrder(order: {
  reference: string;
  amount: number;
  subtotal: number;
  delivery: number;
  items: OrderRow["items"];
  customer: Customer;
}) {
  const { customer: c } = order;
  await rest("orders", {
    method: "POST",
    prefer: "return=minimal",
    body: JSON.stringify({
      reference: order.reference,
      amount: order.amount,
      subtotal: order.subtotal,
      delivery: order.delivery,
      items: order.items,
      customer_name: c.name,
      email: c.email,
      phone: c.phone,
      address: c.address,
      city: c.city,
      state: c.state,
      note: c.note,
    }),
  });
}

export async function getOrder(reference: string) {
  const rows = await rest<OrderRow[]>(`orders?reference=eq.${enc(reference)}&limit=1`);
  return rows[0] ?? null;
}

/**
 * Marks a pending order as paid. Returns the row only if this call made the
 * change, so callers can send the "paid" emails exactly once.
 */
export async function markPaid(reference: string, paidAt: string | null, channel: string | null) {
  const rows = await rest<OrderRow[]>(`orders?reference=eq.${enc(reference)}&status=neq.paid`, {
    method: "PATCH",
    prefer: "return=representation",
    body: JSON.stringify({ status: "paid", paid_at: paidAt ?? new Date().toISOString(), channel }),
  });
  return rows[0] ?? null;
}

export async function markFailed(reference: string) {
  await rest(`orders?reference=eq.${enc(reference)}&status=eq.pending`, {
    method: "PATCH",
    prefer: "return=minimal",
    body: JSON.stringify({ status: "failed" }),
  });
}

export async function listOrders(limit = 1000) {
  return rest<OrderRow[]>(`orders?order=created_at.desc&limit=${limit}`);
}

/** Returns the row only if the status actually changed. */
export async function setFulfilment(reference: string, fulfilment: Exclude<Fulfilment, "new">) {
  const stamp = fulfilment === "sent" ? "sent_at" : "delivered_at";
  const rows = await rest<OrderRow[]>(
    `orders?reference=eq.${enc(reference)}&status=eq.paid&fulfilment=neq.${fulfilment}`,
    {
      method: "PATCH",
      prefer: "return=representation",
      body: JSON.stringify({ fulfilment, [stamp]: new Date().toISOString() }),
    },
  );
  return rows[0] ?? null;
}
