
import Link from "next/link";
import { Suspense } from "react";
import { requireStaff } from "@/lib/auth/require-staff";
import { createClient } from "@/lib/supabase/server";
import { ClassificationForm } from "../catalogue-controls";
import ClassificationEditor from "../classification-editor";

export const metadata = {
  title: "Categories and Brands | Mctells Customs Admin",
  robots: { index: false, follow: false },
};

const PAGE_SIZE = 25;

function validPage(value) {
  const page = Number(value || 1);

  return Number.isSafeInteger(page)
    && page >= 1
    && page <= 10000
    ? page
    : 1;
}

function ClassificationList({
  title,
  records,
  count,
  kind,
  page,
  categoryPage,
  brandPage,
}) {
  const totalPages = Math.max(1, Math.ceil(count / PAGE_SIZE));

  function pageLink(nextPage) {
    const cp = kind === "category" ? nextPage : categoryPage;
    const bp = kind === "brand" ? nextPage : brandPage;

    return `/admin/products/setup?categoryPage=${cp}&brandPage=${bp}#${kind === "category" ? "categories" : "brands"}`;
  }

  return (
    <section className="space-y-4">
      <h2 className="text-xl font-bold text-slate-900">
        {title} ({count})
      </h2>

      {records.length === 0 && (
        <p className="rounded-xl bg-white p-5 text-sm text-slate-500">
          No records on this page.
        </p>
      )}

      {records.map(record => (
        <ClassificationEditor
          key={record.id}
          record={record}
          kind={kind}
        />
      ))}

      <nav
        aria-label={`${title} pagination`}
        className="flex flex-wrap items-center justify-between gap-3 text-sm"
      >
        {page > 1 && (
          <Link className="font-semibold text-sky-700" href={pageLink(page - 1)}>
            Previous
          </Link>
        )}

        <span className="text-slate-600">
          Page {page} of {totalPages}
        </span>

        {page < totalPages && (
          <Link className="font-semibold text-sky-700" href={pageLink(page + 1)}>
            Next
          </Link>
        )}
      </nav>
    </section>
  );
}

async function CatalogueSetupContent({ searchParams }) {
  await requireStaff(["owner"]);

  const query = await searchParams;

  const categoryPage = validPage(query?.categoryPage);
  const brandPage = validPage(query?.brandPage);

  const supabase = await createClient();

  function listQuery(table, page) {
    const start = (page - 1) * PAGE_SIZE;

    return supabase
      .from(table)
      .select(
        "id,name,slug,description,is_active,updated_at",
        { count: "exact" }
      )
      .order("name")
      .order("id")
      .range(start, start + PAGE_SIZE - 1);
  }

  const [categories, brands] = await Promise.all([
    listQuery("categories", categoryPage),
    listQuery("brands", brandPage),
  ]);

  if (categories.error || brands.error) {
    throw new Error("Unable to retrieve categories or brands.");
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
            Create and edit your product classifications.
          </p>

          <Link
            href="/admin/products/new"
            className="mt-4 inline-block rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white"
          >
            + Add product
          </Link>
        </header>

        <div className="grid items-start gap-6 lg:grid-cols-2">
          <div id="categories" className="scroll-mt-6 space-y-6">
            <ClassificationForm kind="category" />

            <ClassificationList
              title="Existing categories"
              records={categories.data || []}
              count={categories.count || 0}
              kind="category"
              page={categoryPage}
              categoryPage={categoryPage}
              brandPage={brandPage}
            />
          </div>

          <div id="brands" className="scroll-mt-6 space-y-6">
            <ClassificationForm kind="brand" />

            <ClassificationList
              title="Existing brands"
              records={brands.data || []}
              count={brands.count || 0}
              kind="brand"
              page={brandPage}
              categoryPage={categoryPage}
              brandPage={brandPage}
            />
          </div>
        </div>
      </div>
    </main>
  );
}

export default function CatalogueSetupPage({ searchParams }) {
  return (
    <Suspense fallback={<div className="p-8">Loading classifications...</div>}>
      <CatalogueSetupContent searchParams={searchParams} />
    </Suspense>
  );
}
