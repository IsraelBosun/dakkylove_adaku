// Sends email from the shop's Gmail account through Gmail SMTP.
// Needs GMAIL_USER and GMAIL_APP_PASSWORD (a Google App Password, not the
// normal Gmail password). Server-only.
import nodemailer, { type Transporter } from "nodemailer";

export function mailConfigured() {
  return !!(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);
}

let transport: Transporter | null = null;

function getTransport() {
  transport ??= nodemailer.createTransport({
    service: "gmail",
    auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD },
  });
  return transport;
}

export async function sendMail(msg: { to: string; subject: string; text: string; html: string; replyTo?: string }) {
  if (!mailConfigured()) {
    console.warn(`Email not sent (Gmail not configured): ${msg.subject}`);
    return;
  }
  await getTransport().sendMail({
    from: `Dakkylove <${process.env.GMAIL_USER}>`,
    ...msg,
  });
}
