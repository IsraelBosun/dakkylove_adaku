"use client";

import { useEffect, useRef, useState } from "react";
import { useBag } from "./BagProvider";

export function AddToBagButton({
  slug,
  label = "Add to bag",
  className = "",
}: {
  slug: string;
  label?: string;
  className?: string;
}) {
  const { add } = useBag();
  const [added, setAdded] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <button
      type="button"
      onClick={() => {
        add(slug);
        setAdded(true);
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setAdded(false), 1400);
      }}
      className={`relative overflow-hidden ${className}`}
    >
      {/* Both labels share the space; the swap slides vertically. */}
      <span
        className={`block transition-all duration-300 ease-out ${added ? "-translate-y-3 opacity-0" : "translate-y-0 opacity-100"}`}
      >
        {label}
      </span>
      <span
        aria-live="polite"
        className={`absolute inset-0 flex items-center justify-center transition-all duration-300 ease-out ${added ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"}`}
      >
        {added ? "Added to bag" : ""}
      </span>
    </button>
  );
}
