
import Link from "next/link";
import { Suspense } from "react";

import { requireStaff } from "@/lib/auth/require-staff";
import { createClient } from "@/lib/supabase/server";

import ProductForm from "./product-form";

import { ClassificationForm } from "../catalogue-controls";


export const metadata = {
  title: "Add Product | Mctells Customs Admin",
  robots: {
    index: false,
    follow: false,
  },
};


async function NewProductContent() {

  await requireStaff(["owner"]);

  const supabase = await createClient();

  const [categoryResult, brandResult] =
    await Promise.all([

      supabase
        .from("categories")
        .select("id, name")
        .eq("is_active", true)
        .order("name"),

      supabase
        .from("brands")
        .select("id, name")
        .eq("is_active", true)
        .order("name"),

    ]);

  if (categoryResult.error || brandResult.error) {

    console.error("Product form loading failed:", {
      categories: categoryResult.error?.code,
      brands: brandResult.error?.code,
    });

    throw new Error(
      "Unable to retrieve product categories or brands."
    );
  }

  return (

    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">

      <div className="mx-auto max-w-5xl">

        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-2 text-sm"
        >

          <Link
            href="/admin"
            className="text-slate-500 hover:text-sky-700"
          >
            Dashboard
          </Link>

          <span>/</span>

          <Link
            href="/admin/products"
            className="text-slate-500 hover:text-sky-700"
          >
            Products
          </Link>

          <span>/</span>

          <span className="font-semibold text-slate-800">
            Add product
          </span>

        </nav>

        <header className="my-8">

          <h1 className="text-3xl font-bold text-slate-900">
            Add new product
          </h1>

          <p className="mt-2 text-slate-600">
            Create a product in the Mctells Customs catalogue.
          </p>

        </header>

        {/* Quick category and brand creation */}

        <details className="mb-6 rounded-xl border border-sky-200 bg-sky-50 p-5">

          <summary className="cursor-pointer font-semibold text-sky-900">
            + Create a missing category or brand
          </summary>

          <p className="my-4 text-sm text-sky-800">
            Add a category or brand here before selecting
            it in the product form below.
          </p>

          <div className="grid items-start gap-4 md:grid-cols-2">

            <ClassificationForm kind="category" />

            <ClassificationForm kind="brand" />

          </div>

          <Link
            href="/admin/products/setup"
            className="mt-5 inline-block text-sm font-semibold text-sky-700"
          >
            View all categories and brands
          </Link>

        </details>

        {/* Existing product creation form */}

        <ProductForm
          categories={categoryResult.data || []}
          brands={brandResult.data || []}
        />

      </div>

    </main>

  );
}


export default function NewProductPage() {

  return (

    <Suspense
      fallback={
        <div className="p-8">
          Loading product creation form...
        </div>
      }
    >

      <NewProductContent />

    </Suspense>

  );
}
