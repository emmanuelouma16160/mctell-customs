
import Link from "next/link";
import { Suspense } from "react";

import { requireStaff } from "@/lib/auth/require-staff";
import { logout } from "@/app/login/actions";

export const metadata = {
  title: "Admin Dashboard | Mctells Customs",
  robots: {
    index: false,
    follow: false,
  },
};

async function AdminContent() {
  const staff = await requireStaff(["owner"]);

  return (
    <main className="min-h-screen bg-slate-50">

      <header className="border-b border-slate-800 bg-slate-900 px-6 py-5 text-white">

        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4">

          <div>
            <p className="text-sm font-medium text-sky-300">
              Mctells Customs
            </p>

            <h1 className="mt-1 text-xl font-bold">
              Administration
            </h1>
          </div>

          <form action={logout}>
            <button
              type="submit"
              className="rounded-lg border border-slate-600 px-4 py-2 text-sm font-semibold hover:bg-slate-800"
            >
              Sign out
            </button>
          </form>

        </div>

      </header>

      <section className="mx-auto max-w-7xl px-6 py-10">

        <h2 className="text-3xl font-bold text-slate-900">
          Admin Dashboard
        </h2>

        <p className="mt-2 text-slate-600">
          Manage and monitor Mctells Customs.
        </p>

        <div className="mt-8 rounded-xl border border-green-200 bg-green-50 p-5">

          <h3 className="font-bold text-green-800">
            Administrative access verified
          </h3>

          <p className="mt-2 text-sm text-green-700">
            Your identity and staff permissions
            have been successfully verified.
          </p>

        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2">

          <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

            <p className="text-sm text-slate-500">
              Signed in as
            </p>

            <p className="mt-2 break-all font-semibold text-slate-900">
              {staff.email}
            </p>

          </article>

          <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

            <p className="text-sm text-slate-500">
              Administrative role
            </p>

            <p className="mt-2 font-semibold capitalize text-slate-900">
              {staff.role}
            </p>

          </article>

        </div>

        <section className="mt-8 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

          <h3 className="text-lg font-bold text-slate-900">
            Business management
          </h3>

          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Product management, inventory, orders,
            quotations, payments and reporting modules
            will be introduced during the next
            development stages.
          </p>

        </section>

        <Link
          href="/account"
          className="mt-8 inline-block font-semibold text-sky-700 hover:underline"
        >
          Return to my account
        </Link>

      </section>

    </main>
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <main className="p-8">
          <p>Verifying administrative access...</p>
        </main>
      }
    >
      <AdminContent />
    </Suspense>
  );
}
