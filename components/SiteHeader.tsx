import Link from "next/link";
import { BagButton } from "./bag/BagButton";
import { MobileMenu } from "./MobileMenu";
import { NAV_LINKS } from "@/lib/nav";

// A masthead: italic wordmark in the centre, links to the left, bag to the right.
export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-bg">
      <div className="mx-auto grid h-16 w-full max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-5 md:h-20 md:px-10">
        <nav aria-label="Main" className="hidden md:block">
          <ul className="flex items-center gap-7">
            {NAV_LINKS.map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="link-draw text-muted hover:text-ink">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <Link
          href="/"
          className="masthead-mark col-start-1 justify-self-start font-serif text-[1.9rem] italic leading-none text-ink md:col-start-2 md:justify-self-center md:text-[2.4rem]"
        >
          Dakkylove
        </Link>
        <div className="col-start-3 flex items-center justify-end gap-1">
          <BagButton />
          <MobileMenu />
        </div>
      </div>
    </header>
  );
}
