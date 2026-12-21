// Turns Paystack transactions into shop orders and totals for /admin.
// Paystack is the record of truth: every order the site starts carries its
// books, customer and address in the transaction metadata.
import { confirmPayment } from "./confirm-payment";
import { dbConfigured, listOrders, type Fulfilment, type OrderRow } from "./orders-db";
import { listTransactions, type ListedTransaction } from "./paystack";

export type AdminOrder = {
  /** Only when orders come from Supabase. */
  fulfilment: Fulfilment | null;
  sentAt: string | null;
  deliveredAt: string | null;
  reference: string;
  status: "paid" | "unfinished" | "failed";
  rawStatus: string;
  amount: number;
  date: string;
  channel: string | null;
  email: string;
  name: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  note: string;
  items: { title: string; qty: number; total: number }[];
  delivery: number;
};

type Meta = {
  order?: {
    items?: { title?: string; qty?: number; total?: number }[];
    delivery?: number;
    customer?: Record<string, string | undefined>;
  };
};

function readMeta(raw: unknown): Meta | null {
  if (typeof raw === "string") {
    try {
      return JSON.parse(raw) as Meta;
    } catch {
      return null;
    }
  }
  return raw && typeof raw === "object" ? (raw as Meta) : null;
}

function toOrder(tx: ListedTransaction): AdminOrder | null {
  const order = readMeta(tx.metadata)?.order;
  if (!order) return null; // not started by this site
  const c = order.customer ?? {};
  const status =
    tx.status === "success" ? "paid" : tx.status === "failed" || tx.status === "reversed" ? "failed" : "unfinished";
  return {
    fulfilment: null,
    sentAt: null,
    deliveredAt: null,
    reference: tx.reference,
    status,
    rawStatus: tx.status,
    amount: tx.amount / 100,
    date: tx.paid_at ?? tx.created_at,
    channel: tx.channel,
    email: c.email ?? tx.customer.email,
    name: c.name ?? "",
    phone: c.phone ?? "",
    address: c.address ?? "",
    city: c.city ?? "",
    state: c.state ?? "",
    note: c.note ?? "",
    items: (order.items ?? []).map((i) => ({ title: i.title ?? "Book", qty: i.qty ?? 1, total: i.total ?? 0 })),
    delivery: order.delivery ?? 0,
  };
}

function fromRow(r: OrderRow): AdminOrder {
  return {
    fulfilment: r.fulfilment,
    sentAt: r.sent_at,
    deliveredAt: r.delivered_at,
    reference: r.reference,
    status: r.status === "paid" ? "paid" : r.status === "failed" ? "failed" : "unfinished",
    rawStatus: r.status,
    amount: r.amount,
    date: r.paid_at ?? r.created_at,
    channel: r.channel,
    email: r.email,
    name: r.customer_name,
    phone: r.phone,
    address: r.address,
    city: r.city,
    state: r.state,
    note: r.note,
    items: r.items.map((i) => ({ title: i.title, qty: i.qty, total: i.total })),
    delivery: r.delivery,
  };
}

/**
 * Orders from Supabase. Any order still "pending" that Paystack says was paid
 * (for example, the reader closed the tab and no webhook has arrived) is
 * confirmed here, which also sends its emails.
 */
async function ordersFromDb() {
  let rows = await listOrders();
  if (rows.some((r) => r.status === "pending")) {
    const txs = new Map((await listTransactions(3)).map((t) => [t.reference, t]));
    const updated = new Map<string, OrderRow>();
    for (const r of rows) {
      const tx = r.status === "pending" ? txs.get(r.reference) : undefined;
      if (tx?.status === "success") {
        const row = await confirmPayment(tx).catch((err) => {
          console.error(err);
          return null;
        });
        if (row) updated.set(row.reference, row);
      }
    }
    if (updated.size) rows = rows.map((r) => updated.get(r.reference) ?? r);
  }
  return rows.map(fromRow);
}

export async function getAdminData() {
  const orders = dbConfigured()
    ? await ordersFromDb()
    : (await listTransactions()).map(toOrder).filter((o): o is AdminOrder => o !== null);
  const paid = orders.filter((o) => o.status === "paid");

  const now = new Date();
  const monthKey = (d: Date) =>
    d.toLocaleDateString("en-CA", { timeZone: "Africa/Lagos", year: "numeric", month: "2-digit" });
  const thisMonth = monthKey(now);
  const paidThisMonth = paid.filter((o) => monthKey(new Date(o.date)) === thisMonth);

  const copies = new Map<string, { qty: number; revenue: number }>();
  for (const o of paid) {
    for (const i of o.items) {
      const row = copies.get(i.title) ?? { qty: 0, revenue: 0 };
      row.qty += i.qty;
      row.revenue += i.total;
      copies.set(i.title, row);
    }
  }

  return {
    orders,
    totals: {
      revenue: paid.reduce((s, o) => s + o.amount, 0),
      delivery: paid.reduce((s, o) => s + o.delivery, 0),
      paidCount: paid.length,
      monthRevenue: paidThisMonth.reduce((s, o) => s + o.amount, 0),
      monthCount: paidThisMonth.length,
      copiesSold: [...copies].map(([title, v]) => ({ title, ...v })).sort((a, b) => b.qty - a.qty),
      lagos: paid.filter((o) => o.state === "Lagos").length,
      outside: paid.filter((o) => o.state && o.state !== "Lagos").length,
      unfinished: orders.filter((o) => o.status === "unfinished").length,
      toSend: paid.filter((o) => o.fulfilment === "new").length,
    },
    tracksDelivery: dbConfigured(),
  };
}

/** wa.me link for a Nigerian number like 0801 234 5678 or +234 801 234 5678. */
export function whatsappLink(phone: string) {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = "234" + digits.slice(1);
  return digits.length >= 10 ? `https://wa.me/${digits}` : null;
}
