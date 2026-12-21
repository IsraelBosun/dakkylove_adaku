import { randomUUID } from "node:crypto";
import { parseOrder, totalsFor } from "@/lib/order";
import { dbConfigured, insertPendingOrder } from "@/lib/orders-db";
import { PaystackNotConfigured, initializeTransaction } from "@/lib/paystack";

// Starts a Paystack payment for the reader's bag and returns the Paystack
// checkout URL. Paystack sends the reader back to /order when they finish.
export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = parseOrder(body);
  if ("error" in parsed) return Response.json({ error: parsed.error }, { status: 400 });

  const { order } = parsed;
  const totals = totalsFor(order);
  const { customer } = order;
  const reference = `DKL-${Date.now().toString(36).toUpperCase()}-${randomUUID().slice(0, 6).toUpperCase()}`;
  const origin = process.env.SITE_URL ?? new URL(request.url).origin;
  const itemsText = totals.lines.map((l) => `${l.qty} x ${l.book.shortTitle}`).join(", ");

  // Keep our own copy of the order. If Supabase is down, the payment still
  // goes ahead: Paystack's metadata holds the same details.
  if (dbConfigured()) {
    try {
      await insertPendingOrder({
        reference,
        amount: totals.total,
        subtotal: totals.subtotal,
        delivery: totals.delivery,
        items: totals.lines.map((l) => ({ slug: l.book.slug, title: l.book.shortTitle, qty: l.qty, total: l.total })),
        customer,
      });
    } catch (err) {
      console.error("Could not save order to Supabase:", err);
    }
  }

  try {
    const tx = await initializeTransaction({
      email: customer.email,
      amount: totals.total * 100,
      reference,
      callback_url: `${origin}/order`,
      metadata: {
        order: {
          items: totals.lines.map((l) => ({ slug: l.book.slug, title: l.book.shortTitle, qty: l.qty, total: l.total })),
          subtotal: totals.subtotal,
          delivery: totals.delivery,
          total: totals.total,
          customer,
        },
        // Shown on the transaction page in the Paystack dashboard.
        custom_fields: [
          { display_name: "Books", variable_name: "books", value: itemsText },
          { display_name: "Name", variable_name: "name", value: customer.name },
          { display_name: "Phone", variable_name: "phone", value: customer.phone },
          {
            display_name: "Delivery address",
            variable_name: "address",
            value: `${customer.address}, ${customer.city}, ${customer.state}`,
          },
          { display_name: "Note", variable_name: "note", value: customer.note || "None" },
        ],
      },
    });
    return Response.json({ url: tx.authorization_url });
  } catch (err) {
    if (err instanceof PaystackNotConfigured) {
      console.error("Checkout is off: PAYSTACK_SECRET_KEY is not set.");
      return Response.json(
        { error: "Online payment is not switched on yet. Please try again soon." },
        { status: 503 },
      );
    }
    console.error(err);
    return Response.json(
      { error: "We couldn't reach the payment service. Please try again in a moment." },
      { status: 502 },
    );
  }
}
