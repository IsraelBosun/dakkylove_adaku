// The three emails the shop sends. Plain and readable, like a letter.
import { sendMail } from "./mailer";
import type { OrderRow } from "./orders-db";
import { formatNaira } from "./shop";

function esc(value: string) {
  return value.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);
}

function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || "there";
}

function itemLines(o: OrderRow) {
  return o.items.map((i) => `${i.qty} x ${i.title}: ${formatNaira(i.total)}`);
}

function addressLine(o: OrderRow) {
  return `${o.address}, ${o.city}, ${o.state}`;
}

function layout(body: string) {
  return `<!doctype html><html><body style="margin:0;padding:24px;background:#f6f3ee;font-family:Georgia,'Times New Roman',serif;color:#1b1614;">
<div style="max-width:520px;margin:0 auto;background:#ffffff;padding:28px;border:1px solid #e4ddd2;">
<p style="margin:0 0 20px;font-size:20px;letter-spacing:2px;">DAKKYLOVE</p>
${body}
</div></body></html>`;
}

function orderTable(o: OrderRow) {
  const rows = o.items
    .map(
      (i) =>
        `<tr><td style="padding:6px 0;">${i.qty} × ${esc(i.title)}</td><td style="padding:6px 0;text-align:right;">${formatNaira(i.total)}</td></tr>`,
    )
    .join("");
  return `<table style="width:100%;border-collapse:collapse;font-size:15px;margin:16px 0;border-top:1px solid #e4ddd2;border-bottom:1px solid #e4ddd2;">
${rows}
<tr><td style="padding:6px 0;color:#6b625b;">Delivery</td><td style="padding:6px 0;text-align:right;">${formatNaira(o.delivery)}</td></tr>
<tr><td style="padding:8px 0;font-weight:bold;">Total paid</td><td style="padding:8px 0;text-align:right;font-weight:bold;">${formatNaira(o.amount)}</td></tr>
</table>`;
}

export async function sendCustomerConfirmation(o: OrderRow) {
  const text = [
    `Hi ${firstName(o.customer_name)},`,
    "",
    "Thank you for your order. Your payment went through.",
    "",
    ...itemLines(o),
    `Delivery: ${formatNaira(o.delivery)}`,
    `Total paid: ${formatNaira(o.amount)}`,
    "",
    `Delivering to: ${addressLine(o)}`,
    "",
    "We will be in touch to arrange delivery. If anything is wrong, just reply to this email.",
    "",
    `Order reference: ${o.reference}`,
    "",
    "Dakkylove",
  ].join("\n");
  const html = layout(`
<p style="font-size:16px;">Hi ${esc(firstName(o.customer_name))},</p>
<p style="font-size:16px;">Thank you for your order. Your payment went through.</p>
${orderTable(o)}
<p style="font-size:15px;"><strong>Delivering to</strong><br>${esc(addressLine(o))}</p>
<p style="font-size:15px;">We will be in touch to arrange delivery. If anything is wrong, just reply to this email.</p>
<p style="font-size:13px;color:#6b625b;">Order reference: ${esc(o.reference)}</p>
<p style="font-size:16px;">Dakkylove</p>`);
  await sendMail({ to: o.email, subject: "Your Dakkylove order is confirmed", text, html });
}

export async function sendOwnerAlert(o: OrderRow) {
  const to = process.env.ORDER_ALERT_EMAIL || process.env.GMAIL_USER;
  if (!to) return;
  const text = [
    `New paid order: ${formatNaira(o.amount)}`,
    "",
    ...itemLines(o),
    `Delivery: ${formatNaira(o.delivery)}`,
    "",
    `Name: ${o.customer_name}`,
    `Phone: ${o.phone}`,
    `Email: ${o.email}`,
    `Address: ${addressLine(o)}`,
    o.note ? `Note: ${o.note}` : "",
    "",
    `Reference: ${o.reference}`,
    "See all orders at /admin on the website.",
  ].join("\n");
  const html = layout(`
<p style="font-size:18px;margin-top:0;">New paid order: <strong>${formatNaira(o.amount)}</strong></p>
${orderTable(o)}
<p style="font-size:15px;line-height:1.6;">
<strong>${esc(o.customer_name)}</strong><br>
Phone: ${esc(o.phone)}<br>
Email: ${esc(o.email)}<br>
Address: ${esc(addressLine(o))}
${o.note ? `<br>Note: ${esc(o.note)}` : ""}
</p>
<p style="font-size:13px;color:#6b625b;">Reference: ${esc(o.reference)}. See all orders at /admin on the website.</p>`);
  await sendMail({
    to,
    subject: `New order: ${o.items.map((i) => `${i.qty} x ${i.title}`).join(", ")}`,
    text,
    html,
    replyTo: o.email,
  });
}

export async function sendShippedNotice(o: OrderRow) {
  const text = [
    `Hi ${firstName(o.customer_name)},`,
    "",
    "Good news: your books are on the way.",
    "",
    ...o.items.map((i) => `${i.qty} x ${i.title}`),
    "",
    `Delivering to: ${addressLine(o)}`,
    "",
    "Happy reading. Reply to this email if you have any questions.",
    "",
    `Order reference: ${o.reference}`,
    "",
    "Dakkylove",
  ].join("\n");
  const html = layout(`
<p style="font-size:16px;">Hi ${esc(firstName(o.customer_name))},</p>
<p style="font-size:16px;">Good news: your books are on the way.</p>
<p style="font-size:15px;">${o.items.map((i) => `${i.qty} × ${esc(i.title)}`).join("<br>")}</p>
<p style="font-size:15px;"><strong>Delivering to</strong><br>${esc(addressLine(o))}</p>
<p style="font-size:15px;">Happy reading. Reply to this email if you have any questions.</p>
<p style="font-size:13px;color:#6b625b;">Order reference: ${esc(o.reference)}</p>
<p style="font-size:16px;">Dakkylove</p>`);
  await sendMail({ to: o.email, subject: "Your Dakkylove books are on the way", text, html });
}
