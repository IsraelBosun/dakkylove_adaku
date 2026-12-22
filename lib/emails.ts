// The three emails the shop sends, designed to match the website: a dark band
// with the wordmark, cream paper, serif type, book covers beside each item.
// Built with tables and inline styles so they hold up in Gmail, Outlook and
// Apple Mail. Each builder returns { subject, html, text }; preview them at
// /admin/emails.
import { whatsappLink } from "./phone";
import { books } from "./books";
import { sendMail } from "./mailer";
import type { OrderRow } from "./orders-db";
import { formatNaira } from "./shop";

export type BuiltEmail = { subject: string; html: string; text: string };

const C = {
  page: "#ece6dd",
  paper: "#fbf8f3",
  band: "#0e0c0c",
  ink: "#1b1614",
  muted: "#6f665e",
  line: "#e4dbcf",
  gold: "#cfae6e",
  goldInk: "#8a6a2f",
  blood: "#9e1f27",
};
const SERIF = "Georgia, 'Times New Roman', Times, serif";

export function siteUrl() {
  if (process.env.SITE_URL) return process.env.SITE_URL.replace(/\/$/, "");
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  return "https://dakkylove.vercel.app";
}

function esc(value: string) {
  return value.replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]!);
}

function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || "there";
}

function coverFor(slug: string, base: string) {
  const src = books.find((b) => b.slug === slug)?.cover?.src;
  return src ? `${base}${src}` : null;
}

function addressText(o: OrderRow) {
  return `${o.address}, ${o.city}, ${o.state}`;
}

/* ---------- building blocks ---------- */

function shell({ preheader, body, base, footer = "Questions about your order? Just reply to this email." }: { preheader: string; body: string; base: string; footer?: string }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<meta name="supported-color-schemes" content="light">
<title>Dakkylove</title>
<style>
  @media (max-width: 620px) {
    .px { padding-left: 22px !important; padding-right: 22px !important; }
    .h1 { font-size: 30px !important; }
    .stack { display: block !important; width: 100% !important; }
  }
  a { color: ${C.ink}; }
</style>
</head>
<body style="margin:0;padding:0;background:${C.page};-webkit-text-size-adjust:100%;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${esc(preheader)}&#8199;&#65279;&#847;&#8199;&#65279;&#847;&#8199;&#65279;&#847;</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page};">
<tr><td align="center" style="padding:28px 12px;">
  <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:100%;max-width:600px;background:${C.paper};border:1px solid ${C.line};">
    <tr><td align="center" style="background:${C.band};padding:30px 24px 26px;">
      <a href="${base}" style="text-decoration:none;">
        <span style="font-family:${SERIF};font-size:22px;letter-spacing:7px;color:${C.gold};">DAKKYLOVE</span>
      </a>
      <div style="font-family:${SERIF};font-size:12px;font-style:italic;color:#a89f95;padding-top:8px;">Where love meets darkness</div>
    </td></tr>
    ${body}
    <tr><td class="px" style="padding:26px 44px 30px;border-top:1px solid ${C.line};background:#f5f0e8;">
      <p style="margin:0;font-family:${SERIF};font-size:13px;line-height:20px;color:${C.muted};">
        ${footer}<br>
        <a href="${base}" style="color:${C.muted};">${esc(base.replace(/^https?:\/\//, ""))}</a>
      </p>
    </td></tr>
  </table>
  <p style="margin:16px 0 0;font-family:${SERIF};font-size:11px;color:#9a9087;">© ${new Date().getFullYear()} Dakkylove. Payments by Paystack.</p>
</td></tr>
</table>
</body>
</html>`;
}

function heading(eyebrow: string, title: string, intro: string) {
  return `<tr><td class="px" style="padding:40px 44px 8px;">
    <p style="margin:0 0 10px;font-family:${SERIF};font-size:13px;letter-spacing:1px;color:${C.goldInk};">${eyebrow}</p>
    <h1 class="h1" style="margin:0;font-family:${SERIF};font-size:36px;line-height:42px;font-weight:normal;color:${C.ink};">${title}</h1>
    <p style="margin:16px 0 0;font-family:${SERIF};font-size:16px;line-height:26px;color:#3d3530;">${intro}</p>
  </td></tr>`;
}

/** Confirmed, On the way, Delivered: a three-part bar with the steps so far filled in. */
function tracker(step: 1 | 2 | 3) {
  const steps = ["Confirmed", "On the way", "Delivered"];
  const cells = steps
    .map((label, i) => {
      const done = i < step;
      const current = i === step - 1;
      return `<td width="33%" valign="top" style="padding:0 ${i < 2 ? "6px" : "0"} 0 0;">
        <div style="height:3px;line-height:3px;font-size:0;background:${done ? C.ink : C.line};">&nbsp;</div>
        <div style="font-family:${SERIF};font-size:13px;line-height:18px;padding-top:9px;color:${done ? C.ink : "#a39a90"};${current ? "font-weight:bold;" : ""}">${label}</div>
      </td>`;
    })
    .join("");
  return `<tr><td class="px" style="padding:30px 44px 4px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr>${cells}</tr></table>
  </td></tr>`;
}

function itemsBlock(o: OrderRow, base: string, { showPrices = true } = {}) {
  const rows = o.items
    .map((i) => {
      const cover = coverFor(i.slug, base);
      const img = cover
        ? `<img src="${cover}" width="56" alt="" style="display:block;width:56px;height:auto;border:0;box-shadow:0 4px 10px rgba(0,0,0,0.18);">`
        : "";
      return `<tr>
        <td width="72" valign="top" style="padding:16px 0;border-bottom:1px solid ${C.line};">${img}</td>
        <td valign="top" style="padding:16px 12px 16px 0;border-bottom:1px solid ${C.line};">
          <div style="font-family:${SERIF};font-size:17px;line-height:22px;color:${C.ink};">${esc(i.title)}</div>
          <div style="font-family:${SERIF};font-size:13px;line-height:20px;color:${C.muted};padding-top:4px;">Paperback &middot; Qty ${i.qty}</div>
        </td>
        ${showPrices ? `<td valign="top" align="right" style="padding:16px 0;border-bottom:1px solid ${C.line};font-family:${SERIF};font-size:16px;color:${C.ink};white-space:nowrap;">${formatNaira(i.total)}</td>` : ""}
      </tr>`;
    })
    .join("");
  const totals = showPrices
    ? `<tr><td colspan="2" style="padding:14px 0 4px;font-family:${SERIF};font-size:14px;color:${C.muted};">Subtotal</td>
         <td align="right" style="padding:14px 0 4px;font-family:${SERIF};font-size:14px;color:${C.ink};">${formatNaira(o.subtotal)}</td></tr>
       <tr><td colspan="2" style="padding:4px 0 14px;font-family:${SERIF};font-size:14px;color:${C.muted};">Delivery (${o.state === "Lagos" ? "within Lagos" : "outside Lagos"})</td>
         <td align="right" style="padding:4px 0 14px;font-family:${SERIF};font-size:14px;color:${C.ink};">${formatNaira(o.delivery)}</td></tr>
       <tr><td colspan="2" style="padding:14px 0 0;border-top:1px solid ${C.ink};font-family:${SERIF};font-size:16px;color:${C.ink};">Total paid</td>
         <td align="right" style="padding:14px 0 0;border-top:1px solid ${C.ink};font-family:${SERIF};font-size:24px;color:${C.ink};white-space:nowrap;">${formatNaira(o.amount)}</td></tr>`
    : "";
  return `<tr><td class="px" style="padding:28px 44px 8px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="border-top:1px solid ${C.line};">
      ${rows}${totals}
    </table>
  </td></tr>`;
}

function infoBlock(label: string, htmlBody: string) {
  return `<tr><td class="px" style="padding:26px 44px 0;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f3ede4;">
      <tr><td style="padding:16px 20px;">
        <div style="font-family:${SERIF};font-size:13px;color:${C.goldInk};padding-bottom:6px;">${label}</div>
        <div style="font-family:${SERIF};font-size:15px;line-height:23px;color:${C.ink};">${htmlBody}</div>
      </td></tr>
    </table>
  </td></tr>`;
}

function button(href: string, label: string, dark = true) {
  return `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="display:inline-table;margin:0 8px 10px 0;"><tr>
    <td style="background:${dark ? C.ink : C.paper};border:1px solid ${C.ink};">
      <a href="${href}" style="display:inline-block;padding:13px 24px;font-family:${SERIF};font-size:15px;color:${dark ? "#fbf8f3" : C.ink};text-decoration:none;">${label}</a>
    </td></tr></table>`;
}

function paragraph(htmlBody: string, top = 24) {
  return `<tr><td class="px" style="padding:${top}px 44px 0;"><p style="margin:0;font-family:${SERIF};font-size:15px;line-height:25px;color:#3d3530;">${htmlBody}</p></td></tr>`;
}

function referenceLine(o: OrderRow) {
  return `<tr><td class="px" style="padding:22px 44px 34px;"><p style="margin:0;font-family:${SERIF};font-size:12px;color:${C.muted};">Order reference ${esc(o.reference)}</p></td></tr>`;
}

function textItems(o: OrderRow) {
  return o.items.map((i) => `${i.qty} x ${i.title}: ${formatNaira(i.total)}`);
}

/* ---------- the three emails ---------- */

export function buildCustomerConfirmation(o: OrderRow, base = siteUrl()): BuiltEmail {
  const name = firstName(o.customer_name);
  const html = shell({
    base,
    preheader: `Your order is confirmed. ${formatNaira(o.amount)} paid. We will be in touch about delivery.`,
    body: [
      heading("Order confirmed", `Thank you, ${esc(name)}.`, "Your payment went through and your books are being set aside for you. Here is everything in your order."),
      tracker(1),
      itemsBlock(o, base),
      infoBlock("Delivering to", `${esc(o.customer_name)}<br>${esc(addressText(o))}<br><span style="color:${C.muted};">${esc(o.phone)}</span>`),
      paragraph("We will call or message you to arrange delivery. When your books leave us, you will get another email."),
      referenceLine(o),
    ].join(""),
  });
  const text = [
    `Thank you, ${name}.`,
    "",
    "Your order is confirmed and your payment went through.",
    "",
    ...textItems(o),
    `Delivery: ${formatNaira(o.delivery)}`,
    `Total paid: ${formatNaira(o.amount)}`,
    "",
    `Delivering to: ${addressText(o)}`,
    "",
    "We will call or message you to arrange delivery. Reply to this email with any questions.",
    "",
    `Order reference: ${o.reference}`,
    "Dakkylove",
  ].join("\n");
  return { subject: "Your Dakkylove order is confirmed", html, text };
}

export function buildOwnerAlert(o: OrderRow, base = siteUrl()): BuiltEmail {
  const wa = whatsappLink(o.phone);
  const copies = o.items.reduce((s, i) => s + i.qty, 0);
  const html = shell({
    base,
    preheader: `${o.customer_name} paid ${formatNaira(o.amount)} for ${copies} ${copies === 1 ? "book" : "books"}.`,
    body: [
      heading(
        "New order",
        `${formatNaira(o.amount)} from ${esc(firstName(o.customer_name))}`,
        `${copies} ${copies === 1 ? "book" : "books"}, delivering to ${esc(o.state)}. The payment is confirmed by Paystack.`,
      ),
      itemsBlock(o, base),
      infoBlock(
        "Customer",
        `${esc(o.customer_name)}<br>${esc(o.phone)}<br><a href="mailto:${esc(o.email)}" style="color:${C.ink};">${esc(o.email)}</a>`,
      ),
      infoBlock("Deliver to", `${esc(addressText(o))}${o.note ? `<br><span style="font-style:italic;color:${C.muted};">&ldquo;${esc(o.note)}&rdquo;</span>` : ""}`),
      `<tr><td class="px" style="padding:26px 44px 0;">
        ${button(`tel:${o.phone.replace(/\s/g, "")}`, "Call")}
        ${wa ? button(wa, "WhatsApp") : ""}
        ${button(`${base}/admin?show=tosend`, "Open admin", false)}
      </td></tr>`,
      referenceLine(o),
    ].join(""),
  });
  const text = [
    `New order: ${formatNaira(o.amount)}`,
    "",
    ...textItems(o),
    `Delivery: ${formatNaira(o.delivery)}`,
    "",
    `Name: ${o.customer_name}`,
    `Phone: ${o.phone}`,
    `Email: ${o.email}`,
    `Address: ${addressText(o)}`,
    o.note ? `Note: ${o.note}` : "",
    "",
    `Admin: ${base}/admin`,
    `Reference: ${o.reference}`,
  ].join("\n");
  return {
    subject: `New order: ${formatNaira(o.amount)} from ${o.customer_name}`,
    html,
    text,
  };
}

export function buildShippedNotice(o: OrderRow, base = siteUrl()): BuiltEmail {
  const name = firstName(o.customer_name);
  const html = shell({
    base,
    preheader: "Your books have left us and are on their way to you.",
    body: [
      heading("On the way", `Your books are on the way, ${esc(name)}.`, "They have left us and are heading to your door. Keep your phone close so the rider can reach you."),
      tracker(2),
      itemsBlock(o, base, { showPrices: false }),
      infoBlock("Delivering to", `${esc(o.customer_name)}<br>${esc(addressText(o))}`),
      paragraph(`Happy reading. When you have finished, a short review on Amazon helps more readers find these stories.`),
      `<tr><td class="px" style="padding:22px 44px 0;">${button("https://www.amazon.com/stores/author/B0GGHQCQTG", "Dakkylove on Amazon", false)}</td></tr>`,
      referenceLine(o),
    ].join(""),
  });
  const text = [
    `Hi ${name},`,
    "",
    "Your books are on the way.",
    "",
    ...o.items.map((i) => `${i.qty} x ${i.title}`),
    "",
    `Delivering to: ${addressText(o)}`,
    "",
    "Happy reading. Reply to this email with any questions.",
    "",
    `Order reference: ${o.reference}`,
    "Dakkylove",
  ].join("\n");
  return { subject: "Your Dakkylove books are on the way", html, text };
}

/* ---------- senders ---------- */

export async function sendCustomerConfirmation(o: OrderRow) {
  await sendMail({ to: o.email, ...buildCustomerConfirmation(o) });
}

export async function sendOwnerAlert(o: OrderRow) {
  const to = process.env.ORDER_ALERT_EMAIL || process.env.GMAIL_USER;
  if (!to) return;
  await sendMail({ to, replyTo: o.email, ...buildOwnerAlert(o) });
}

export async function sendShippedNotice(o: OrderRow) {
  await sendMail({ to: o.email, ...buildShippedNotice(o) });
}

/** A made-up order for previews and test sends. */
export function sampleOrder(): OrderRow {
  return {
    reference: "DKL-SAMPLE-000000",
    created_at: new Date().toISOString(),
    status: "paid",
    paid_at: new Date().toISOString(),
    channel: "card",
    amount: 54000,
    subtotal: 50000,
    delivery: 4000,
    items: [
      { slug: "black-widow-the-widows-curse", title: "The Widow's Curse", qty: 1, total: 30000 },
      { slug: "the-queen-and-the-lycan", title: "The Queen and the Lycan", qty: 1, total: 20000 },
    ],
    customer_name: "Ngozi Adeyemi",
    email: "reader@example.com",
    phone: "0803 555 0123",
    address: "14 Admiralty Way",
    city: "Lekki Phase 1",
    state: "Lagos",
    note: "Please call before you come.",
    fulfilment: "new",
    sent_at: null,
    delivered_at: null,
  };
}
