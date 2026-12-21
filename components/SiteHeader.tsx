import Link from "next/link";
import { BagButton } from "./bag/BagButton";
import { MobileMenu } from "./MobileMenu";
import { NAV_LINKS } from "@/lib/nav";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg">
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 md:px-10">
        <Link href="/" className="font-display text-lg tracking-[0.12em] text-ink md:text-xl">
          DAKKYLOVE
        </Link>
        <div className="flex items-center gap-2 md:gap-8">
          <nav aria-label="Main" className="hidden md:block">
            <ul className="flex items-center gap-7">
              {NAV_LINKS.map(([label, href]) => (
                <li key={href}>
                  <Link href={href} className="text-muted transition-colors hover:text-ink">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <BagButton />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
