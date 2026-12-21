"use client";

import { useBag } from "./BagProvider";

export function BagButton() {
  const { priced, ready, open } = useBag();
  const count = ready ? priced.count : 0;
  return (
    <button
      type="button"
      onClick={open}
      aria-label={count ? `Open bag, ${count} ${count === 1 ? "book" : "books"}` : "Open bag"}
      className="flex h-11 items-center gap-2 px-2 text-ink transition-colors hover:text-gold"
    >
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
        <path d="M5 8h14l-1.2 11.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8L5 8Z" />
        <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
      </svg>
      <span className="text-sm tabular-nums" aria-hidden>
        Bag
        {count > 0 && (
          // Re-keyed on every change, so the count gives a small bump when a book is added.
          <span key={count} className="anim-bump ml-1">
            ({count})
          </span>
        )}
      </span>
    </button>
  );
}
