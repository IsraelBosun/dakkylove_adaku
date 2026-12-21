"use client";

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
  return (
    <button type="button" onClick={() => add(slug)} className={className}>
      {label}
    </button>
  );
}
