import { LoginForm } from "./LoginForm";

export default function AdminLoginPage() {
  return (
    <div className="mx-auto max-w-sm pt-10">
      <h1 className="font-serif text-4xl text-ink">Sign in</h1>
      <p className="mt-2 text-muted">Orders and payments for the Dakkylove shop.</p>
      <LoginForm />
    </div>
  );
}
