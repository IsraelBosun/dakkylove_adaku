import Link from "next/link";
import { AMAZON_STORE_URL } from "@/lib/books";
import { NAV_LINKS } from "@/lib/nav";

export function SiteFooter() {
  return (
    // Extra bottom space on phones so the sticky buy bar never covers the footer.
    <footer className="band-wine pb-28 pt-12 md:pb-12">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-5 md:flex-row md:items-start md:justify-between md:px-10">
        <div>
          <p className="font-serif text-3xl italic text-ink">Dakkylove</p>
          <p className="mt-2 max-w-xs text-muted">Where love meets darkness. Paperbacks delivered across Nigeria.</p>
        </div>
        <nav aria-label="Footer">
          <ul className="flex flex-wrap gap-x-6 gap-y-3 text-muted">
            {NAV_LINKS.map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="hover:text-ink">
                  {label}
                </Link>
              </li>
            ))}
            <li>
              <a href={AMAZON_STORE_URL} target="_blank" rel="noopener noreferrer" className="hover:text-ink">
                Amazon
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <p className="mx-auto mt-10 w-full max-w-6xl border-t border-line px-5 pt-6 text-sm text-muted md:px-10">
        © 2026 Dakkylove. Payments are processed by Paystack.
      </p>
    </footer>
  );
}
