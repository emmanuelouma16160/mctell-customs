import Link from "next/link";

import {
  ArrowRight,
  ArrowUpRight,
} from "lucide-react";

import BrandWordmark from
  "./brand-wordmark";

import SocialLinks from
  "@/components/storefront/social-links";

import SocialIcon from
  "@/components/storefront/social-icon";

import {
  BUSINESS_CONFIG,
} from "@/lib/storefront/business-config";

import {
  getWhatsAppLink,
  getWholesaleWhatsAppLink,
  getPhoneLink,
  getEmailLink,
} from "@/lib/storefront/contact-links";


// ==================================================
// MCTELL CUSTOMS
// PREMIUM STOREFRONT FOOTER
// ==================================================


// ==================================================
// QUICK SHOPPING LINKS
// ==================================================

const SHOPPING_LINKS = [
  {
    label: "Home",

    href: "/",
  },
  {
    label: "Shop products",

    href: "/shop",
  },
  {
    label: "Featured products",

    href: "/shop?featured=true",
  },
  {
    label: "Special offers",

    href: "/shop?offers=true",
  },
  {
    label: "My account",

    href: "/account",
  },
  {
    label: "Contact us",

    href: "/contact",
  },
];


// ==================================================
// SHARED FOOTER HEADING
// ==================================================

function FooterHeading({
  id,

  children,
}) {
  return (
    <h2
      id={id}
      className={[
        "mb-5 text-base",
        "font-bold text-[#FFAA70]",
      ].join(" ")}
    >

      {children}

    </h2>
  );
}


// ==================================================
// REUSABLE FOOTER LINK
// ==================================================

function FooterLink({
  href,

  children,
}) {
  return (
    <Link
      href={href}
      className={[
        "group inline-flex",
        "min-h-8 items-center",
        "gap-2 text-sm",
        "font-medium text-slate-300",
        "transition-colors",
        "hover:text-[#FFAA70]",
      ].join(" ")}
    >

      <span>

        {children}

      </span>


      <ArrowRight
        size={13}
        aria-hidden="true"
        className={[
          "shrink-0 opacity-0",
          "motion-safe:transition-all",
          "group-hover:opacity-100",
          "group-focus-visible:opacity-100",
          "motion-safe:group-hover:translate-x-0.5",
        ].join(" ")}
      />

    </Link>
  );
}


// ==================================================
// BUSINESS BRANDING AND SOCIAL MEDIA
// ==================================================

function FooterBrand() {
  return (
    <section
      aria-label="About Mctell Customs"
      className="min-w-0 sm:col-span-2 lg:col-span-1"
    >

      <BrandWordmark dark />


      <p className="mt-6 max-w-sm text-sm leading-7 text-slate-300">

        Explore our product collections and
        connect with our team for retail
        and wholesale purchasing enquiries
        in {BUSINESS_CONFIG.country}.

      </p>


      <div className="mt-7">

        <h2 className="mb-4 text-sm font-bold text-white">

          Follow us

        </h2>


        <SocialLinks dark />

      </div>

    </section>
  );
}


// ==================================================
// FOOTER SHOPPING NAVIGATION
// ==================================================

function FooterShoppingLinks() {
  return (
    <nav
      aria-labelledby="footer-shopping-heading"
      className="min-w-0"
    >

      <FooterHeading
        id="footer-shopping-heading"
      >

        Explore our store

      </FooterHeading>


      <ul className="space-y-2">

        {SHOPPING_LINKS.map((link) => (

          <li key={link.href}>

            <FooterLink
              href={link.href}
            >

              {link.label}

            </FooterLink>

          </li>

        ))}

      </ul>

    </nav>
  );
}


// ==================================================
// DYNAMIC FOOTER CATEGORY NAVIGATION
// ==================================================

function FooterCategoryLinks({
  categories = [],
}) {

  // Keep the footer compact while preserving
  // the database category display order.

  const visibleCategories =
    categories.slice(0, 8);


  return (
    <nav
      aria-labelledby="footer-categories-heading"
      className="min-w-0"
    >

      <FooterHeading
        id="footer-categories-heading"
      >

        Shop by category

      </FooterHeading>


      <ul className="space-y-2">

        {visibleCategories.map((category) => (

          <li key={category.id}>

            <FooterLink
              href={
                `/shop?category=${encodeURIComponent(category.slug)}`
              }
            >

              {category.name}

            </FooterLink>

          </li>

        ))}


        <li>

          <FooterLink href="/shop">

            Browse all products

          </FooterLink>

        </li>

      </ul>

    </nav>
  );
}


// ==================================================
// CONTACT INFORMATION
// ==================================================

function FooterContactDetails() {
  return (
    <section
      aria-labelledby="footer-contact-heading"
      className="min-w-0 sm:col-span-2 lg:col-span-1"
    >

      <FooterHeading
        id="footer-contact-heading"
      >

        Get in touch

      </FooterHeading>


      <address className="not-italic">

        <div className="space-y-4">

          {/* Official telephone contact */}

          <a
            href={getPhoneLink()}
            className={[
              "group flex min-h-11",
              "items-center gap-3",
              "text-sm font-medium",
              "text-slate-300",
              "hover:text-[#FFAA70]",
            ].join(" ")}
          >

            <span
              className={[
                "flex h-10 w-10 shrink-0",
                "items-center justify-center",
                "rounded-xl bg-white/10",
                "text-[#FFAA70]",
              ].join(" ")}
            >

              <SocialIcon
                name="phone"
                className="h-5 w-5"
              />

            </span>


            <span>

              {BUSINESS_CONFIG.contact.phoneDisplay}

            </span>

          </a>


          {/* Official email contact */}

          <a
            href={getEmailLink()}
            className={[
              "group flex min-h-11",
              "items-center gap-3",
              "text-sm font-medium",
              "text-slate-300",
              "hover:text-[#FFAA70]",
            ].join(" ")}
          >

            <span
              className={[
                "flex h-10 w-10 shrink-0",
                "items-center justify-center",
                "rounded-xl bg-white/10",
                "text-[#FFAA70]",
              ].join(" ")}
            >

              <SocialIcon
                name="email"
                className="h-5 w-5"
              />

            </span>


            <span className="min-w-0 [overflow-wrap:anywhere]">

              {BUSINESS_CONFIG.contact.email}

            </span>

          </a>

        </div>

      </address>


      {/* Official WhatsApp communication */}

      <a
        href={getWhatsAppLink()}
        target="_blank"
        rel="noopener noreferrer"
        className={[
          "mt-6 flex min-h-12",
          "items-center justify-center",
          "gap-2 rounded-xl",
          "bg-[#FF934D]",
          "px-4 py-3",
          "text-sm font-bold",
          "text-[#10243A]",
          "transition-colors",
          "hover:bg-orange-300",
        ].join(" ")}
      >

        <SocialIcon
          name="whatsapp"
          className="h-5 w-5 shrink-0"
        />


        <span>

          Chat on WhatsApp

        </span>


        <ArrowUpRight
          size={15}
          aria-hidden="true"
          className="shrink-0"
        />

      </a>


      {/* Wholesale purchasing enquiries */}

      <a
        href={getWholesaleWhatsAppLink()}
        target="_blank"
        rel="noopener noreferrer"
        className={[
          "mt-3 flex min-h-12",
          "items-center justify-center",
          "gap-2 rounded-xl",
          "border border-white/20",
          "px-4 py-3",
          "text-center text-sm",
          "font-semibold text-white",
          "transition-colors",
          "hover:bg-white/10",
        ].join(" ")}
      >

        Wholesale quotations


        <ArrowUpRight
          size={15}
          aria-hidden="true"
          className="shrink-0"
        />

      </a>

    </section>
  );
}


// ==================================================
// FOOTER COPYRIGHT SECTION
// ==================================================

function FooterBottom({
  copyrightYear,
}) {
  return (
    <div className="border-t border-white/15">

      <div
        className={[
          "mc-container flex flex-col",
          "items-center justify-between",
          "gap-4 py-6",
          "text-center text-xs",
          "text-slate-300",
          "sm:flex-row sm:text-sm",
          "sm:text-left",
        ].join(" ")}
      >

        <p>

          ©{" "}

          {copyrightYear && `${copyrightYear} `}

          {BUSINESS_CONFIG.name}. All rights reserved.

        </p>


        <Link
          href="/contact"
          className={[
            "inline-flex min-h-11",
            "items-center gap-2",
            "font-medium text-slate-300",
            "hover:text-[#FFAA70]",
          ].join(" ")}
        >

          Connect with our team


          <ArrowRight
            size={15}
            aria-hidden="true"
          />

        </Link>

      </div>

    </div>
  );
}


// ==================================================
// MAIN STOREFRONT FOOTER
// ==================================================

export default function StorefrontFooter({
  categories = [],

  copyrightYear = null,
}) {
  return (
    <footer
      className={[
        "relative isolate",
        "overflow-hidden",
        "border-t-4 border-[#FF6B00]",
        "bg-[#10243A]",
        "pb-24 text-white",
      ].join(" ")}
    >

      {/* Decorative background accents */}

      <div
        aria-hidden="true"
        className={[
          "pointer-events-none",
          "absolute -right-56 -top-56",
          "-z-10 h-[34rem] w-[34rem]",
          "rounded-full",
          "border-[60px]",
          "border-[#FF6B00]/10",
        ].join(" ")}
      />


      <div
        aria-hidden="true"
        className={[
          "pointer-events-none",
          "absolute -bottom-56 -left-56",
          "-z-10 h-[34rem] w-[34rem]",
          "rounded-full",
          "bg-[#143E65] opacity-40",
        ].join(" ")}
      />


      {/* Main footer content */}

      <div className="mc-container py-12 sm:py-16">

        <div
          className={[
            "grid grid-cols-2",
            "gap-x-5 gap-y-10",
            "sm:gap-x-8 sm:gap-y-12",
            "lg:grid-cols-[1.1fr_0.8fr_0.9fr_1.2fr]",
            "lg:gap-8 xl:gap-12",
          ].join(" ")}
        >

          <div className="col-span-2 lg:col-span-1">

            <FooterBrand />

          </div>


          <FooterShoppingLinks />


          <FooterCategoryLinks
            categories={categories}
          />


          <FooterContactDetails />

        </div>

      </div>


      {/* Copyright and closing information */}

      <FooterBottom
        copyrightYear={copyrightYear}
      />

    </footer>
  );
}