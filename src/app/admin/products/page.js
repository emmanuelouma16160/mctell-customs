
// import Link from "next/link";
// import { Suspense } from "react";
// import { redirect } from "next/navigation";

// import { requireStaff } from "@/lib/auth/require-staff";
// import { createClient } from "@/lib/supabase/server";


// // Page metadata

// export const metadata = {

//   title: "Products | Mctells Customs Admin",

//   robots: {
//     index: false,
//     follow: false,
//   },

// };


// // Pagination configuration

// const PAGE_SIZE = 25;


// // Kenyan currency formatting

// const currencyFormatter = new Intl.NumberFormat(
//   "en-KE",
//   {
//     minimumFractionDigits: 2,
//     maximumFractionDigits: 2,
//   }
// );


// function formatPrice(value) {

//   return `KSh ${currencyFormatter.format(Number(value))}`;

// }


// // Shared pagination link styling

// const paginationClass =
//   "rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50";


// // Protected product listing

// async function ProductsContent({ searchParams }) {


//   // 1. Verify administrator

//   await requireStaff(["owner"]);


//   // 2. Read the requested page

//   const params = await searchParams;

//   const requestedPage = Number(params.page || 1);

//   const page =
//     Number.isSafeInteger(requestedPage) &&
//     requestedPage >= 1 &&
//     requestedPage <= 10000
//       ? requestedPage
//       : 1;


//   // 3. Calculate pagination boundaries

//   const start = (page - 1) * PAGE_SIZE;

//   const end = start + PAGE_SIZE - 1;


//   // 4. Initialize Supabase

//   const supabase = await createClient();


//   // 5. Retrieve the products

//   const { data, error, count } = await supabase

//     .from("products")

//     .select(
//       `
//         id,
//         name,
//         slug,
//         is_active,
//         created_at,

//         categories (
//           name
//         ),

//         brands (
//           name
//         ),

//         product_variants (
//           id,
//           sku,
//           retail_price
//         )
//       `,
//       {
//         count: "exact",
//       }
//     )

//     .order("created_at", {
//       ascending: false,
//     })

//     .order("id", {
//       ascending: false,
//     })

//     .order("id", {
//       referencedTable: "product_variants",
//       ascending: true,
//     })

//     .limit(2, {
//       referencedTable: "product_variants",
//     })

//     .range(start, end);


//   // 6. Handle invalid pagination ranges

//   if (error?.code === "PGRST103" && page > 1) {

//     redirect("/admin/products");

//   }


//   // 7. Handle retrieval errors

//   if (error) {

//     console.error("Catalogue retrieval failed:", {
//       code: error.code,
//       message: error.message,
//     });

//     throw new Error(
//       "Unable to retrieve the product catalogue."
//     );

//   }


//   const products = data || [];

//   const totalProducts = count || 0;

//   const totalPages = Math.max(
//     1,
//     Math.ceil(totalProducts / PAGE_SIZE)
//   );


//   if (page > totalPages) {

//     redirect("/admin/products");

//   }


//   return (

//     <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">

//       <div className="mx-auto max-w-7xl">


//         {/* BREADCRUMB */}

//         <nav
//           aria-label="Breadcrumb"
//           className="flex items-center gap-2 text-sm"
//         >

//           <Link
//             href="/admin"
//             className="text-slate-500 hover:text-sky-700"
//           >
//             Dashboard
//           </Link>

//           <span className="text-slate-400">
//             /
//           </span>

//           <span className="font-semibold text-slate-800">
//             Products
//           </span>

//         </nav>


//         {/* PAGE HEADER */}

//         <header className="my-8 flex flex-wrap items-center justify-between gap-5">

//           <div>

//             <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
//               Products
//             </h1>

//             <p className="mt-2 text-slate-600">
//               Manage your business product catalogue.
//             </p>

//           </div>


//           <Link
//             href="/admin/products/new"
//             className="rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
//           >
//             + Add product
//           </Link>

//         </header>


//         {/* REAL DATABASE STATISTICS */}

//         <section className="mb-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">

//           <p className="text-sm font-medium text-slate-500">
//             Total products
//           </p>

//           <p className="mt-2 text-3xl font-bold text-slate-900">
//             {totalProducts.toLocaleString("en-KE")}
//           </p>

//           <p className="mt-2 text-xs text-slate-500">
//             Includes draft and published products.
//           </p>

//         </section>


//         {/* PRODUCT TABLE */}

//         <section className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">


//           {products.length === 0 ? (


//             /* EMPTY STATE */

//             <div className="px-6 py-16 text-center">

//               <h2 className="text-xl font-bold text-slate-900">
//                 Your catalogue is empty
//               </h2>

//               <p className="mt-3 text-sm text-slate-500">
//                 Add your first product to begin building the catalogue.
//               </p>

//               <Link
//                 href="/admin/products/new"
//                 className="mt-6 inline-block rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700"
//               >
//                 Add new product
//               </Link>

//             </div>


//           ) : (


//             <table className="w-full min-w-[800px] text-left text-sm">


//               <thead className="border-b border-slate-200 bg-slate-100 text-slate-700">

//                 <tr>

//                   <th scope="col" className="p-4">
//                     Product
//                   </th>

//                   <th scope="col" className="p-4">
//                     Category
//                   </th>

//                   <th scope="col" className="p-4">
//                     Brand
//                   </th>

//                   <th scope="col" className="p-4">
//                     SKU
//                   </th>

//                   <th scope="col" className="p-4">
//                     Retail price
//                   </th>

//                   <th scope="col" className="p-4">
//                     Status
//                   </th>

//                 </tr>

//               </thead>


//               <tbody>


//                 {products.map((product) => {


//                   const variants =
//                     product.product_variants || [];


//                   const singleVariant =
//                     variants.length === 1
//                       ? variants[0]
//                       : null;


//                   return (

//                     <tr
//                       key={product.id}
//                       className="border-b border-slate-100 last:border-0 hover:bg-slate-50"
//                     >


//                       {/* PRODUCT NAME */}

//                       <td className="p-4">

//                         <p className="font-semibold text-slate-900">
//                           {product.name}
//                         </p>

//                         <p className="mt-1 break-all text-xs text-slate-500">
//                           {product.slug}
//                         </p>

//                       </td>


//                       {/* CATEGORY */}

//                       <td className="p-4 text-slate-700">

//                         {product.categories?.name || "Unassigned"}

//                       </td>


//                       {/* BRAND */}

//                       <td className="p-4 text-slate-700">

//                         {product.brands?.name || "No brand"}

//                       </td>


//                       {/* SKU */}

//                       <td className="p-4 text-slate-700">

//                         {singleVariant
//                           ? singleVariant.sku
//                           : variants.length > 1
//                             ? "Multiple SKUs"
//                             : "No SKU"}

//                       </td>


//                       {/* RETAIL PRICE */}

//                       <td className="whitespace-nowrap p-4 font-semibold text-slate-900">

//                         {singleVariant
//                           ? formatPrice(
//                               singleVariant.retail_price
//                             )
//                           : variants.length > 1
//                             ? "Varies by SKU"
//                             : "Not set"}

//                       </td>


//                       {/* PUBLICATION STATUS */}

//                       <td className="p-4">

//                         <span
//                           className={
//                             product.is_active

//                               ? "rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-700"

//                               : "rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800"
//                           }
//                         >

//                           {product.is_active
//                             ? "Published"
//                             : "Draft"}

//                         </span>

//                       </td>


//                     </tr>

//                   );

//                 })}


//               </tbody>


//             </table>


//           )}


//         </section>


//         {/* PAGINATION */}

//         <footer className="mt-6 flex flex-wrap items-center justify-between gap-4">


//           <p className="text-sm text-slate-600">

//             {totalProducts === 0

//               ? "No products to display"

//               : `Showing ${start + 1}–${Math.min(
//                   end + 1,
//                   totalProducts
//                 )} of ${totalProducts} products`}

//           </p>


//           <nav
//             aria-label="Product pagination"
//             className="flex flex-wrap items-center gap-3"
//           >


//             {page > 1 && (

//               <Link
//                 href={`/admin/products?page=${page - 1}`}
//                 className={paginationClass}
//               >
//                 Previous
//               </Link>

//             )}


//             <span className="text-sm font-medium text-slate-600">
//               Page {page} of {totalPages}
//             </span>


//             {page < totalPages && (

//               <Link
//                 href={`/admin/products?page=${page + 1}`}
//                 className={paginationClass}
//               >
//                 Next
//               </Link>

//             )}


//           </nav>


//         </footer>


//       </div>

//     </main>

//   );

// }


// // Page entry point

// export default function ProductsPage({
//   searchParams,
// }) {

//   return (

//     <Suspense
//       fallback={
//         <div className="p-8 text-slate-600">
//           Loading product catalogue...
//         </div>
//       }
//     >

//       <ProductsContent
//         searchParams={searchParams}
//       />

//     </Suspense>

//   );

// }



import Link from "next/link";
import { Suspense } from "react";
import { redirect } from "next/navigation";

import { requireStaff } from "@/lib/auth/require-staff";
import { createClient } from "@/lib/supabase/server";

import { ArchiveControl } from "./catalogue-controls";


export const metadata = {
  title: "Products | Mctells Customs Admin",
  robots: {
    index: false,
    follow: false,
  },
};


const PAGE_SIZE = 25;

const buttonClass =
  "rounded-lg border border-slate-300 bg-white px-4 py-3 text-center text-sm font-semibold text-slate-700 hover:border-sky-400 hover:text-sky-700";

const priceFormatter = new Intl.NumberFormat("en-KE", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});


function ProductCard({ product }) {

  const variants = product.product_variants || [];

  const archived = Boolean(product.archived_at);

  const singleVariant =
    variants.length === 1 ? variants[0] : null;

  const status = archived
    ? "Archived"
    : product.is_active
      ? "Published"
      : "Draft";

  return (

    <article className="flex min-w-0 flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">

      <div className="flex items-start justify-between gap-3">

        <div className="min-w-0">

          <h2 className="break-words text-lg font-bold text-slate-900">
            {product.name}
          </h2>

          <p className="mt-1 break-all text-xs text-slate-500">
            {product.slug}
          </p>

        </div>

        <span className={
          archived

            ? "rounded-full bg-slate-200 px-3 py-1 text-xs font-semibold text-slate-700"

            : product.is_active

              ? "rounded-full bg-green-100 px-3 py-1 text-xs font-semibold text-green-800"

              : "rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800"
        }>
          {status}
        </span>

      </div>

      <dl className="my-5 grid grid-cols-2 gap-4 text-sm">

        <div>
          <dt className="text-xs text-slate-500">
            Category
          </dt>
          <dd className="mt-1 font-semibold text-slate-800">
            {product.categories?.name || "Unassigned"}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-slate-500">
            Brand
          </dt>
          <dd className="mt-1 font-semibold text-slate-800">
            {product.brands?.name || "No brand"}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-slate-500">
            SKU
          </dt>
          <dd className="mt-1 break-all font-semibold text-slate-800">
            {singleVariant
              ? singleVariant.sku
              : variants.length > 1
                ? "Multiple SKUs"
                : "Not assigned"}
          </dd>
        </div>

        <div>
          <dt className="text-xs text-slate-500">
            Retail price
          </dt>
          <dd className="mt-1 font-bold text-slate-900">
            {singleVariant
              ? `KSh ${priceFormatter.format(
                  Number(singleVariant.retail_price)
                )}`
              : variants.length > 1
                ? "Varies by SKU"
                : "Not set"}
          </dd>
        </div>

      </dl>

      <div className="mt-auto flex flex-wrap items-start gap-3 border-t border-slate-100 pt-4">

        {!archived && (

          <Link
            href={`/admin/products/${product.id}`}
            className="flex-1 rounded-lg border border-sky-300 bg-sky-50 px-4 py-3 text-center text-sm font-semibold text-sky-800 hover:bg-sky-100"
          >
            {product.is_active
              ? "View product"
              : "Edit product"}
          </Link>

        )}

        <ArchiveControl product={product} />

      </div>

    </article>

  );
}


async function ProductsContent({ searchParams }) {

  await requireStaff(["owner"]);

  const params = await searchParams;

  const archived = params?.archived === "1";

  const requestedPage = Number(params?.page || 1);

  const page =
    Number.isSafeInteger(requestedPage) &&
    requestedPage >= 1 &&
    requestedPage <= 10000
      ? requestedPage
      : 1;

  const start = (page - 1) * PAGE_SIZE;

  const end = start + PAGE_SIZE - 1;

  const supabase = await createClient();

  let query = supabase
    .from("products")
    .select(
      `
        id,
        name,
        slug,
        is_active,
        archived_at,
        updated_at,
        created_at,
        categories(name),
        brands(name),
        product_variants(
          id,
          sku,
          retail_price
        )
      `,
      { count: "exact" }
    );

  query = archived
    ? query.not("archived_at", "is", null)
    : query.is("archived_at", null);

  const { data, error, count } = await query

    .order("created_at", { ascending: false })

    .order("id", { ascending: false })

    .order("id", {
      referencedTable: "product_variants",
      ascending: true,
    })

    .limit(2, {
      referencedTable: "product_variants",
    })

    .range(start, end);

  const basePath = archived
    ? "/admin/products?archived=1"
    : "/admin/products";

  if (error?.code === "PGRST103" && page > 1) {
    redirect(basePath);
  }

  if (error) {

    console.error("Catalogue loading failed:", error.code);

    throw new Error("Unable to retrieve products.");
  }

  const products = data || [];

  const totalProducts = count || 0;

  const totalPages = Math.max(
    1,
    Math.ceil(totalProducts / PAGE_SIZE)
  );

  if (page > totalPages) {
    redirect(basePath);
  }

  function pageLink(targetPage) {
    return `/admin/products?${
      archived ? "archived=1&" : ""
    }page=${targetPage}`;
  }

  return (

    <main className="min-h-screen bg-slate-50 px-4 py-8 sm:px-6 lg:px-8">

      <div className="mx-auto max-w-7xl">

        <Link
          href="/admin"
          className="text-sm font-semibold text-sky-700"
        >
          Dashboard
        </Link>

        <header className="my-8">

          <h1 className="text-3xl font-bold text-slate-900">
            {archived ? "Archived products" : "Products"}
          </h1>

          <p className="mt-2 text-slate-600">
            Manage products, categories and brands.
          </p>

        </header>

        {/* Visible administration actions */}

        <nav
          aria-label="Catalogue management"
          className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-5"
        >

          <Link
            href="/admin/products/new"
            className="rounded-lg bg-slate-900 px-4 py-3 text-center text-sm font-semibold text-white hover:bg-slate-700"
          >
            + Add product
          </Link>

          <Link
            href="/admin/products/setup#categories"
            className={buttonClass}
          >
            + Add category
          </Link>

          <Link
            href="/admin/products/setup#brands"
            className={buttonClass}
          >
            + Add brand
          </Link>

          <Link
            href="/admin/products"
            className={buttonClass}
          >
            Current products
          </Link>

          <Link
            href="/admin/products?archived=1"
            className={buttonClass}
          >
            Archived products
          </Link>

        </nav>

        {params?.notice === "archived" && (
          <p
            role="status"
            className="mb-6 rounded-lg bg-green-50 p-4 text-sm font-semibold text-green-800"
          >
            Product archived successfully.
            You can restore it from Archived products.
          </p>
        )}

        {params?.notice === "restored" && (
          <p
            role="status"
            className="mb-6 rounded-lg bg-green-50 p-4 text-sm font-semibold text-green-800"
          >
            Product restored successfully as a draft.
          </p>
        )}

        <section className="mb-6 rounded-xl border border-slate-200 bg-white p-5">

          <p className="text-sm text-slate-500">
            {archived
              ? "Total archived products"
              : "Total current products"}
          </p>

          <p className="mt-2 text-3xl font-bold text-slate-900">
            {totalProducts.toLocaleString("en-KE")}
          </p>

        </section>

        {products.length === 0 ? (

          <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">

            <h2 className="text-xl font-bold text-slate-900">
              {archived
                ? "No archived products"
                : "No products yet"}
            </h2>

            <Link
              href={archived
                ? "/admin/products"
                : "/admin/products/new"}
              className="mt-5 inline-block rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white"
            >
              {archived
                ? "Return to products"
                : "Add your first product"}
            </Link>

          </div>

        ) : (

          <section className="grid gap-4 lg:grid-cols-2">

            {products.map(product => (

              <ProductCard
                key={`${product.id}:${product.updated_at}`}
                product={product}
              />

            ))}

          </section>

        )}

        <footer className="mt-6 flex flex-wrap items-center justify-between gap-4">

          <p className="text-sm text-slate-600">

            {totalProducts === 0

              ? "No products to display"

              : `Showing ${start + 1}–${Math.min(
                  end + 1,
                  totalProducts
                )} of ${totalProducts} products`}

          </p>

          <nav
            aria-label="Product pagination"
            className="flex flex-wrap items-center gap-3"
          >

            {page > 1 && (
              <Link
                href={pageLink(page - 1)}
                className={buttonClass}
              >
                Previous
              </Link>
            )}

            <span className="text-sm text-slate-600">
              Page {page} of {totalPages}
            </span>

            {page < totalPages && (
              <Link
                href={pageLink(page + 1)}
                className={buttonClass}
              >
                Next
              </Link>
            )}

          </nav>

        </footer>

      </div>

    </main>

  );
}


export default function ProductsPage({ searchParams }) {

  return (

    <Suspense fallback={<div className="p-8">Loading products...</div>}>

      <ProductsContent searchParams={searchParams} />

    </Suspense>

  );
}
