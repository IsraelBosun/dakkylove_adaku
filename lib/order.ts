// Checks an order sent from the checkout page. The server never trusts prices
// or totals from the browser: it reprices everything from lib/shop.ts.
import { MAX_QTY, NIGERIAN_STATES, deliveryFeeFor, findSellable, priceBag, type BagItem } from "./shop";

export type Customer = {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  note: string;
};

export type OrderInput = { items: BagItem[]; customer: Customer };

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[0-9][0-9\s-]{6,18}$/;

function text(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function parseOrder(body: unknown): { order: OrderInput } | { error: string } {
  if (!body || typeof body !== "object") return { error: "We couldn't read your order." };
  const { items, customer } = body as { items?: unknown; customer?: Record<string, unknown> };

  if (!Array.isArray(items) || items.length === 0 || items.length > 20) {
    return { error: "Your bag is empty." };
  }
  const merged = new Map<string, number>();
  for (const item of items) {
    const slug = (item as BagItem)?.slug;
    const qty = (item as BagItem)?.qty;
    if (typeof slug !== "string" || !findSellable(slug) || !Number.isInteger(qty) || qty < 1) {
      return { error: "One of the books in your bag is no longer available. Please refresh and try again." };
    }
    merged.set(slug, Math.min((merged.get(slug) ?? 0) + qty, MAX_QTY));
  }

  const c = {
    name: text(customer?.name, 100),
    email: text(customer?.email, 254).toLowerCase(),
    phone: text(customer?.phone, 20),
    address: text(customer?.address, 300),
    city: text(customer?.city, 100),
    state: text(customer?.state, 40),
    note: text(customer?.note, 300),
  };
  if (c.name.length < 2) return { error: "Please enter your full name." };
  if (!EMAIL.test(c.email)) return { error: "Please enter a valid email address." };
  if (!PHONE.test(c.phone)) return { error: "Please enter a valid phone number." };
  if (c.address.length < 5) return { error: "Please enter your delivery address." };
  if (c.city.length < 2) return { error: "Please enter your town or area." };
  if (!(NIGERIAN_STATES as readonly string[]).includes(c.state)) return { error: "Please choose your state." };

  return { order: { items: [...merged].map(([slug, qty]) => ({ slug, qty })), customer: c } };
}

export function totalsFor(order: OrderInput) {
  const priced = priceBag(order.items);
  const delivery = deliveryFeeFor(order.customer.state);
  return { ...priced, delivery, total: priced.subtotal + delivery };
}
