import type { CSSProperties, ReactNode } from "react";

type Part = string | { em: string; className?: string };

// Splits a headline into words that rise out of a mask, one after another.
// Parts given as { em } are set in italics (e.g. the accent phrase).
export function RisingWords({ parts, delay = 0 }: { parts: Part[]; delay?: number }) {
  let i = 0;
  const out: ReactNode[] = [];
  parts.forEach((part, p) => {
    const text = typeof part === "string" ? part : part.em;
    const words = text.split(/\s+/).filter(Boolean);
    words.forEach((word, w) => {
      const inner = (
        <span style={{ "--i": i } as CSSProperties}>
          {typeof part === "string" ? word : <em className={part.className}>{word}</em>}
        </span>
      );
      out.push(
        <span key={`${p}-${w}`} className="w">
          {inner}
        </span>,
        " ",
      );
      i++;
    });
  });
  return (
    <span className="words" style={{ "--d": `${delay}ms` } as CSSProperties}>
      {out}
    </span>
  );
}

// A line whose words darken one by one once it comes into view.
export function InkWords({ text }: { text: string }) {
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <>
      {words.map((word, i) => (
        <span key={i}>
          <span className="lw" style={{ "--i": i } as CSSProperties}>
            {word}
          </span>{" "}
        </span>
      ))}
    </>
  );
}
