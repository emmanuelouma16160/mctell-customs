
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { z } from "zod";

import { requireStaff } from "@/lib/auth/require-staff";
import { createClient } from "@/lib/supabase/server";

import EditProductForm from "./edit-form";


// Page metadata

export const metadata = {

  title: "Edit Product | Mctells Customs Admin",

  robots: {
    index: false,
    follow: false,
  },

};


// Protected product editing page

async function EditProductContent({
  params,
  searchParams,
}) {


  // 1. Verify administrator

  await requireStaff(["owner"]);


  // 2. Retrieve the dynamic route parameters

  const { productId } = await params;

  const query = await searchParams;


  // 3. Validate the product UUID

  if (!z.string().uuid().safeParse(productId).success) {

    notFound();

  }


  // 4. Initialize Supabase

  const supabase = await createClient();


  // 5. Retrieve the existing product

  const { data: product, error } = await supabase

    .from("products")

    .select(`
      id,
      name,
      slug,
      category_id,
      brand_id,
      short_description,
      description,
      specifications,
      warranty_months,
      seo_title,
      seo_description,
      is_active,
      updated_at
    `)

    .eq("id", productId)

    .maybeSingle();


  if (error) {

    console.error(
      "Product retrieval failed:",
      error.code
    );

    throw new Error(
      "Unable to retrieve the requested product."
    );

  }


  if (!product) {

    notFound();

  }


  // 6. Retrieve active categories and the current category

  const categoryQuery = supabase

    .from("categories")

    .select("id, name, is_active")

    .or(
      `is_active.eq.true,id.eq.${product.category_id}`
    )

    .order("name");


  // 7. Retrieve active brands and the current brand

  let brandQuery = supabase

    .from("brands")

    .select("id, name, is_active");


  if (product.brand_id) {

    brandQuery = brandQuery.or(
      `is_active.eq.true,id.eq.${product.brand_id}`
    );

  } else {

    brandQuery = brandQuery.eq(
      "is_active",
      true
    );

  }


  const [categoryResult, brandResult] =
    await Promise.all([

      categoryQuery,

      brandQuery.order("name"),

    ]);


  if (categoryResult.error || brandResult.error) {

    throw new Error(
      "Unable to retrieve categories or brands."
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

          <span className="text-slate-400">/</span>

          <Link
            href="/admin/products"
            className="text-slate-500 hover:text-sky-700"
          >
            Products
          </Link>

          <span className="text-slate-400">/</span>

          <span className="font-semibold text-slate-800">
            Edit product
          </span>

        </nav>


        {/* PAGE HEADER */}

        <header className="my-8 flex flex-wrap items-start justify-between gap-4">


          <div>

            <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Edit product
            </h1>

            <p className="mt-3 break-words text-lg font-medium text-slate-700">
              {product.name}
            </p>

            <p className="mt-2 text-sm text-slate-500">
              Update product information, specifications,
              warranty and SEO details.
            </p>

          </div>


          <span
            className={
              product.is_active
                ? "rounded-full bg-green-100 px-4 py-2 text-sm font-semibold text-green-700"
                : "rounded-full bg-amber-100 px-4 py-2 text-sm font-semibold text-amber-800"
            }
          >

            {product.is_active
              ? "Published"
              : "Draft"}

          </span>


        </header>


        {/* SUCCESS MESSAGE */}

        {query?.saved === "1" && (

          <div
            role="status"
            className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-semibold text-green-800"
          >

            Product information saved successfully.

          </div>

        )}


        {/* PRODUCT EDITING FORM */}

        <EditProductForm

          key={`${product.id}:${product.updated_at}`}

          product={product}

          categories={categoryResult.data || []}

          brands={brandResult.data || []}

        />


      </div>

    </main>

  );

}


// Page entry point

export default function EditProductPage({
  params,
  searchParams,
}) {

  return (

    <Suspense
      fallback={
        <div className="p-8 text-slate-600">
          Loading product information...
        </div>
      }
    >

      <EditProductContent
        params={params}
        searchParams={searchParams}
      />

    </Suspense>

  );

}
