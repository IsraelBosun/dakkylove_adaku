import { isAdmin } from "@/lib/admin-auth";
import { buildCustomerConfirmation, buildOwnerAlert, buildShippedNotice, sampleOrder, siteUrl } from "@/lib/emails";
import { mailConfigured, sendMail } from "@/lib/mailer";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Sends the three emails, marked TEST, with the made-up order, to up to three
// addresses. Images point at the live site so they show in real inboxes.
export async function POST(request: Request) {
  if (!(await isAdmin())) return new Response("Sign in first", { status: 401 });
  if (!mailConfigured()) return Response.json({ error: "Gmail is not set up (GMAIL_APP_PASSWORD)." }, { status: 503 });

  const form = await request.formData();
  const to = String(form.get("to") ?? "")
    .split(/[\s,;]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (to.length === 0 || to.length > 3 || !to.every((e) => EMAIL.test(e))) {
    return Response.json({ error: "Enter one to three email addresses." }, { status: 400 });
  }

  const order = sampleOrder();
  const base = siteUrl();
  const built = [
    buildCustomerConfirmation(order, base),
    buildOwnerAlert(order, base),
    buildShippedNotice({ ...order, fulfilment: "sent" }, base),
  ];
  const results = await Promise.allSettled(
    to.flatMap((address) => built.map((e) => sendMail({ to: address, subject: `TEST: ${e.subject}`, html: e.html, text: e.text }))),
  );
  const failed = results.filter((r) => r.status === "rejected");
  for (const f of failed) console.error("Test email failed:", (f as PromiseRejectedResult).reason);
  return Response.json({ sent: results.length - failed.length, failed: failed.length });
}

// Admin-only preview of the shop's emails with a made-up order. Nothing is sent.
//   /admin/emails              all three, side by side
//   /admin/emails?type=confirm one email on its own (also: alert, shipped)
export async function GET(request: Request) {
  if (!(await isAdmin())) return Response.redirect(new URL("/admin/login", request.url), 303);

  const url = new URL(request.url);
  // Images load from wherever the preview is opened (localhost or the live site).
  const base = url.origin;
  const order = sampleOrder();
  const emails = {
    confirm: buildCustomerConfirmation(order, base),
    alert: buildOwnerAlert(order, base),
    shipped: buildShippedNotice({ ...order, fulfilment: "sent" }, base),
  };

  const type = url.searchParams.get("type") as keyof typeof emails | null;
  if (type && emails[type]) {
    return new Response(emails[type].html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }

  const frames = (Object.keys(emails) as (keyof typeof emails)[])
    .map(
      (key) => `<section>
        <p><strong>${emails[key].subject}</strong><br><a href="?type=${key}" target="_blank">Open on its own</a></p>
        <iframe src="?type=${key}" title="${key}"></iframe>
      </section>`,
    )
    .join("");

  return new Response(
    `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title>Email previews | Dakkylove</title>
<style>
  body { margin: 0; padding: 24px; background: #1a1717; color: #f1ebe3; font-family: Georgia, serif; }
  h1 { font-weight: normal; margin: 0 0 4px; }
  .note { color: #b3aaa1; margin: 0 0 24px; }
  .grid { display: grid; gap: 24px; grid-template-columns: repeat(auto-fit, minmax(380px, 1fr)); }
  section p { margin: 0 0 8px; font-size: 14px; }
  a { color: #cfae6e; }
  iframe { width: 100%; height: 1150px; border: 0; background: #ece6dd; }
</style></head><body>
<h1>Email previews</h1>
<p class="note">A made-up order. Nothing is sent unless you use the form below. <a href="/admin">Back to orders</a></p>
<form id="send" style="margin:0 0 28px;display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
  <label for="to" style="font-size:14px;">Send all three, marked TEST, to:</label>
  <input id="to" name="to" placeholder="one or more emails, comma separated" style="flex:1;min-width:260px;height:40px;padding:0 12px;border:1px solid #3a3333;background:#0e0c0c;color:#f1ebe3;font:inherit;">
  <button style="height:40px;padding:0 18px;border:0;background:#cfae6e;color:#17110e;font:inherit;cursor:pointer;">Send test emails</button>
  <span id="status" style="font-size:14px;color:#b3aaa1;"></span>
</form>
<script>
  document.getElementById("send").addEventListener("submit", async (e) => {
    e.preventDefault();
    const status = document.getElementById("status");
    status.textContent = "Sending…";
    const res = await fetch("/admin/emails", { method: "POST", body: new FormData(e.target) });
    const data = await res.json().catch(() => ({}));
    status.textContent = res.ok ? "Sent " + data.sent + " emails" + (data.failed ? ", " + data.failed + " failed" : "") + "." : (data.error || "Could not send.");
  });
</script>
<div class="grid">${frames}</div>
</body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8" } },
  );
}
