
import Link from "next/link";
import { Suspense } from "react";

import { requireStaff } from "@/lib/auth/require-staff";
import { createClient } from "@/lib/supabase/server";

import { ClassificationForm } from "../catalogue-controls";


export const metadata = {
  title: "Categories and Brands | Mctells Customs Admin",
  robots: {
    index: false,
    follow: false,
  },
};


function ClassificationList({
  title,
  records,
  count,
}) {

  return (

    <section className="rounded-xl border border-slate-200 bg-white p-5">

      <h2 className="text-lg font-bold text-slate-900">
        {title} ({count})
      </h2>

      {records.length === 0 ? (

        <p className="mt-4 text-sm text-slate-500">
          No records available.
        </p>

      ) : (

        <div className="mt-4 divide-y divide-slate-100">

          {records.map(record => (

            <div
              key={record.id}
              className="flex items-start justify-between gap-3 py-4"
            >

              <div className="min-w-0">

                <p className="break-words font-semibold text-slate-900">
                  {record.name}
                </p>

                <p className="mt-1 break-all text-xs text-slate-500">
                  {record.slug}
                </p>

              </div>

              <span className="text-xs font-medium text-slate-600">
                {record.is_active ? "Active" : "Inactive"}
              </span>

            </div>

          ))}

        </div>

      )}

      {count > records.length && (
        <p className="mt-4 text-xs text-slate-500">
          Showing the first {records.length} records.
        </p>
      )}

    </section>

  );
}


async function CatalogueSetupContent() {

  await requireStaff(["owner"]);

  const supabase = await createClient();

  const [categories, brands] = await Promise.all([

    supabase
      .from("categories")
      .select(
        "id,name,slug,is_active",
        { count: "exact" }
      )
      .order("name")
      .limit(100),

    supabase
      .from("brands")
      .select(
        "id,name,slug,is_active",
        { count: "exact" }
      )
      .order("name")
      .limit(100),

  ]);

  if (categories.error || brands.error) {
    throw new Error(
      "Unable to retrieve categories and brands."
    );
  }

  return (

    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6">

      <div className="mx-auto max-w-6xl">

        <Link
          href="/admin/products"
          className="text-sm font-semibold text-sky-700"
        >
          Back to products
        </Link>

        <header className="my-8">

          <h1 className="text-3xl font-bold text-slate-900">
            Categories and brands
          </h1>

          <p className="mt-2 text-slate-600">
            Create and review the classifications used in
            your product catalogue.
          </p>

          <Link
            href="/admin/products/new"
            className="mt-4 inline-block rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white"
          >
            + Add product
          </Link>

        </header>

        <div className="grid items-start gap-6 lg:grid-cols-2">

          <div id="categories" className="space-y-6 scroll-mt-6">

            <ClassificationForm kind="category" />

            <ClassificationList
              title="Existing categories"
              records={categories.data || []}
              count={categories.count || 0}
            />

          </div>

          <div id="brands" className="space-y-6 scroll-mt-6">

            <ClassificationForm kind="brand" />

            <ClassificationList
              title="Existing brands"
              records={brands.data || []}
              count={brands.count || 0}
            />

          </div>

        </div>

      </div>

    </main>

  );
}


export default function CatalogueSetupPage() {

  return (

    <Suspense
      fallback={
        <div className="p-8">
          Loading catalogue setup...
        </div>
      }
    >

      <CatalogueSetupContent />

    </Suspense>

  );
}
