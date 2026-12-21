"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { useBag } from "@/components/bag/BagProvider";
import { DELIVERY_FEES, MAX_QTY, NIGERIAN_STATES, deliveryFeeFor, formatNaira } from "@/lib/shop";

const input =
  "h-12 w-full rounded-[2px] border border-line bg-bg px-4 text-base text-ink placeholder:text-muted/70 transition-colors focus:border-gold focus:outline-none";

function Field({ label, htmlFor, hint, children }: { label: string; htmlFor: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-2 block text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export function CheckoutForm() {
  const { items, priced, ready, setQty } = useBag();
  const [state, setState] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "error">("idle");
  const [error, setError] = useState("");

  if (!ready) {
    return <p className="mt-10 text-muted">Loading your bag…</p>;
  }

  if (priced.lines.length === 0) {
    return (
      <div className="mt-10 border-y border-line py-12">
        <p className="font-serif text-3xl text-ink">Your bag is empty.</p>
        <p className="mt-3 max-w-sm text-muted">Add a paperback and come back here to pay.</p>
        <Link href="/#books" className="btn-gold mt-8 w-full sm:w-auto">
          Browse the books
        </Link>
      </div>
    );
  }

  const delivery = state ? deliveryFeeFor(state) : null;
  const total = priced.subtotal + (delivery ?? 0);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;
    const data = new FormData(e.currentTarget);
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          customer: Object.fromEntries(
            ["name", "email", "phone", "address", "city", "state", "note"].map((k) => [k, data.get(k) ?? ""]),
          ),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
      if (!res.ok || !json.url) throw new Error(json.error || "Something went wrong. Please try again.");
      window.location.assign(json.url);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  const summary = (
    <div className="border border-line bg-surface p-5 sm:p-6">
      <h2 className="font-serif text-2xl text-ink">Your order</h2>
      <ul className="mt-4 divide-y divide-line">
        {priced.lines.map(({ book, qty, total: lineTotal }) => (
          <li key={book.slug} className="flex gap-4 py-4">
            <Image
              src={book.cover.src}
              width={book.cover.width}
              height={book.cover.height}
              alt=""
              sizes="56px"
              className="aspect-[2/3] w-14 shrink-0 object-cover"
            />
            <div className="flex min-w-0 flex-1 flex-col justify-between">
              <p className="font-serif text-lg leading-tight text-ink">{book.shortTitle}</p>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center border border-line">
                  <button
                    type="button"
                    onClick={() => setQty(book.slug, qty - 1)}
                    aria-label={`Remove one copy of ${book.shortTitle}`}
                    className="grid h-9 w-9 place-items-center text-muted hover:text-ink"
                  >
                    −
                  </button>
                  <span className="w-6 text-center text-sm tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty(book.slug, qty + 1)}
                    disabled={qty >= MAX_QTY}
                    aria-label={`Add one more copy of ${book.shortTitle}`}
                    className="grid h-9 w-9 place-items-center text-muted hover:text-ink disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
                <span className="text-sm tabular-nums text-ink">{formatNaira(lineTotal)}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
      <dl className="mt-2 space-y-2 border-t border-line pt-4 text-sm">
        <div className="flex justify-between">
          <dt className="text-muted">Subtotal</dt>
          <dd className="tabular-nums text-ink">{formatNaira(priced.subtotal)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-muted">Delivery</dt>
          <dd className="text-right tabular-nums text-ink">
            {delivery === null ? (
              <span className="text-muted">Choose your state</span>
            ) : (
              <>
                {formatNaira(delivery)}{" "}
                <span className="text-muted">({state === "Lagos" ? "within Lagos" : "outside Lagos"})</span>
              </>
            )}
          </dd>
        </div>
        <div className="flex items-baseline justify-between border-t border-line pt-4">
          <dt className="text-ink">Total</dt>
          <dd className="font-serif text-3xl tabular-nums text-ink">{formatNaira(total)}</dd>
        </div>
      </dl>
    </div>
  );

  return (
    <div className="mt-8 grid gap-8 md:mt-12 lg:grid-cols-[1fr_400px] lg:items-start lg:gap-12">
      {/* On phones the summary comes first, so readers see what they are paying for. */}
      <div className="lg:sticky lg:top-24 lg:order-2">{summary}</div>

      <form onSubmit={onSubmit} className="lg:order-1">
        <fieldset disabled={status === "sending"} className="space-y-8">
          <section className="space-y-5">
            <h2 className="font-serif text-2xl text-ink">Your details</h2>
            <Field label="Full name" htmlFor="name">
              <input id="name" name="name" required minLength={2} autoComplete="name" className={input} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Email" htmlFor="email" hint="Your receipt goes here.">
                <input id="email" name="email" type="email" required autoComplete="email" inputMode="email" className={input} />
              </Field>
              <Field label="Phone number" htmlFor="phone" hint="For the delivery rider.">
                <input
                  id="phone"
                  name="phone"
                  type="tel"
                  required
                  autoComplete="tel"
                  inputMode="tel"
                  pattern="\+?[0-9][0-9\s\-]{6,18}"
                  placeholder="0801 234 5678"
                  className={input}
                />
              </Field>
            </div>
          </section>

          <section className="space-y-5">
            <h2 className="font-serif text-2xl text-ink">Delivery</h2>
            <Field label="Street address" htmlFor="address">
              <input id="address" name="address" required minLength={5} autoComplete="street-address" className={input} />
            </Field>
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Town or area" htmlFor="city">
                <input id="city" name="city" required minLength={2} autoComplete="address-level2" placeholder="e.g. Lekki" className={input} />
              </Field>
              <Field label="State" htmlFor="state">
                <div className="relative">
                  <select
                    id="state"
                    name="state"
                    required
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    autoComplete="address-level1"
                    className={`${input} appearance-none pr-10 ${state ? "" : "text-muted"}`}
                  >
                    <option value="" disabled>
                      Choose your state
                    </option>
                    {NIGERIAN_STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <svg viewBox="0 0 24 24" className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                    <path d="m6 9 6 6 6-6" />
                  </svg>
                </div>
              </Field>
            </div>
            <p className="text-sm text-muted">
              Delivery is {formatNaira(DELIVERY_FEES.lagos)} within Lagos and{" "}
              {formatNaira(DELIVERY_FEES.outside)} anywhere else in Nigeria.
            </p>
            <Field label="Note for delivery (optional)" htmlFor="note">
              <textarea
                id="note"
                name="note"
                rows={3}
                maxLength={300}
                placeholder="Landmark, best time to call, gift message…"
                className={`${input} h-auto py-3`}
              />
            </Field>
          </section>
        </fieldset>

        {status === "error" && (
          <p role="alert" className="mt-6 border border-blood px-4 py-3 text-sm text-ink">
            {error}
          </p>
        )}

        {/* Sticks to the bottom of the screen on phones while the form is in view. */}
        <div className="sticky bottom-0 -mx-5 mt-8 border-t border-line bg-bg px-5 pb-[calc(1rem+env(safe-area-inset-bottom))] pt-4 sm:static sm:mx-0 sm:border-0 sm:bg-transparent sm:p-0">
          <button type="submit" disabled={status === "sending"} className="btn-gold h-13 w-full">
            {status === "sending" ? (
              "Opening secure payment…"
            ) : delivery === null ? (
              `Pay with Paystack`
            ) : (
              `Pay ${formatNaira(total)} with Paystack`
            )}
          </button>
          <p className="mt-3 text-center text-sm text-muted">
            You will pay on Paystack by card, bank transfer or USSD.
          </p>
        </div>
      </form>
    </div>
  );
}
