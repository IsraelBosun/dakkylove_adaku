import type { CSSProperties } from "react";
import Image from "next/image";
import type { Book } from "@/lib/books";

// The cover as it is: flat, with a soft paper shadow. No tilt, sheen or glow.
export function BookCover({
  cover,
  alt,
  sizes,
  eager = false,
  className = "",
}: {
  cover: NonNullable<Book["cover"]>;
  alt: string;
  sizes: string;
  eager?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={cover.src}
      width={cover.width}
      height={cover.height}
      alt={alt}
      sizes={sizes}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      className={`block aspect-[2/3] w-full object-cover shadow-[0_14px_30px_rgba(43,11,18,0.28)] ${className}`}
    />
  );
}

// A cover set inside a thin arched frame, like a church window. It is
// unveiled on load ("now") or as it scrolls into view ("view").
export function ArchCover({
  cover,
  alt,
  sizes,
  eager = false,
  motion = "view",
  delay = 0,
  className = "",
}: {
  cover: NonNullable<Book["cover"]>;
  alt: string;
  sizes: string;
  eager?: boolean;
  motion?: "now" | "view";
  delay?: number;
  className?: string;
}) {
  return (
    <div
      className={`arch arch-frame unveil-${motion} border border-gold/50 p-2.5 sm:p-3.5 ${className}`}
      style={{ "--d": `${delay}ms` } as CSSProperties}
    >
      <div className="arch overflow-hidden">
        <Image
          src={cover.src}
          width={cover.width}
          height={cover.height}
          alt={alt}
          sizes={sizes}
          loading={eager ? "eager" : "lazy"}
          fetchPriority={eager ? "high" : "auto"}
          className="block aspect-[2/3] w-full object-cover"
        />
      </div>
    </div>
  );
}

export function ComingSoonCover({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="arch flex aspect-[2/3] w-full flex-col items-center justify-center gap-3 border border-gold/50 bg-surface p-5 text-center">
      <p className="text-sm text-muted">{eyebrow}</p>
      <p className="font-serif text-2xl italic leading-tight text-ink sm:text-3xl">{title}</p>
      <p className="text-sm text-blood-bright">Coming soon</p>
    </div>
  );
}
