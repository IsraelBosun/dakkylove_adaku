import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Source_Serif_4 } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { ScrollReveal } from "@/components/ScrollReveal";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
});

// Body text: a book serif, not a default UI sans.
const body = Source_Serif_4({
  variable: "--font-body",
  subsets: ["latin"],
});

const siteUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL
  ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
  : "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: "Dakkylove | Dark romance, mystery and suspense",
  description:
    "Books by Dakkylove: Black Widow: The Widow's Curse and The Queen and the Lycan. Order the paperbacks with delivery across Nigeria.",
  openGraph: {
    title: "Dakkylove | Where love meets darkness",
    description:
      "Dark romance, mystery and supernatural suspense. Start the Black Widow series today.",
    images: [{ url: "/images/black-widow-cover.jpg", width: 1000, height: 1500 }],
  },
};

export const viewport: Viewport = {
  themeColor: "#f6f0e7",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${cormorant.variable} ${body.variable}h-full antialiased`}
    >
      <head>
        {/* Before first paint: lets scroll animations wait until they are in view.
            Without JavaScript this never runs and the page simply shows. */}
        <script dangerouslySetInnerHTML={{ __html: "document.documentElement.classList.add('js')" }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        {children}
        <ScrollReveal />
        <Analytics />
      </body>
    </html>
  );
}
