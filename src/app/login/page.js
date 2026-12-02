
"use client";

import { useActionState, useState } from "react";
import { login } from "./actions";

const initialState = {
  error: "",
};

export default function LoginPage() {
  const [state, formAction, pending] = useActionState(
    login,
    initialState
  );

  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="flex min-h-screen items-center justify-center bg-gradient-to-br from-sky-100 to-white px-4 py-12">

      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

        <p className="text-sm font-semibold text-sky-700">
          Mctells Customs
        </p>

        <h1 className="mt-3 text-3xl font-bold text-slate-900">
          Welcome back
        </h1>

        <p className="mt-2 text-sm text-slate-600">
          Sign in to access your Mctells Customs account.
        </p>

        <form action={formAction} className="mt-8 space-y-5">

          <div>
            <label
              htmlFor="email"
              className="mb-2 block text-sm font-medium text-slate-800"
            >
              Email address
            </label>

            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
              placeholder="Enter your email"
              className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-slate-800"
            >
              Password
            </label>

            <div className="relative">

              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                maxLength={256}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-slate-300 bg-white py-3 pl-4 pr-20 text-slate-900 outline-none focus:ring-2 focus:ring-sky-500"
              />

              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-4 text-sm font-medium text-sky-700"
              >
                {showPassword ? "Hide" : "Show"}
              </button>

            </div>
          </div>

          {state.error && (
            <p
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={pending}
            className="w-full rounded-lg bg-slate-900 px-4 py-3 font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "Signing in..." : "Sign in"}
          </button>

        </form>

        <p className="mt-8 text-center text-xs text-slate-500">
          Secure account access
        </p>

      </section>
    </main>
  );
}
