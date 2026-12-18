import {
  cache,
  Suspense,
} from "react";

import { connection } from "next/server";

import StorefrontHeader from
  "@/components/storefront/layout/storefront-header";

import StorefrontFooter from
  "@/components/storefront/layout/storefront-footer";

import {
  getCatalogueCategories,
} from "@/lib/catalogue/queries";

import {
  BUSINESS_CONFIG,
} from "@/lib/storefront/business-config";

import "./storefront.css";


// ==================================================
// SHARED PUBLIC CATEGORY LOADER
// ==================================================

// React request-level memoization is used
// so the header and footer can reuse the
// same category loading operation.

const loadPublicCategories = cache(
  async function loadCategories() {

    try {

      return await getCatalogueCategories();

    } catch {

      console.error(
        "[Storefront] Public category navigation could not be loaded."
      );


      return [];

    }

  }
);


// ==================================================
// LIVE HEADER CATEGORY NAVIGATION
// ==================================================

async function HeaderWithCatalogue() {

  // Preserve request-time rendering.

  await connection();


  const categories =
    await loadPublicCategories();


  return (
    <StorefrontHeader
      categories={categories}
    />
  );
}


// ==================================================
// LIVE FOOTER CATEGORY NAVIGATION
// ==================================================

async function FooterWithCatalogue() {

  // Keep dynamic catalogue data and the
  // current copyright year at request time.

  await connection();


  const categories =
    await loadPublicCategories();


  const copyrightYear =
    new Intl.DateTimeFormat(
      BUSINESS_CONFIG.locale,
      {
        year: "numeric",

        timeZone: BUSINESS_CONFIG.timezone,
      }
    ).format(new Date());


  return (
    <StorefrontFooter
      categories={categories}
      copyrightYear={copyrightYear}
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

      {/* Accessible skip navigation link */}

      <a
        href="#storefront-content"
        className={[
          "sr-only z-50",
          "rounded-lg bg-white",
          "px-4 py-3",
          "font-bold text-[#10243A]",
          "focus:not-sr-only",
          "focus:fixed focus:left-4 focus:top-4",
        ].join(" ")}
      >

        Skip to main content

      </a>


      {/* Dynamic storefront header */}

      <Suspense
        fallback={
          <StorefrontHeader
            categories={[]}
          />
        }
      >

        <HeaderWithCatalogue />

      </Suspense>


      {/* Storefront page content */}

      <div
        id="storefront-content"
        tabIndex={-1}
        className="flex flex-1 flex-col"
      >

        {children}

      </div>


      {/* Dynamic storefront footer */}

      <Suspense
        fallback={
          <StorefrontFooter
            categories={[]}
          />
        }
      >

        <FooterWithCatalogue />

      </Suspense>

    </div>
  );
}