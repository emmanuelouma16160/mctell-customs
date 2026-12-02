
"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { register } from "./actions";

const initialState = {
  error: "",
  success: false,
  message: "",
};

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-slate-900 outline-none focus:ring-2 focus:ring-sky-500";

export default function RegisterPage() {
  const [state, formAction, pending] = useActionState(
    register,
    initialState
  );

  const [showPassword, setShowPassword] = useState(false);

  return (
    <main className="flex min-h-screen items-center justify-center bg-linear-to-br from-sky-100 to-white px-4 py-12">

      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

        <p className="text-sm font-semibold text-sky-700">
          Mctells Customs
        </p>

        <h1 className="mt-3 text-3xl font-bold text-slate-900">
          Create an account
        </h1>

        <p className="mt-2 text-sm text-slate-600">
          Register to manage your orders and account.
        </p>

        {state.success ? (
          <div
            role="status"
            className="mt-8 rounded-lg border border-green-200 bg-green-50 p-4"
          >
            <h2 className="font-semibold text-green-800">
              Check your email
            </h2>

            <p className="mt-2 text-sm text-green-700">
              {state.message}
            </p>
          </div>
        ) : (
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
                className={inputClass}
              />
            </div>

            <div>
              <div className="mb-2 flex items-center justify-between">
                <label
                  htmlFor="password"
                  className="text-sm font-medium text-slate-800"
                >
                  Password
                </label>

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-sm font-semibold text-sky-700"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>

              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                minLength={12}
                required
                placeholder="Create a strong password"
                className={inputClass}
              />

              <p className="mt-2 text-xs text-slate-500">
                Use at least 12 characters.
              </p>
            </div>

            <div>
              <label
                htmlFor="confirmPassword"
                className="mb-2 block text-sm font-medium text-slate-800"
              >
                Confirm password
              </label>

              <input
                id="confirmPassword"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                required
                placeholder="Repeat your password"
                className={inputClass}
              />
            </div>

            {state.error && (
              <p
                role="alert"
                className="rounded-lg bg-red-50 p-3 text-sm text-red-700"
              >
                {state.error}
              </p>
            )}

            <button
              type="submit"
              disabled={pending}
              className="w-full rounded-lg bg-slate-900 px-4 py-3 font-semibold text-white hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {pending ? "Creating account..." : "Create account"}
            </button>

          </form>
        )}

        <p className="mt-8 text-center text-sm text-slate-600">
          Already have an account?{" "}

          <Link
            href="/login"
            className="font-semibold text-sky-700 hover:underline"
          >
            Sign in
          </Link>
        </p>

      </section>
    </main>
  );
}
