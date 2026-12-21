"use client";

import { createContext, useCallback, useContext, useState, useSyncExternalStore, type ReactNode } from "react";
import { getServerSnapshot, getSnapshot, subscribe, writeBag } from "@/lib/bag-store";
import { MAX_QTY, priceBag, type BagItem } from "@/lib/shop";

type BagContextValue = {
  items: BagItem[];
  priced: ReturnType<typeof priceBag>;
  /** False during the server render and hydration, before localStorage is read. */
  ready: boolean;
  add: (slug: string) => void;
  setQty: (slug: string, qty: number) => void;
  remove: (slug: string) => void;
  clear: () => void;
  isOpen: boolean;
  open: () => void;
  close: () => void;
};

const BagContext = createContext<BagContextValue | null>(null);

const noopSubscribe = () => () => {};

export function BagProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const ready = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const [isOpen, setIsOpen] = useState(false);
  // Stable, so effects that depend on them (focus, Escape key) run only on open/close.
  const open = useCallback(() => setIsOpen(true), []);
  const close = useCallback(() => setIsOpen(false), []);

  function setQty(slug: string, qty: number) {
    const current = getSnapshot();
    if (qty <= 0) {
      writeBag(current.filter((i) => i.slug !== slug));
      return;
    }
    const capped = Math.min(qty, MAX_QTY);
    const exists = current.some((i) => i.slug === slug);
    writeBag(
      exists
        ? current.map((i) => (i.slug === slug ? { ...i, qty: capped } : i))
        : [...current, { slug, qty: capped }],
    );
  }

  const value: BagContextValue = {
    items,
    priced: priceBag(items),
    ready,
    add(slug) {
      const existing = getSnapshot().find((i) => i.slug === slug);
      setQty(slug, (existing?.qty ?? 0) + 1);
      setIsOpen(true);
    },
    setQty,
    remove: (slug) => setQty(slug, 0),
    clear: () => writeBag([]),
    isOpen,
    open,
    close,
  };

  return <BagContext value={value}>{children}</BagContext>;
}

export function useBag() {
  const ctx = useContext(BagContext);
  if (!ctx) throw new Error("useBag must be used inside <BagProvider>");
  return ctx;
}
