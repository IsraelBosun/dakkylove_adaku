"use client";

import { useSyncExternalStore } from "react";
import { featuredBook } from "@/lib/books";
import { findSellable, formatNaira } from "@/lib/shop";
import { useBag } from "./bag/BagProvider";

function subscribeScroll(cb: () => void) {
  window.addEventListener("scroll", cb, { passive: true });
  return () => window.removeEventListener("scroll", cb);
}

// Phones only: once the reader scrolls past the hero, a plain bar at the bottom
// keeps "buy" one tap away. It shows the bag total once something is in it.
export function MobileBuyBar() {
  const scrolled = useSyncExternalStore(subscribeScroll, () => window.scrollY > 560, () => false);
  const { priced, ready, add, open, isOpen } = useBag();
  const book = findSellable(featuredBook.slug);
  const visible = scrolled && !isOpen && ready;
  const hasItems = priced.count > 0;

  if (!book || !ready) return null;

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg px-5 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 transition-transform duration-300 ease-out md:hidden ${visible ? "translate-y-0" : "translate-y-full"}`}
      inert={!visible}
      aria-hidden={!visible}
    >
      <div className="flex items-center gap-4">
        <div className="min-w-0 flex-1">
          {hasItems ? (
            <>
              <p className="text-sm text-muted">
                {priced.count} {priced.count === 1 ? "book" : "books"} in your bag
              </p>
              <p className="font-serif text-xl tabular-nums text-ink">{formatNaira(priced.subtotal)}</p>
            </>
          ) : (
            <>
              <p className="truncate font-serif text-lg leading-tight text-ink">{book.shortTitle}</p>
              <p className="text-sm text-muted">Paperback, {formatNaira(book.price)}</p>
            </>
          )}
        </div>
        {hasItems ? (
          <button type="button" onClick={open} className="btn-gold">
            View bag
          </button>
        ) : (
          <button type="button" onClick={() => add(book.slug)} className="btn-gold">
            Add to bag
          </button>
        )}
      </div>
    </div>
  );
}
