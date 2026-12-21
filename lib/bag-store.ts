// The reader's bag, kept in localStorage so it survives a refresh.
// Read through useSyncExternalStore (see components/bag/BagProvider.tsx).
import { MAX_QTY, findSellable, type BagItem } from "./shop";

const KEY = "dakkylove-bag";
const EMPTY: BagItem[] = [];

let raw: string | null | undefined;
let cache: BagItem[] = EMPTY;
const listeners = new Set<() => void>();

function sanitize(value: unknown): BagItem[] {
  if (!Array.isArray(value)) return EMPTY;
  const out: BagItem[] = [];
  for (const item of value) {
    if (
      item &&
      typeof item.slug === "string" &&
      findSellable(item.slug) &&
      Number.isInteger(item.qty) &&
      item.qty > 0 &&
      !out.some((o) => o.slug === item.slug)
    ) {
      out.push({ slug: item.slug, qty: Math.min(item.qty, MAX_QTY) });
    }
  }
  return out.length ? out : EMPTY;
}

export function getSnapshot(): BagItem[] {
  let current: string | null;
  try {
    current = localStorage.getItem(KEY);
  } catch {
    return cache;
  }
  if (current !== raw) {
    raw = current;
    try {
      cache = current ? sanitize(JSON.parse(current)) : EMPTY;
    } catch {
      cache = EMPTY;
    }
  }
  return cache;
}

export function getServerSnapshot(): BagItem[] {
  return EMPTY;
}

export function subscribe(callback: () => void) {
  listeners.add(callback);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
}

export function writeBag(items: BagItem[]) {
  const next = items.length ? JSON.stringify(items) : null;
  raw = next;
  cache = items.length ? items : EMPTY;
  try {
    if (next) localStorage.setItem(KEY, next);
    else localStorage.removeItem(KEY);
  } catch {}
  listeners.forEach((l) => l());
}
