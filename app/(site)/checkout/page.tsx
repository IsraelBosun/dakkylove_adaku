import type { Metadata } from "next";
import { CheckoutForm } from "@/components/checkout/CheckoutForm";

export const metadata: Metadata = {
  title: "Checkout | Dakkylove",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-5 pb-16 pt-8 md:px-10 md:pb-24 md:pt-14">
      <h1 className="font-serif text-4xl leading-tight text-ink md:text-5xl">Checkout</h1>
      <CheckoutForm />
    </main>
  );
}
