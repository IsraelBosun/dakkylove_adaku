// Server-only Paystack helpers. Never import this from a client component:
// it reads PAYSTACK_SECRET_KEY.
const API = "https://api.paystack.co";

export class PaystackNotConfigured extends Error {}

function secretKey() {
  const key = process.env.PAYSTACK_SECRET_KEY;
  if (!key) throw new PaystackNotConfigured("PAYSTACK_SECRET_KEY is not set");
  return key;
}

async function call<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      Authorization: `Bearer ${secretKey()}`,
      "Content-Type": "application/json",
      ...init?.headers,
    },
    cache: "no-store",
  });
  const json = (await res.json().catch(() => null)) as { status?: boolean; message?: string; data?: T } | null;
  if (!res.ok || !json?.status || !json.data) {
    throw new Error(`Paystack ${path} failed: ${res.status} ${json?.message ?? ""}`.trim());
  }
  return json.data;
}

export type InitializeParams = {
  email: string;
  /** In kobo. */
  amount: number;
  reference: string;
  callback_url: string;
  metadata: Record<string, unknown>;
};

export function initializeTransaction(params: InitializeParams) {
  return call<{ authorization_url: string; access_code: string; reference: string }>(
    "/transaction/initialize",
    { method: "POST", body: JSON.stringify({ ...params, currency: "NGN" }) },
  );
}

export type VerifiedTransaction = {
  status: string;
  reference: string;
  amount: number;
  currency: string;
  paid_at: string | null;
  channel?: string | null;
  customer: { email: string };
  metadata: unknown;
};

export function verifyTransaction(reference: string) {
  return call<VerifiedTransaction>(`/transaction/verify/${encodeURIComponent(reference)}`);
}

export type ListedTransaction = {
  id: number;
  status: string;
  reference: string;
  amount: number;
  currency?: string;
  paid_at: string | null;
  created_at: string;
  channel: string | null;
  customer: { email: string; phone?: string | null };
  metadata: unknown;
};

/** Newest first. Reads up to `maxPages` pages of 100. */
export async function listTransactions(maxPages = 10) {
  const all: ListedTransaction[] = [];
  for (let page = 1; page <= maxPages; page++) {
    const batch = await call<ListedTransaction[]>(`/transaction?perPage=100&page=${page}`);
    all.push(...batch);
    if (batch.length < 100) break;
  }
  return all;
}

export const REFERENCE_PATTERN = /^[A-Za-z0-9._=-]{1,100}$/;
