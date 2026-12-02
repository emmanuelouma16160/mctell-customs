
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { logout } from "../login/actions";

async function AccountContent() {
  const supabase = await createClient();

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    redirect("/login");
  }

  return (
    <main className="min-h-screen bg-sky-50 px-6 py-12">

      <section className="mx-auto max-w-4xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

        <p className="font-semibold text-sky-700">
          Mctells Customs
        </p>

        <h1 className="mt-3 text-3xl font-bold text-slate-900">
          My Account
        </h1>

        <div className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4">

          <p className="font-semibold text-green-700">
            Authentication successful.
          </p>

          <p className="mt-1 text-sm text-green-700">
            You are securely signed in.
          </p>

        </div>

        <div className="mt-8">

          <p className="text-sm text-slate-500">
            Signed in as
          </p>

          <p className="mt-1 break-all font-semibold text-slate-900">
            {user.email}
          </p>

        </div>

        <form action={logout} className="mt-8">

          <button
            type="submit"
            className="rounded-lg bg-slate-900 px-6 py-3 font-semibold text-white hover:bg-slate-700"
          >
            Sign out
          </button>

        </form>

      </section>
    </main>
  );
}

export default function AccountPage() {
  return (
    <Suspense
      fallback={
        <main className="p-8">
          <p>Loading your account...</p>
        </main>
      }
    >
      <AccountContent />
    </Suspense>
  );
}
