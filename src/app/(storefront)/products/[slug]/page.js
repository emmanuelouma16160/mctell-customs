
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

export const metadata = {
  title: "Product Details | Mctell Customs",
};

async function ProductContent({
  params,
}) {
  const { slug } = await params;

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

  const gallery =
    getProductGalleryImages(images);

  const cover = gallery[0];

  const pricing =
    getProductPricePresentation(product);

  const availability =
    getAvailabilityPresentation(
      product.availability_status
    );

  return (
    <main className="mc-container py-10">

      <nav
        aria-label="Breadcrumb"
        className="mb-7 flex flex-wrap items-center gap-3 text-sm text-slate-600"
      >

        <Link href="/">Home</Link>

        <span aria-hidden="true">/</span>

        <Link href="/shop">Shop</Link>

        <span aria-hidden="true">/</span>

        <span aria-current="page">
          {product.name}
        </span>

      </nav>

      <div className="grid gap-8 lg:grid-cols-2">

        <section aria-label="Product photographs">

          <div className="relative aspect-square overflow-hidden rounded-3xl border border-slate-200 bg-white">

            {cover ? (
              <Image
                src={cover.src}
                alt={cover.alt}
                fill
                unoptimized
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain p-6"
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
            <div className="mt-4 grid grid-cols-4 gap-3">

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

        <section>

          <p className="mc-eyebrow">
            {product.category_name}
          </p>

          <h1 className="mc-heading mt-4 text-3xl sm:text-5xl">
            {product.name}
          </h1>

          {product.brand_name && (
            <p className="mt-3 text-sm text-slate-600">
              Brand: {product.brand_name}
            </p>
          )}

          <p className="mt-6 text-3xl font-extrabold text-[#B94700]">
            {pricing.label}
          </p>

          <p className="mt-3 text-sm font-semibold text-slate-700">
            {availability.label}
          </p>

          {product.short_description && (
            <p className="mt-6 leading-7 text-slate-600">
              {product.short_description}
            </p>
          )}

          <div className="mt-7 flex flex-wrap gap-3">

            <a
              href={getProductWhatsAppLink({
                productName: product.name,
              })}
              target="_blank"
              rel="noopener noreferrer"
              className="mc-button-primary"
            >
              <SocialIcon name="whatsapp" />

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

          <section className="mt-10 space-y-4">

            <h2 className="mc-heading text-2xl">
              Product options
            </h2>

            {variants.map((variant) => {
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
                <article
                  key={variant.variant_id}
                  className="rounded-2xl border border-slate-200 bg-white p-5"
                >

                  <h3 className="font-bold text-[#10243A]">
                    {variant.variant_name}
                  </h3>

                  <p className="mt-2 font-extrabold text-[#B94700]">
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

                  {tiers.length > 0 && (
                    <div className="mt-4 border-t border-slate-100 pt-4">

                      <p className="mb-3 text-sm font-bold">
                        Wholesale prices
                      </p>

                      {tiers.map((tier) => (
                        <div
                          key={tier.tierId}
                          className="flex justify-between gap-4 py-2 text-sm text-slate-600"
                        >
                          <span>
                            {tier.quantityLabel}
                          </span>

                          <span className="font-semibold">
                            {tier.unitPrice} / unit
                          </span>
                        </div>
                      ))}

                    </div>
                  )}

                  <a
                    href={getProductWhatsAppLink({
                      productName: product.name,

                      variantName:
                        variant.variant_name,

                      sku: variant.sku,
                    })}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex text-sm font-bold text-[#B94700]"
                  >
                    Enquire about this option
                  </a>

                </article>
              );
            })}

          </section>

        </section>

      </div>

      {product.description && (
        <section className="mt-12 rounded-3xl border border-slate-200 bg-white p-7">

          <h2 className="mc-heading text-2xl">
            Product description
          </h2>

          <p className="mt-5 whitespace-pre-wrap leading-8 text-slate-600">
            {product.description}
          </p>

        </section>
      )}

    </main>
  );
}

export default function ProductPage({
  params,
}) {
  return (
    <Suspense
      fallback={
        <div className="mc-container py-16">
          Loading product information...
        </div>
      }
    >
      <ProductContent params={params} />
    </Suspense>
  );
}
