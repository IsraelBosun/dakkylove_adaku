import Image from "next/image";
import type { Book } from "@/lib/books";

// The cover as it is: flat, with a plain shadow. No tilt, sheen or glow.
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
      className={`block aspect-[2/3] w-full object-cover shadow-[0_12px_30px_rgba(0,0,0,0.55)] ${className}`}
    />
  );
}

export function ComingSoonCover({ eyebrow, title }: { eyebrow: string; title: string }) {
  return (
    <div className="flex aspect-[2/3] w-full flex-col items-center justify-center gap-3 border border-line bg-surface p-5 text-center">
      <p className="text-sm text-muted">{eyebrow}</p>
      <p className="font-serif text-2xl leading-tight text-ink sm:text-3xl">{title}</p>
      <p className="text-sm text-blood-bright">Coming soon</p>
    </div>
  );
}
