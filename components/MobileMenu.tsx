"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AMAZON_STORE_URL } from "@/lib/books";
import { NAV_LINKS } from "@/lib/nav";

const noopSubscribe = () => () => {};

export function MobileMenu() {
  const [open, setOpen] = useState(false);
  // Portalled to <body> so the full-screen menu sits above the sticky header.
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open menu"
        aria-expanded={open}
        className="grid h-11 w-11 place-items-center text-ink"
      >
        <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
          <path d="M4 8h16M4 16h16" />
        </svg>
      </button>

      {mounted &&
        createPortal(
          <div
            className={`fixed inset-0 z-[60] flex flex-col bg-bg transition-[opacity,visibility] duration-300 ease-out md:hidden ${open ? "visible opacity-100" : "invisible opacity-0"}`}
            inert={!open}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
          >
            <div className="flex h-16 items-center justify-between border-b border-line px-5">
              <span className="font-serif text-[1.9rem] italic leading-none text-ink">Dakkylove</span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="grid h-11 w-11 place-items-center text-ink"
              >
                <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </div>
            <nav className="flex flex-col px-5 pt-4">
              {NAV_LINKS.map(([label, href], i) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className={`border-b border-line py-5 font-serif text-3xl text-ink transition-all duration-500 ease-out ${open ? "translate-x-0 opacity-100" : "-translate-x-3 opacity-0"}`}
                  style={{ transitionDelay: open ? `${60 + i * 45}ms` : "0ms" }}
                >
                  {label}
                </Link>
              ))}
              <a
                href={AMAZON_STORE_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="py-6 text-muted underline underline-offset-4"
              >
                Kindle editions on Amazon
              </a>
            </nav>
          </div>,
          document.body,
        )}
    </div>
  );
}
