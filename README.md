# dakkylove_adaku

Author website for Dakkylove, writer of dark romance, mystery and supernatural suspense.
Readers can order the paperbacks with delivery in Nigeria and pay through Paystack.
Built with Next.js (App Router), TypeScript and Tailwind CSS, with Vercel Analytics.

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Payments (Paystack)

Create `.env.local` in the project root:

```
PAYSTACK_SECRET_KEY=sk_test_xxx
```

Use the test secret key from the Paystack dashboard (Settings, API Keys) while testing, and the
live key in production. On Vercel, add the same variable under Project Settings, Environment
Variables. Without it, checkout shows "Online payment is not switched on yet".

Optional: `SITE_URL` (for example `https://dakkylove.com`) sets where Paystack sends readers back
after paying. By default the site uses the address the order came from.

How an order works:

1. The bag is kept in the browser (`lib/bag-store.ts`).
2. `/checkout` collects name, email, phone and delivery address.
3. `POST /api/checkout` reprices the bag on the server, adds delivery and starts a Paystack payment.
4. Paystack sends the reader to `/order`, which checks the payment with Paystack before confirming.

Each order's books, phone number and address appear on the transaction in the Paystack dashboard.

## Where things live

- `lib/books.ts`: book data (titles, blurbs, covers, Amazon links, paperback prices).
- `lib/shop.ts`: delivery fees (₦4,000 Lagos, ₦8,000 elsewhere) and the list of states.
- `app/page.tsx`: the home page.
- `app/checkout`, `app/order`, `app/api/checkout`: the order flow.
- `app/globals.css`: colours and buttons. The site is dark only.
- `components/`: header, footer, bag, mobile menu, newsletter form (a placeholder until an email
  provider is connected).
- `public/images/`: book covers and author photo.

## Design rules

Kept deliberately plain so it does not read as AI-generated: no glows, gradients, blur or glass
effects, no small spaced-out capital labels above headings, no big rounded cards, no icons in
circles, no scroll fade-in animations. Flat colours, thin rules, serif type, square corners.

## Deploy

Deploy on Vercel, set `PAYSTACK_SECRET_KEY`, then enable Analytics in the project's Vercel
dashboard (Analytics tab).
