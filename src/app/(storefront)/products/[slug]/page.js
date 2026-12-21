import { Suspense } from "react";

import Link from "next/link";

import Image from "next/image";

import { notFound } from "next/navigation";

import { Package } from "lucide-react";

import {
  getProductDetails,
} from "@/lib/catalogue/queries";

import {
  getProductGalleryImages,
} from "@/lib/storefront/images";

import {
  getProductPricePresentation,

  getVariantPricing,

  formatWholesaleTiers,
} from "@/lib/storefront/pricing";

import {
  getAvailabilityPresentation,
} from "@/lib/storefront/presentation";

import {
  getProductWhatsAppLink,

  getWholesaleWhatsAppLink,
} from "@/lib/storefront/contact-links";

import SocialIcon from
  "@/components/storefront/social-icon";

import ProductPurchaseControls from
  "@/components/storefront/cart/product-purchase-controls";

import FavoriteButton from
  "@/components/storefront/wishlist/favorite-button";


// ==================================================
// PAGE METADATA
// ==================================================

export const metadata = {
  title:
    "Product Details | McTell Customs",
};


// ==================================================
// PRODUCT PURCHASING OPTION
// ==================================================

function ProductOption({
  product,

  variant,
}) {
  const variantPricing =
    getVariantPricing(variant);

  const status =
    getAvailabilityPresentation(
      variant.availability_status
    );

  const tiers =
    formatWholesaleTiers(
      variant.bulkPrices
    );

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">

      <h3 className="text-lg font-bold text-[#10243A]">
        {variant.variant_name}
      </h3>


      {variant.sku && (
        <p className="mt-1 text-xs text-slate-500">
          SKU: {variant.sku}
        </p>
      )}


      <p className="mt-3 font-extrabold text-[#B94700]">
        {variantPricing.currentPrice}
      </p>


      {variantPricing.hasDiscount && (
        <p className="mt-1 text-xs text-slate-600">

          <span className="line-through">
            {variantPricing.originalPrice}
          </span>

          {" "}— Save{" "}

          {variantPricing.discountPercentage}%

        </p>
      )}


      <p className="mt-2 text-xs font-semibold text-slate-600">
        {status.label}
      </p>


      {/* Wholesale pricing information */}

      {tiers.length > 0 && (
        <div className="mt-4 border-t border-slate-100 pt-4">

          <p className="mb-3 text-sm font-bold text-[#10243A]">
            Wholesale price tiers
          </p>


          {tiers.map((tier) => (

            <div
              key={tier.tierId}
              className="flex flex-wrap justify-between gap-2 border-b border-slate-50 py-2 text-sm text-slate-600"
            >

              <span>
                {tier.quantityLabel}
              </span>

              <span className="font-semibold">
                {tier.unitPrice} / unit
              </span>

            </div>

          ))}


          {variant.minimum_bulk_quantity > 1 && (
            <p className="mt-3 text-xs leading-5 text-slate-600">

              This option requires at least{" "}

              {variant.minimum_bulk_quantity}

              {" "}units to qualify for
              wholesale pricing.

            </p>
          )}


          <p className="mt-3 text-xs leading-5 text-emerald-800">
            The lowest eligible price is
            applied automatically based
            on your quantity.
          </p>

        </div>
      )}


      {/* Interactive retail and wholesale purchasing */}

      <ProductPurchaseControls
        productSlug={product.slug}
        variant={{
          variant_id:
            variant.variant_id,

          retail_price:
            variant.retail_price,

          sale_price:
            variant.sale_price,

          effective_price:
            variant.effective_price,

          minimum_bulk_quantity:
            variant.minimum_bulk_quantity,

          availability_status:
            variant.availability_status,

          is_in_stock:
            variant.is_in_stock,

          bulkPrices:
            variant.bulkPrices,
        }}
      />


      {/* Variant-specific customer assistance */}

      <a
        href={getProductWhatsAppLink({
          productName:
            product.name,

          variantName:
            variant.variant_name,

          sku:
            variant.sku,
        })}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#B94700]"
      >

        <SocialIcon
          name="whatsapp"
          className="h-5 w-5"
        />

        Enquire about this option

      </a>

    </article>
  );
}


// ==================================================
// PRODUCT PHOTOGRAPHY
// ==================================================

function ProductGallery({
  images,
}) {
  const gallery =
    getProductGalleryImages(images);

  const cover =
    gallery[0];

  return (
    <section
      aria-label="Product photographs"
      className="min-w-0"
    >

      <div className="relative aspect-square overflow-hidden rounded-3xl border border-slate-200 bg-white">

        {cover ? (

          <Image
            src={cover.src}
            alt={cover.alt}
            fill
            unoptimized
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-contain p-4 sm:p-6"
          />

        ) : (

          <div className="flex h-full items-center justify-center text-slate-400">

            <Package
              size={80}
              aria-hidden="true"
            />

          </div>

        )}

      </div>


      {gallery.length > 1 && (
        <div className="mt-4 grid grid-cols-4 gap-2 sm:gap-3">

          {gallery.slice(1).map((image) => (

            <div
              key={image.id}
              className="relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-white"
            >

              <Image
                src={image.src}
                alt={image.alt}
                fill
                unoptimized
                sizes="150px"
                className="object-contain p-2"
              />

            </div>

          ))}

        </div>
      )}

    </section>
  );
}


// ==================================================
// LIVE PRODUCT CONTENT
// ==================================================

async function ProductContent({
  params,
}) {
  const { slug } =
    await params;

  const details =
    await getProductDetails(slug);

  if (!details) {
    notFound();
  }

  const {
    product,

    variants,

    images,
  } = details;

  const pricing =
    getProductPricePresentation(
      product
    );

  const availability =
    getAvailabilityPresentation(
      product.availability_status
    );

  return (
    <main className="mc-container py-7 sm:py-10">


      {/* Breadcrumb navigation */}

      <nav
        aria-label="Breadcrumb"
        className="mb-7 flex flex-wrap items-center gap-3 text-sm text-slate-600"
      >

        <Link href="/">
          Home
        </Link>

        <span aria-hidden="true">/</span>

        <Link href="/shop">
          Shop
        </Link>

        <span aria-hidden="true">/</span>

        <span aria-current="page">
          {product.name}
        </span>

      </nav>


      <div className="grid min-w-0 gap-8 lg:grid-cols-2">


        {/* Product photography */}

        <ProductGallery
          images={images}
        />


        {/* Product information */}

        <section className="min-w-0">

          <p className="mc-eyebrow">
            {product.category_name}
          </p>


          <h1 className="mc-heading mt-4 break-words text-3xl sm:text-5xl">
            {product.name}
          </h1>


          {product.brand_name && (
            <p className="mt-3 text-sm text-slate-600">
              Brand: {product.brand_name}
            </p>
          )}


          {/* Retail pricing and product availability */}

          <p className="mt-6 text-3xl font-extrabold text-[#B94700]">
            {pricing.label}
          </p>

          <p className="mt-3 text-sm font-semibold text-slate-700">
            {availability.label}
          </p>


          {/* Functional product favorites */}

          <FavoriteButton
            productId={product.product_id}
            slug={product.slug}
            productName={product.name}
            showLabel
            className="mt-5"
          />


          {product.short_description && (
            <p className="mt-6 leading-7 text-slate-600">
              {product.short_description}
            </p>
          )}


          {/* Customer assistance */}

          <div className="mt-7 flex flex-wrap gap-3">

            <a
              href={getProductWhatsAppLink({
                productName:
                  product.name,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="mc-button-secondary"
            >

              <SocialIcon
                name="whatsapp"
              />

              Enquire on WhatsApp

            </a>


            <a
              href={getWholesaleWhatsAppLink(
                product.name
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="mc-button-secondary"
            >
              Wholesale quotation
            </a>

          </div>


          {/* Product variant purchasing options */}

          <section
            id="purchase-options"
            aria-labelledby="purchase-options-heading"
            className="mt-10 scroll-mt-40 space-y-4"
          >

            <h2
              id="purchase-options-heading"
              className="mc-heading text-2xl"
            >
              Select product options
            </h2>

            <p className="text-sm leading-6 text-slate-600">
              Choose your preferred option
              and quantity. Eligible wholesale
              prices will be calculated
              automatically.
            </p>


            {variants.map((variant) => (

              <ProductOption
                key={variant.variant_id}
                product={product}
                variant={variant}
              />

            ))}

          </section>

        </section>

      </div>


      {/* Product description */}

      {product.description && (
        <section
          aria-labelledby="product-description-heading"
          className="mt-12 rounded-3xl border border-slate-200 bg-white p-5 sm:p-7"
        >

          <h2
            id="product-description-heading"
            className="mc-heading text-2xl"
          >
            Product description
          </h2>

          <p className="mt-5 whitespace-pre-wrap break-words leading-8 text-slate-600">
            {product.description}
          </p>

        </section>
      )}

    </main>
  );
}


// ==================================================
// PRODUCT PAGE LOADING STATE
// ==================================================

function ProductLoading() {
  return (
    <div
      className="mc-container py-16"
      role="status"
    >

      <p className="text-sm text-slate-600">
        Loading product information...
      </p>

    </div>
  );
}


// ==================================================
// MAIN PRODUCT PAGE
// ==================================================

export default function ProductPage({
  params,
}) {
  return (
    <Suspense
      fallback={
        <ProductLoading />
      }
    >

      <ProductContent
        params={params}
      />

    </Suspense>
  );
}