
import { Suspense } from "react";

import { connection } from "next/server";

import StorefrontHeader from
  "@/components/storefront/layout/storefront-header";

import StorefrontFooter from
  "@/components/storefront/layout/storefront-footer";

import {
  getCatalogueCategories,
} from "@/lib/catalogue/queries";

import "./storefront.css";


// ==================================================
// LIVE CATEGORY NAVIGATION
// ==================================================

async function HeaderWithCatalogue() {
  // Explicitly wait for an incoming request.
  // Keep this outside the try/catch block.

  await connection();

  let categories = [];


  try {
    categories =
      await getCatalogueCategories();

  } catch {
    console.error(
      "[Storefront] Category navigation could not be loaded."
    );
  }


  return (
    <StorefrontHeader
      categories={categories}
    />
  );
}


// ==================================================
// SHARED PUBLIC STOREFRONT LAYOUT
// ==================================================

export default function StorefrontLayout({
  children,
}) {
  return (
    <div className="mc-storefront flex flex-1 flex-col">

      <a
        href="#storefront-content"
        className="sr-only z-50 rounded-lg bg-white px-4 py-3 font-bold text-[#10243A] focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>


      <Suspense
        fallback={
          <StorefrontHeader
            categories={[]}
          />
        }
      >

        <HeaderWithCatalogue />

      </Suspense>


      <div
        id="storefront-content"
        tabIndex={-1}
        className="flex flex-1 flex-col"
      >

        {children}

      </div>


      <StorefrontFooter />

    </div>
  );
}
