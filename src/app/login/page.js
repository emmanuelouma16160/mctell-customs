"use client";

import Link from "next/link";

import {
  useActionState,
  useState,
} from "react";

import {
  login,
} from "./actions";

const initialState = {
  error: "",
};

const INPUT_CLASS = [
  "w-full rounded-xl",
  "border border-slate-300",
  "bg-white px-4 py-3",
  "text-base text-[#18212B]",
  "outline-none transition-colors",
  "focus:border-[#143E65]",
  "focus:ring-2 focus:ring-[#143E65]/20",
].join(" ");

export default function LoginPage() {
  const [
    state,
    formAction,
    pending,
  ] = useActionState(
    login,
    initialState
  );

  const [
    showPassword,
    setShowPassword,
  ] = useState(false);

  return (
    <main className="min-h-screen bg-[#F8F6F2] px-4 py-8 sm:px-6 sm:py-12">

      <div className="mx-auto max-w-6xl">

        {/* Return to storefront */}

        <Link
          href="/"
          className="mb-8 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-[#143E65] hover:text-[#B94700]"
        >
          <span aria-hidden="true">
            ←
          </span>

          Back to McTell Customs
        </Link>

        <div className="grid overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm lg:grid-cols-2">

          {/* Brand introduction */}

          <section className="flex flex-col justify-center bg-[#10243A] px-6 py-10 text-white sm:p-12 lg:p-14">

            <Link
              href="/"
              className="text-xl font-bold text-[#FFB477]"
            >
              McTell Customs
            </Link>

            <h1 className="mt-8 text-4xl font-bold leading-tight sm:text-5xl">
              Welcome back.
            </h1>

            <p className="mt-5 max-w-md text-sm leading-7 text-slate-300 sm:text-base">
              Sign in to your account and
              discover our lighting, solar
              products, accessories and
              electronics collections.
            </p>

            <Link
              href="/shop"
              className="mt-8 inline-flex min-h-11 items-center self-start rounded-xl border border-white/30 px-5 py-3 text-sm font-semibold text-white hover:bg-white/10"
            >
              Explore our products
            </Link>

          </section>


          {/* Customer and owner login */}

          <section className="p-6 sm:p-10 lg:p-12">

            <div className="mx-auto max-w-md">

              <h2 className="text-3xl font-bold text-[#10243A]">
                Sign in
              </h2>

              <p className="mt-3 text-sm leading-relaxed text-slate-600">
                Enter your email address
                and password to continue.
              </p>

              <form
                action={formAction}
                className="mt-8 space-y-5"
              >

                <fieldset
                  disabled={pending}
                  className="min-w-0 space-y-5"
                >

                  <legend className="sr-only">
                    Account credentials
                  </legend>

                  <div>

                    <label
                      htmlFor="email"
                      className="mb-2 block text-sm font-semibold text-[#10243A]"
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
                      placeholder="Enter your email address"
                      className={INPUT_CLASS}
                    />

                  </div>


                  <div>

                    <label
                      htmlFor="password"
                      className="mb-2 block text-sm font-semibold text-[#10243A]"
                    >
                      Password
                    </label>

                    <div className="relative">

                      <input
                        id="password"
                        name="password"
                        type={
                          showPassword
                            ? "text"
                            : "password"
                        }
                        autoComplete="current-password"
                        required
                        maxLength={256}
                        placeholder="Enter your password"
                        className={[
                          INPUT_CLASS,
                          "pr-20",
                        ].join(" ")}
                      />

                      <button
                        type="button"
                        aria-label={
                          showPassword
                            ? "Hide password"
                            : "Show password"
                        }
                        aria-pressed={showPassword}
                        onClick={() =>
                          setShowPassword(
                            (current) => !current
                          )
                        }
                        className="absolute inset-y-0 right-3 min-w-11 text-sm font-semibold text-[#143E65] hover:text-[#B94700]"
                      >
                        {showPassword
                          ? "Hide"
                          : "Show"}
                      </button>

                    </div>

                  </div>

                </fieldset>


                {state.error && (
                  <p
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"
                  >
                    {state.error}
                  </p>
                )}


                <button
                  type="submit"
                  disabled={pending}
                  className={[
                    "min-h-12 w-full rounded-xl",
                    "bg-[#FF6B00] px-5 py-3",
                    "text-base font-bold text-[#10243A]",
                    "transition-colors",
                    "hover:bg-[#FF914D]",
                    "focus-visible:outline",
                    "focus-visible:outline-2",
                    "focus-visible:outline-offset-4",
                    "focus-visible:outline-[#10243A]",
                    "disabled:cursor-not-allowed",
                    "disabled:opacity-60",
                  ].join(" ")}
                >
                  {pending
                    ? "Signing in..."
                    : "Sign in"}
                </button>

              </form>


              {/* New customer registration */}

              <p className="mt-7 text-center text-sm text-slate-600">
                New to McTell Customs?{" "}

                <Link
                  href="/register"
                  className="font-bold text-[#B94700] hover:underline"
                >
                  Create an account
                </Link>
              </p>


              {/* Guest access */}

              <div className="mt-7 border-t border-slate-200 pt-6">

                <p className="text-center text-sm text-slate-600">
                  You can browse our products
                  without an account.
                </p>

                <Link
                  href="/shop"
                  className="mt-4 flex min-h-12 w-full items-center justify-center rounded-xl border border-slate-300 px-4 py-3 text-center text-sm font-bold text-[#10243A] transition-colors hover:bg-slate-50"
                >
                  Continue shopping as a guest
                </Link>

              </div>


              <p className="mt-7 text-center text-xs text-slate-500">
                Need assistance?{" "}

                <Link
                  href="/contact"
                  className="font-semibold text-[#143E65] underline"
                >
                  Contact our team
                </Link>
              </p>

            </div>

          </section>

        </div>

      </div>

    </main>
  );
}