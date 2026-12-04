
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";

import { requireStaff } from "@/lib/auth/require-staff";
import UploadForm from "./upload-form";

export const metadata = {
  title: "Media Test | Mctells Customs",
  robots: {
    index: false,
    follow: false,
  },
};

async function MediaTestContent() {
  if (process.env.NODE_ENV !== "development") {
    notFound();
  }

  await requireStaff(["owner"]);

  return (
    <main className="min-h-screen bg-slate-50 px-6 py-10">

      <section className="mx-auto max-w-3xl rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">

        <Link
          href="/admin"
          className="text-sm font-semibold text-sky-700 hover:underline"
        >
          Return to Admin Dashboard
        </Link>

        <p className="mt-8 text-sm font-semibold text-sky-700">
          Mctells Customs
        </p>

        <h1 className="mt-2 text-3xl font-bold text-slate-900">
          Cloudinary Media Test
        </h1>

        <p className="mb-8 mt-3 text-sm leading-relaxed text-slate-600">
          Upload a test photograph to verify our
          secure media management connection.
        </p>

        <UploadForm />

      </section>

    </main>
  );
}

export default function MediaTestPage() {
  return (
    <Suspense fallback={<p className="p-8">Loading...</p>}>
      <MediaTestContent />
    </Suspense>
  );
}
