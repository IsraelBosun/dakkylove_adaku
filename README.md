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

## Admin (/admin)

Sign in at `/admin/login` with an email and password. Admins are users in Supabase
(Authentication > Users), and only emails listed in `ADMIN_EMAILS` (comma separated; defaults to
adaogbonnaya@gmail.com) are let in. A sign-in lasts 90 days on that device. To add someone, create
them in Supabase and add their email to `ADMIN_EMAILS` in Vercel. The dashboard shows money in (all
time and this month), delivery fees, copies sold per book, Lagos vs outside Lagos, and every
order with the customer's phone (call or WhatsApp), email and address. Tabs show paid,
unfinished (opened Paystack but did not pay) and failed payments.

Without Supabase, orders are read live from Paystack. With Supabase set up (below), orders come
from the database and each paid order gets "Mark as sent" (emails the customer) and "Mark as
delivered" buttons, plus a "To send" tab.

## Supabase and email

1. Create a free Supabase project. In SQL Editor, run `supabase/schema.sql` once.
2. From Project Settings, API, copy the project URL and the `service_role` key into
   `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.
3. Gmail: turn on 2-Step Verification on the shop's Google account, create an App Password,
   and put it in `GMAIL_APP_PASSWORD` (with `GMAIL_USER` set to that Gmail address).
4. Once the site is live, set the Paystack webhook URL to
   `https://<your-domain>/api/paystack/webhook` (Paystack, Settings, API Keys and Webhooks).

When a payment succeeds the order is marked paid and two emails go out: a confirmation to the
customer and an alert to `ORDER_ALERT_EMAIL`. This is triggered by the webhook, by the reader
returning to `/order`, or by opening `/admin` (which checks Paystack for paid orders it missed).
Each order's emails are sent once only.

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
