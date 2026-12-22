import type { CSSProperties } from "react";

// A small engraved divider: two hairlines and a diamond, in the accent colour.
// It draws itself from the centre outwards: on load ("now") or as it scrolls
// into view ("view").
export function Ornament({
  className = "",
  align = "center",
  motion = "view",
  delay = 0,
}: {
  className?: string;
  align?: "center" | "left";
  motion?: "now" | "view";
  delay?: number;
}) {
  return (
    <svg
      viewBox="0 0 220 20"
      className={`orn orn-${motion} block h-5 w-48 overflow-visible text-gold sm:w-56 ${align === "center" ? "mx-auto" : ""} ${className}`}
      style={{ "--d": `${delay}ms` } as CSSProperties}
      aria-hidden
    >
      {/* Both lines start at the jewel, so they draw outwards. */}
      <path className="orn-line" pathLength={1} d="M88 10H0" stroke="currentColor" strokeWidth="0.75" fill="none" />
      <path className="orn-line" pathLength={1} d="M132 10h88" stroke="currentColor" strokeWidth="0.75" fill="none" />
      <g className="orn-gem">
        <path d="M110 2l8 8-8 8-8-8z" fill="none" stroke="currentColor" strokeWidth="0.9" />
        <path d="M110 6.5l3.5 3.5-3.5 3.5-3.5-3.5z" fill="currentColor" />
      </g>
      <circle className="orn-dot" cx="94" cy="10" r="1.4" fill="currentColor" />
      <circle className="orn-dot" cx="126" cy="10" r="1.4" fill="currentColor" />
    </svg>
  );
}
