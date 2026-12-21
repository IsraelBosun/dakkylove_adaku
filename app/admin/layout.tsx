import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Admin | Dakkylove",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <>
      <header className="border-b border-line">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-5 md:px-10">
          <Link href="/admin" className="font-display tracking-[0.12em] text-ink">
            DAKKYLOVE <span className="font-sans text-sm tracking-normal text-muted">admin</span>
          </Link>
          <Link href="/" className="text-sm text-muted hover:text-ink">
            View site
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-20 pt-8 md:px-10">{children}</main>
    </>
  );
}
