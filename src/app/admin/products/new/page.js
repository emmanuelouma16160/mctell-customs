
import Link from "next/link";
import { Suspense } from "react";

import { requireStaff } from "@/lib/auth/require-staff";
import { createClient } from "@/lib/supabase/server";

import ProductForm from "./product-form";


// Page metadata

export const metadata = {

  title: "Add Product | Mctells Customs Admin",

  robots: {
    index: false,
    follow: false,
  },

};


// Protected server component

async function NewProductContent() {


  // Verify owner authorization

  await requireStaff(["owner"]);


  // Initialize Supabase

  const supabase = await createClient();


  // Retrieve categories and brands concurrently

  const [categoryResult, brandResult] =
    await Promise.all([

      supabase
        .from("categories")
        .select("id, name")
        .eq("is_active", true)
        .order("name", { ascending: true }),

      supabase
        .from("brands")
        .select("id, name")
        .eq("is_active", true)
        .order("name", { ascending: true }),

    ]);


  // Handle retrieval errors

  if (categoryResult.error || brandResult.error) {

    console.error(
      "Product form data retrieval failed:",
      {
        categoryError: categoryResult.error?.code,
        brandError: brandResult.error?.code,
      }
    );

    throw new Error(
      "Unable to retrieve product categories or brands."
    );

  }


  return (

    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">

      <div className="mx-auto max-w-5xl">


        {/* BREADCRUMB NAVIGATION */}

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

          <span className="text-slate-400">
            /
          </span>

          <Link
            href="/admin/products"
            className="text-slate-500 hover:text-sky-700"
          >
            Products
          </Link>

          <span className="text-slate-400">
            /
          </span>

          <span className="font-semibold text-slate-800">
            Add product
          </span>

        </nav>


        {/* PAGE HEADER */}

        <header className="my-8">

          <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Add new product
          </h1>

          <p className="mt-3 text-slate-600">
            Create a product in the Mctells Customs catalogue.
          </p>

          <p className="mt-2 text-xs text-slate-500">
            Fields marked with * are required.
          </p>

        </header>


        {/* PRODUCT FORM */}

        <ProductForm
          categories={categoryResult.data || []}
          brands={brandResult.data || []}
        />


      </div>

    </main>

  );

}


// Page entry point

export default function NewProductPage() {

  return (

    <Suspense
      fallback={
        <div className="p-8 text-slate-600">
          Loading product form...
        </div>
      }
    >

      <NewProductContent />

    </Suspense>

  );

}
