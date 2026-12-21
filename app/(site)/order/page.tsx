import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ClearBag } from "@/components/checkout/ClearBag";
import { confirmPayment } from "@/lib/confirm-payment";
import { REFERENCE_PATTERN, verifyTransaction, type VerifiedTransaction } from "@/lib/paystack";
import { formatNaira } from "@/lib/shop";

export const metadata: Metadata = {
  title: "Your order | Dakkylove",
  robots: { index: false },
};

// Paystack sends the reader here after payment, with ?reference=...
// The payment is checked with Paystack on the server before we say it worked.
export default function OrderPage({ searchParams }: PageProps<"/order">) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-5 pb-20 pt-10 md:pt-16">
      <Suspense fallback={<Checking />}>
        <OrderResult searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

function Checking() {
  return (
    <div className="border-y border-line py-14 text-center" role="status">
      
      <p className="font-serif text-2xl text-ink">Confirming your payment…</p>
    </div>
  );
}

type OrderMeta = {
  items?: { title: string; qty: number; total: number }[];
  subtotal?: number;
  delivery?: number;
  total?: number;
  customer?: { name?: string; address?: string; city?: string; state?: string; phone?: string };
};

async function OrderResult({ searchParams }: { searchParams: PageProps<"/order">["searchParams"] }) {
  const params = await searchParams;
  const reference = typeof params.reference === "string" ? params.reference : "";

  if (!REFERENCE_PATTERN.test(reference)) {
    return <Problem title="We couldn't find that order." body="If you have just paid, check your email for the Paystack receipt." />;
  }

  let tx: VerifiedTransaction;
  try {
    tx = await verifyTransaction(reference);
  } catch (err) {
    console.error(err);
    return (
      <Problem
        title="We couldn't confirm this payment yet."
        body={`Please refresh this page in a minute. If you were charged, your order is safe: keep your reference, ${reference}.`}
      />
    );
  }

  if (tx.status !== "success") {
    return (
      <Problem
        title="Payment not completed."
        body="Nothing was charged for this attempt. Your bag is still saved, so you can try again."
        retry
      />
    );
  }

  // Marks the order paid in Supabase and sends the emails (only the first time).
  try {
    await confirmPayment(tx);
  } catch (err) {
    console.error("Could not record payment:", err);
  }

  const order = ((tx.metadata as { order?: OrderMeta } | null)?.order ?? {}) as OrderMeta;
  const firstName = order.customer?.name?.split(" ")[0];

  return (
    <div className="border-y border-line py-10">
      <ClearBag />
      <h1 className="font-serif text-4xl leading-tight text-ink sm:text-5xl">
        Thank you{firstName ? `, ${firstName}` : ""}.
      </h1>
      <p className="mt-3 max-w-md text-muted">
        Your payment went through. A receipt is on its way to {tx.customer.email}, and we will
        call you to arrange delivery.
      </p>

      {order.items?.length ? (
        <dl className="mt-10 space-y-3 border-t border-line pt-6 text-sm">
          {order.items.map((item) => (
            <div key={item.title} className="flex justify-between gap-4">
              <dt className="text-ink">
                {item.qty} × {item.title}
              </dt>
              <dd className="tabular-nums text-ink">{formatNaira(item.total)}</dd>
            </div>
          ))}
          {typeof order.delivery === "number" && (
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Delivery</dt>
              <dd className="tabular-nums text-ink">{formatNaira(order.delivery)}</dd>
            </div>
          )}
          <div className="flex items-baseline justify-between gap-4 border-t border-line pt-4">
            <dt className="text-ink">Paid</dt>
            <dd className="font-serif text-3xl tabular-nums text-ink">{formatNaira(tx.amount / 100)}</dd>
          </div>
        </dl>
      ) : null}

      {order.customer?.address && (
        <div className="mt-8 border border-line bg-surface p-5">
          <p className="text-sm text-muted">Delivering to</p>
          <p className="mt-2 leading-relaxed text-ink">
            {order.customer.name}
            <br />
            {order.customer.address}, {order.customer.city}, {order.customer.state}
          </p>
        </div>
      )}

      <p className="mt-6 text-center text-xs text-muted">Order reference: {tx.reference}</p>
      <Link href="/" className="btn-ghost mt-8 w-full">
        Back to the books
      </Link>
    </div>
  );
}

function Problem({ title, body, retry = false }: { title: string; body: string; retry?: boolean }) {
  return (
    <div className="border-y border-line py-14 text-center">
      <h1 className="font-serif text-4xl leading-tight text-ink">{title}</h1>
      <p className="mx-auto mt-4 max-w-md text-muted">{body}</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        {retry && (
          <Link href="/checkout" className="btn-gold w-full sm:w-auto">
            Try again
          </Link>
        )}
        <Link href="/" className="btn-ghost w-full sm:w-auto">
          Back to the books
        </Link>
      </div>
    </div>
  );
}
