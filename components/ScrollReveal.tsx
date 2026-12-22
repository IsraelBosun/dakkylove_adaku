"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const TARGETS = ".reveal, .orn-view, .unveil-view, .ink-line, .rule-draw";

// Marks each animated element .is-in the first time it scrolls into view, which
// lets its (paused) CSS animation play. Runs again after every page change.
export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>(TARGETS)).filter(
      (el) => !el.classList.contains("is-in"),
    );
    if (!("IntersectionObserver" in window)) {
      els.forEach((el) => el.classList.add("is-in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        }
      },
      // Start a little before the element is fully on screen.
      { rootMargin: "0px 0px -10% 0px", threshold: 0.12 },
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [pathname]);

  return null;
}
