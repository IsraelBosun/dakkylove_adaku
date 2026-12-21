import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { getAdminData, whatsappLink, type AdminOrder } from "@/lib/admin-orders";
import { PaystackNotConfigured } from "@/lib/paystack";
import { formatNaira } from "@/lib/shop";
import { logout, updateFulfilment } from "./actions";

const FILTERS = [
  ["paid", "Paid"],
  ["tosend", "To send"],
  ["unfinished", "Unfinished"],
  ["failed", "Failed"],
  ["all", "All"],
] as const;
type Filter = (typeof FILTERS)[number][0];

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<p className="text-muted">Loading orders…</p>}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleString("en-GB", {
    timeZone: "Africa/Lagos",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

async function Dashboard({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  await requireAdmin();
  const params = await searchParams;
  const filter: Filter = FILTERS.some(([k]) => k === params.show) ? (params.show as Filter) : "paid";

  let data: Awaited<ReturnType<typeof getAdminData>>;
  try {
    data = await getAdminData();
  } catch (err) {
    const notSet = err instanceof PaystackNotConfigured;
    if (!notSet) console.error(err);
    return (
      <div className="border-y border-line py-10">
        <h1 className="font-serif text-3xl text-ink">
          {notSet ? "Paystack is not connected yet." : "Could not load orders from Paystack."}
        </h1>
        <p className="mt-3 max-w-lg text-muted">
          {notSet
            ? "Add PAYSTACK_SECRET_KEY to .env.local (and to Vercel when the site is live), then restart the server."
            : "Paystack did not answer. Refresh the page in a minute."}
        </p>
        <div className="mt-6">
          <LogoutButton />
        </div>
      </div>
    );
  }

  const { totals, tracksDelivery } = data;
  const shown =
    filter === "all"
      ? data.orders
      : filter === "tosend"
        ? data.orders.filter((o) => o.status === "paid" && o.fulfilment === "new")
        : data.orders.filter((o) => o.status === filter);
  const filters = FILTERS.filter(([k]) => k !== "tosend" || tracksDelivery);
  const counts = {
    paid: totals.paidCount,
    tosend: totals.toSend,
    unfinished: totals.unfinished,
    failed: data.orders.filter((o) => o.status === "failed").length,
    all: data.orders.length,
  };

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-4xl text-ink">Orders</h1>
          <p className="mt-1 text-sm text-muted">
            {tracksDelivery ? "Checked against Paystack" : "From Paystack"}, as of {formatDate(new Date().toISOString())}.
          </p>
        </div>
        <div className="flex items-center gap-5 text-sm">
          <Link href={`/admin?show=${filter}`} className="text-muted underline underline-offset-4 hover:text-ink">
            Refresh
          </Link>
          <LogoutButton />
        </div>
      </div>

      <dl className="mt-8 grid grid-cols-2 border-l border-t border-line lg:grid-cols-4">
        <Stat label="Money in, all time" value={formatNaira(totals.revenue)} sub={`${totals.paidCount} paid orders`} />
        <Stat label="This month" value={formatNaira(totals.monthRevenue)} sub={`${totals.monthCount} orders`} />
        <Stat
          label="Delivery fees collected"
          value={formatNaira(totals.delivery)}
          sub={`${totals.lagos} in Lagos, ${totals.outside} outside`}
        />
        {tracksDelivery ? (
          <Stat label="Waiting to be sent" value={String(totals.toSend)} sub={`${totals.unfinished} unfinished checkouts`} />
        ) : (
          <Stat label="Unfinished checkouts" value={String(totals.unfinished)} sub="Opened Paystack, did not pay" />
        )}
      </dl>

      <section className="mt-10">
        <h2 className="font-serif text-2xl text-ink">Copies sold</h2>
        {totals.copiesSold.length === 0 ? (
          <p className="mt-2 text-muted">No paid orders yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line border-y border-line">
            {totals.copiesSold.map((b) => (
              <li key={b.title} className="flex items-baseline justify-between gap-4 py-3">
                <span className="text-ink">{b.title}</span>
                <span className="text-right tabular-nums text-muted">
                  <span className="text-ink">{b.qty}</span> {b.qty === 1 ? "copy" : "copies"}, {formatNaira(b.revenue)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-12">
        <nav aria-label="Filter orders" className="flex gap-1 overflow-x-auto border-b border-line">
          {filters.map(([key, label]) => (
            <Link
              key={key}
              href={`/admin?show=${key}`}
              aria-current={filter === key ? "page" : undefined}
              className={`-mb-px whitespace-nowrap border-b-2 px-3 py-3 text-sm ${
                filter === key ? "border-gold text-ink" : "border-transparent text-muted hover:text-ink"
              }`}
            >
              {label} <span className="tabular-nums text-muted">({counts[key]})</span>
            </Link>
          ))}
        </nav>

        {shown.length === 0 ? (
          <p className="py-10 text-muted">Nothing here yet.</p>
        ) : (
          <>
            {/* Phones: one block per order */}
            <ul className="divide-y divide-line md:hidden">
              {shown.map((o) => (
                <li key={o.reference} className="py-5">
                  <OrderCard order={o} />
                </li>
              ))}
            </ul>
            {/* Desktop: a table */}
            <div className="hidden md:block">
              <table className="w-full text-left text-sm">
                <thead className="text-muted">
                  <tr className="border-b border-line">
                    <th className="py-3 pr-4 font-normal">Date</th>
                    <th className="py-3 pr-4 font-normal">Customer</th>
                    <th className="py-3 pr-4 font-normal">Books</th>
                    <th className="py-3 pr-4 font-normal">Deliver to</th>
                    <th className="py-3 pr-4 text-right font-normal">Amount</th>
                    <th className="py-3 font-normal">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line align-top">
                  {shown.map((o) => (
                    <tr key={o.reference}>
                      <td className="py-4 pr-4 text-muted">
                        {formatDate(o.date)}
                        <div className="mt-1 text-xs">{o.reference}</div>
                      </td>
                      <td className="py-4 pr-4">
                        <div className="text-ink">{o.name}</div>
                        <Contact order={o} />
                      </td>
                      <td className="py-4 pr-4 text-ink">
                        {o.items.map((i) => (
                          <div key={i.title}>
                            {i.qty} × {i.title}
                          </div>
                        ))}
                      </td>
                      <td className="max-w-[16rem] py-4 pr-4 text-muted">
                        {o.address}, {o.city}, {o.state}
                        {o.note && <div className="mt-1 italic">“{o.note}”</div>}
                      </td>
                      <td className="py-4 pr-4 text-right tabular-nums text-ink">{formatNaira(o.amount)}</td>
                      <td className="py-4">
                        <StatusLabel order={o} />
                        <div className="mt-2">
                          <FulfilmentControl order={o} />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </>
        )}
      </section>
    </>
  );
}

function Stat({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="border-b border-r border-line p-4 sm:p-5">
      <dt className="text-sm text-muted">{label}</dt>
      <dd className="mt-1 font-serif text-2xl tabular-nums text-ink sm:text-3xl">{value}</dd>
      <dd className="mt-1 text-xs text-muted">{sub}</dd>
    </div>
  );
}

function StatusLabel({ order }: { order: AdminOrder }) {
  const style =
    order.status === "paid" ? "text-gold" : order.status === "failed" ? "text-blood-bright" : "text-muted";
  const text = order.status === "paid" ? "Paid" : order.status === "failed" ? "Failed" : "Unfinished";
  return (
    <span className={`text-sm ${style}`}>
      {text}
      {order.status === "paid" && order.channel ? <span className="text-muted">, {order.channel.replace("_", " ")}</span> : null}
    </span>
  );
}

function Contact({ order }: { order: AdminOrder }) {
  const wa = whatsappLink(order.phone);
  return (
    <div className="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-muted">
      {order.phone && (
        <a href={`tel:${order.phone.replace(/\s/g, "")}`} className="underline underline-offset-4 hover:text-ink">
          {order.phone}
        </a>
      )}
      {wa && (
        <a href={wa} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-ink">
          WhatsApp
        </a>
      )}
      <a href={`mailto:${order.email}`} className="break-all underline underline-offset-4 hover:text-ink">
        {order.email}
      </a>
    </div>
  );
}

function OrderCard({ order: o }: { order: AdminOrder }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-serif text-xl text-ink">{o.name || o.email}</span>
        <span className="tabular-nums text-ink">{formatNaira(o.amount)}</span>
      </div>
      <div className="mt-1 flex items-baseline justify-between gap-3 text-sm">
        <span className="text-muted">{formatDate(o.date)}</span>
        <StatusLabel order={o} />
      </div>
      <div className="mt-3 text-ink">
        {o.items.map((i) => (
          <div key={i.title}>
            {i.qty} × {i.title}
          </div>
        ))}
      </div>
      <p className="mt-2 text-sm text-muted">
        {o.address}, {o.city}, {o.state}
      </p>
      {o.note && <p className="mt-1 text-sm italic text-muted">“{o.note}”</p>}
      <div className="text-sm">
        <Contact order={o} />
      </div>
      <p className="mt-2 text-xs text-muted">{o.reference}</p>
      <div className="mt-3">
        <FulfilmentControl order={o} />
      </div>
    </div>
  );
}

function FulfilmentControl({ order: o }: { order: AdminOrder }) {
  if (o.status !== "paid" || o.fulfilment === null) return null;
  if (o.fulfilment === "delivered") {
    return <p className="text-sm text-gold">Delivered{o.deliveredAt ? ` ${formatDate(o.deliveredAt)}` : ""}</p>;
  }
  const next = o.fulfilment === "new" ? "sent" : "delivered";
  return (
    <div className="space-y-2">
      {o.fulfilment === "sent" && (
        <p className="text-sm text-muted">Sent{o.sentAt ? ` ${formatDate(o.sentAt)}` : ""}</p>
      )}
      <form action={updateFulfilment}>
        <input type="hidden" name="reference" value={o.reference} />
        <input type="hidden" name="fulfilment" value={next} />
        <button type="submit" className="btn-ghost min-h-10 w-full px-4 text-sm md:w-auto">
          {next === "sent" ? "Mark as sent (emails the customer)" : "Mark as delivered"}
        </button>
      </form>
    </div>
  );
}

function LogoutButton() {
  return (
    <form action={logout}>
      <button type="submit" className="text-sm text-muted underline underline-offset-4 hover:text-ink">
        Sign out
      </button>
    </form>
  );
}
