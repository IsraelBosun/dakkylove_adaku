import type { Metadata, Viewport } from "next";
import { Cinzel, Cormorant_Garamond, Source_Serif_4 } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { BagProvider } from "@/components/bag/BagProvider";
import { BagDrawer } from "@/components/bag/BagDrawer";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteFooter } from "@/components/SiteFooter";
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

// Wordmark only, to echo the lettering on her covers.
const cinzel = Cinzel({
  variable: "--font-cinzel",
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
  themeColor: "#0b0909",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${body.variable} ${cinzel.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <BagProvider>
          <SiteHeader />
          <div className="flex flex-1 flex-col">{children}</div>
          <SiteFooter />
          <BagDrawer />
        </BagProvider>
        <Analytics />
      </body>
    </html>
  );
}
