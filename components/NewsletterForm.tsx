"use client";

import { useState } from "react";

// Placeholder: no email provider is connected yet, so nothing is stored or sent.
// TODO: wire this to the chosen provider (Mailchimp, Kit, etc.).
export function NewsletterForm() {
  const [submitted, setSubmitted] = useState(false);

  if (submitted) {
    return (
      <p className="mt-8 text-lg text-muted" role="status">
        Thank you. The mailing list opens soon. In the meantime, follow Dakkylove on Amazon to
        hear about new releases.
      </p>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setSubmitted(true);
      }}
      className="mt-8 flex flex-col gap-3 sm:flex-row"
    >
      <label htmlFor="email" className="sr-only">
        Email address
      </label>
      <input
        id="email"
        type="email"
        required
        autoComplete="email"
        placeholder="Your email address"
        className="h-12 flex-1 rounded-[2px] border border-line bg-bg px-4 text-base text-ink placeholder:text-muted focus:border-gold focus:outline-none"
      />
      <button type="submit" className="btn-gold">
        Sign up
      </button>
    </form>
  );
}
