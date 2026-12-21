"use client";

import { useActionState } from "react";
import { login, type LoginState } from "../actions";

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, {});
  return (
    <form action={action} className="mt-8 space-y-4">
      <div>
        <label htmlFor="password" className="mb-2 block text-sm text-ink">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className="h-12 w-full rounded-[2px] border border-line bg-bg px-4 text-base text-ink focus:border-gold focus:outline-none"
        />
      </div>
      {state.error && (
        <p role="alert" className="text-sm text-blood-bright">
          {state.error}
        </p>
      )}
      <button type="submit" disabled={pending} className="btn-gold w-full">
        {pending ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}
