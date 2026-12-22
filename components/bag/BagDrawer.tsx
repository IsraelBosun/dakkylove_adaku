"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { DELIVERY_FEES, MAX_QTY, formatNaira } from "@/lib/shop";
import { useBag } from "./BagProvider";

// A bottom sheet on phones, a side panel from md up.
export function BagDrawer() {
  const { priced, isOpen, close, setQty, remove } = useBag();
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, close]);

  const empty = priced.lines.length === 0;

  return (
    <div className="fixed inset-0 z-[70]" inert={!isOpen} aria-hidden={!isOpen}>
      <div
        onClick={close}
        className={`absolute inset-0 bg-[#1d1114]/55 transition-opacity duration-300 ${isOpen ? "opacity-100" : "pointer-events-none opacity-0"}`}
      />
      <section
        role="dialog"
        aria-modal="true"
        aria-label="Your bag"
        className={`absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-lg border-t border-line bg-surface transition-transform duration-300 ease-out md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[420px] md:rounded-none md:border-l md:border-t-0 ${
          isOpen ? "translate-y-0 md:translate-x-0" : "translate-y-full md:translate-x-full md:translate-y-0"
        }`}
      >
        <div className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-line md:hidden" aria-hidden />
        <header className="flex items-center justify-between px-6 pb-4 pt-4 md:pt-6">
          <h2 className="font-serif text-3xl text-ink">Your bag</h2>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Close bag"
            className="grid h-11 w-11 place-items-center text-muted transition-colors hover:text-ink"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </header>

        {empty ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 pb-12 pt-6 text-center">
            <p className="font-serif text-2xl text-ink">Your bag is empty.</p>
            <p className="max-w-xs text-sm leading-relaxed text-muted">
              Every secret has a price. Pick a paperback and we will deliver it to your door.
            </p>
            <Link href="/#books" onClick={close} className="btn-gold mt-2 w-full sm:w-auto">
              Browse the books
            </Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto overscroll-contain border-y border-line px-6">
              {priced.lines.map(({ book, qty, total }) => (
                <li key={book.slug} className="flex gap-4 py-5">
                  <Image
                    src={book.cover.src}
                    width={book.cover.width}
                    height={book.cover.height}
                    alt=""
                    sizes="72px"
                    className="aspect-[2/3] w-[72px] shrink-0 object-cover"
                  />
                  <div className="flex min-w-0 flex-1 flex-col">
                    <p className="font-serif text-xl leading-tight text-ink">{book.shortTitle}</p>
                    <p className="mt-1 text-sm text-muted">Paperback, {formatNaira(book.price)}</p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center border border-line">
                        <button
                          type="button"
                          onClick={() => setQty(book.slug, qty - 1)}
                          aria-label={`Remove one copy of ${book.shortTitle}`}
                          className="grid h-10 w-10 place-items-center text-lg text-muted hover:text-ink"
                        >
                          −
                        </button>
                        <span className="w-7 text-center text-sm tabular-nums text-ink" aria-live="polite">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setQty(book.slug, qty + 1)}
                          disabled={qty >= MAX_QTY}
                          aria-label={`Add one more copy of ${book.shortTitle}`}
                          className="grid h-10 w-10 place-items-center text-lg text-muted hover:text-ink disabled:opacity-30"
                        >
                          +
                        </button>
                      </div>
                      <p className="text-sm font-medium tabular-nums text-ink">{formatNaira(total)}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => remove(book.slug)}
                      className="mt-2 self-start text-xs text-muted underline underline-offset-4 hover:text-blood-bright"
                    >
                      Remove
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <footer className="px-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-5">
              <div className="flex items-baseline justify-between">
                <span className="text-sm text-muted">Subtotal</span>
                <span className="font-serif text-3xl tabular-nums text-ink">{formatNaira(priced.subtotal)}</span>
              </div>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                Delivery is added at checkout: {formatNaira(DELIVERY_FEES.lagos)} within Lagos,{" "}
                {formatNaira(DELIVERY_FEES.outside)} outside Lagos.
              </p>
              <Link href="/checkout" onClick={close} className="btn-gold mt-5 w-full">
                Checkout
              </Link>
              <button
                type="button"
                onClick={close}
                className="mt-3 w-full py-2 text-sm text-muted underline-offset-4 hover:text-ink hover:underline"
              >
                Keep browsing
              </button>
            </footer>
          </>
        )}
      </section>
    </div>
  );
}
