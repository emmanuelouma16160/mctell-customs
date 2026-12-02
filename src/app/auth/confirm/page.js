
import Link from "next/link";
import { Suspense } from "react";
import { confirmEmail } from "../../register/actions";

export const metadata = {
  title: "Verify your email | Mctells Customs",
  robots: {
    index: false,
    follow: false,
  },
  referrer: "no-referrer",
};

async function ConfirmationContent({ searchParams }) {
  const params = await searchParams;

  const tokenHash = params.token_hash;

  const validRequest =
    params.invalid !== "1" &&
    params.type === "email" &&
    typeof tokenHash === "string" &&
    tokenHash.length > 0 &&
    tokenHash.length <= 512;

  return (
    <main className="flex min-h-screen items-center justify-center bg-sky-50 px-4 py-12">

      <section className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

        <p className="text-sm font-semibold text-sky-700">
          Mctells Customs
        </p>

        <h1 className="mt-3 text-3xl font-bold text-slate-900">
          Verify your email
        </h1>

        {validRequest ? (
          <>
            <p className="mt-4 text-sm text-slate-600">
              Confirm your email address to activate your account.
            </p>

            <form action={confirmEmail} className="mt-8">

              <input
                type="hidden"
                name="token_hash"
                value={tokenHash}
              />

              <button
                type="submit"
                className="w-full rounded-lg bg-slate-900 px-4 py-3 font-semibold text-white hover:bg-slate-700"
              >
                Confirm email address
              </button>

            </form>
          </>
        ) : (
          <>
            <p
              role="alert"
              className="mt-6 rounded-lg bg-red-50 p-4 text-sm text-red-700"
            >
              This confirmation link is invalid, expired,
              or has already been used.
            </p>

            <Link
              href="/login"
              className="mt-6 inline-block font-semibold text-sky-700"
            >
              Return to login
            </Link>
          </>
        )}

      </section>
    </main>
  );
}

export default function ConfirmPage({ searchParams }) {
  return (
    <Suspense fallback={<p className="p-8">Loading...</p>}>
      <ConfirmationContent searchParams={searchParams} />
    </Suspense>
  );
}
