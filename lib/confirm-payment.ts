// One place that turns "Paystack says this was paid" into a paid order and
// the two emails. Called from the webhook, the /order page and the admin page;
// markPaid only succeeds once, so the emails are never sent twice.
import { sendCustomerConfirmation, sendOwnerAlert } from "./emails";
import { dbConfigured, getOrder, markPaid } from "./orders-db";

export async function confirmPayment(tx: {
  reference: string;
  status: string;
  amount: number;
  currency?: string;
  paid_at: string | null;
  channel?: string | null;
}) {
  if (!dbConfigured() || tx.status !== "success") return null;

  const existing = await getOrder(tx.reference);
  if (!existing || existing.status === "paid") return null;
  if (tx.amount !== existing.amount * 100 || (tx.currency && tx.currency !== "NGN")) {
    console.error(`Payment ${tx.reference} amount ${tx.amount} kobo does not match order total ${existing.amount}.`);
    return null;
  }

  const row = await markPaid(tx.reference, tx.paid_at, tx.channel ?? null);
  if (!row) return null;

  const results = await Promise.allSettled([sendCustomerConfirmation(row), sendOwnerAlert(row)]);
  for (const r of results) if (r.status === "rejected") console.error("Order email failed:", r.reason);
  return row;
}
