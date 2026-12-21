// Prices, delivery fees and order maths. Shared by the bag, the checkout page
// and the server, so the total a reader sees is the total Paystack charges.
import { books, type Book } from "./books";

export const DELIVERY_FEES = { lagos: 4000, outside: 8000 } as const;
export const MAX_QTY = 10;

export type SellableBook = Book & { price: number; cover: NonNullable<Book["cover"]> };

export const sellableBooks = books.filter(
  (b): b is SellableBook => b.status === "available" && typeof b.price === "number" && !!b.cover,
);

export function findSellable(slug: string) {
  return sellableBooks.find((b) => b.slug === slug);
}

// Lagos first, since most orders are expected there.
export const NIGERIAN_STATES = [
  "Lagos",
  "Abia", "Adamawa", "Akwa Ibom", "Anambra", "Bauchi", "Bayelsa", "Benue", "Borno",
  "Cross River", "Delta", "Ebonyi", "Edo", "Ekiti", "Enugu", "FCT (Abuja)", "Gombe",
  "Imo", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Kwara", "Nasarawa",
  "Niger", "Ogun", "Ondo", "Osun", "Oyo", "Plateau", "Rivers", "Sokoto", "Taraba",
  "Yobe", "Zamfara",
] as const;

export function deliveryFeeFor(state: string) {
  return state === "Lagos" ? DELIVERY_FEES.lagos : DELIVERY_FEES.outside;
}

export function formatNaira(amount: number) {
  return "₦" + Math.round(amount).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

export type BagItem = { slug: string; qty: number };

export function priceBag(items: BagItem[]) {
  const lines = items.flatMap((item) => {
    const book = findSellable(item.slug);
    return book ? [{ book, qty: item.qty, total: book.price * item.qty }] : [];
  });
  const subtotal = lines.reduce((sum, l) => sum + l.total, 0);
  const count = lines.reduce((sum, l) => sum + l.qty, 0);
  return { lines, subtotal, count };
}
