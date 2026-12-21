import { createHmac, timingSafeEqual } from "node:crypto";
import { confirmPayment } from "@/lib/confirm-payment";
import { dbConfigured, markFailed } from "@/lib/orders-db";
import { REFERENCE_PATTERN, verifyTransaction } from "@/lib/paystack";

// Paystack calls this when a payment succeeds, even if the reader closed the
// tab before coming back to the site. Set the URL in the Paystack dashboard:
// Settings, API Keys and Webhooks, Webhook URL: https://<site>/api/paystack/webhook
export async function POST(request: Request) {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) return new Response("Not configured", { status: 503 });

  const body = await request.text();
  const signature = request.headers.get("x-paystack-signature") ?? "";
  const expected = createHmac("sha512", secret).update(body).digest("hex");
  if (signature.length !== expected.length || !timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
    return new Response("Bad signature", { status: 401 });
  }

  const event = JSON.parse(body) as { event?: string; data?: { reference?: string } };
  const reference = event.data?.reference ?? "";
  if (!REFERENCE_PATTERN.test(reference)) return new Response("ok");

  try {
    if (event.event === "charge.success") {
      // Ask Paystack directly rather than trusting the event body alone.
      await confirmPayment(await verifyTransaction(reference));
    } else if (event.event === "charge.failed" && dbConfigured()) {
      await markFailed(reference);
    }
  } catch (err) {
    console.error("Webhook handling failed:", err);
    // A non-2xx makes Paystack retry later.
    return new Response("Retry", { status: 500 });
  }
  return new Response("ok");
}
