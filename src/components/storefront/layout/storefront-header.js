import Link from "next/link";

import {
  UserRound,
  ArrowUpRight,
} from "lucide-react";

import BrandWordmark from
  "./brand-wordmark";

import StorefrontSearch from
  "./storefront-search";

import StorefrontNavigation from
  "./storefront-navigation";

import SocialIcon from
  "@/components/storefront/social-icon";

import {
  BUSINESS_CONFIG,
} from "@/lib/storefront/business-config";

import {
  getWhatsAppLink,
  getEmailLink,
  getSocialLinks,
} from "@/lib/storefront/contact-links";


// ==================================================
// BUSINESS COMMUNICATION BAR
// ==================================================

function BusinessCommunicationBar() {
  const socials = getSocialLinks();


  return (
    <div className="bg-[#10243A] text-white">

      <div
        className={[
          "mc-container flex min-h-10",
          "items-center justify-between",
          "gap-3 text-xs",
          "sm:gap-5",
        ].join(" ")}
      >

        {/* Official WhatsApp contact */}

        <a
          href={getWhatsAppLink()}
          target="_blank"
          rel="noopener noreferrer"
          className={[
            "inline-flex min-h-10 shrink-0",
            "items-center gap-2",
            "font-medium",
            "hover:text-orange-300",
          ].join(" ")}
        >

          <SocialIcon
            name="whatsapp"
            className="h-4 w-4"
          />


          <span>
            {BUSINESS_CONFIG.contact.phoneDisplay}
          </span>

        </a>


        {/* Official email */}

        <a
          href={getEmailLink()}
          className={[
            "hidden min-h-10 min-w-0",
            "items-center gap-2",
            "font-medium hover:text-orange-300",
            "md:flex",
          ].join(" ")}
        >

          <SocialIcon
            name="email"
            className="h-4 w-4 shrink-0"
          />


          <span className="truncate">

            {BUSINESS_CONFIG.contact.email}

          </span>

        </a>


        {/* Business social media links */}

        <div className="flex shrink-0 items-center gap-1 sm:gap-3">

          {socials.map((social) => (

            <a
              key={social.id}
              href={social.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={social.label}
              className={[
                "inline-flex min-h-10 min-w-8",
                "items-center justify-center",
                "rounded-md",
                "transition-colors",
                "hover:bg-white/10",
                "hover:text-orange-300",
              ].join(" ")}
            >

              <SocialIcon
                name={social.id}
                className="h-4 w-4"
              />

            </a>

          ))}

        </div>

      </div>

    </div>
  );
}


// ==================================================
// MAIN BRANDED HEADER
// ==================================================

function MainHeader() {
  return (
    <div className="mc-container py-3 sm:py-4 lg:py-5">

      <div
        className={[
          "grid items-center gap-3",
          "grid-cols-[minmax(0,1fr)_auto]",
          "sm:gap-4",
          "md:grid-cols-[auto_minmax(0,1fr)_auto]",
          "lg:gap-8 xl:gap-12",
        ].join(" ")}
      >

        {/* Business wordmark */}

        <div className="order-1 min-w-0">

          <BrandWordmark />

        </div>


        {/* Single responsive product search */}

        <StorefrontSearch
          id="header-product-search"
          className={[
            "order-3 col-span-2 w-full",
            "md:order-2 md:col-span-1",
          ].join(" ")}
        />


        {/* Account and customer access */}

        <div
          className={[
            "order-2 flex shrink-0",
            "items-center justify-end",
            "gap-3 md:order-3",
            "lg:gap-5",
          ].join(" ")}
        >

          <Link
            href="/account"
            aria-label="My account"
            className={[
              "group inline-flex min-h-11",
              "items-center gap-3",
              "rounded-xl",
              "text-[#10243A]",
              "hover:text-[#B94700]",
            ].join(" ")}
          >

            <span
              className={[
                "flex h-11 w-11",
                "items-center justify-center",
                "rounded-xl bg-[#F8F6F2]",
                "transition-colors",
                "group-hover:bg-orange-50",
                "sm:h-12 sm:w-12",
              ].join(" ")}
            >

              <UserRound
                size={24}
                strokeWidth={1.8}
                aria-hidden="true"
              />

            </span>


            <span className="hidden text-sm font-bold xl:inline">

              My account

            </span>

          </Link>

        </div>

      </div>

    </div>
  );
}


// ==================================================
// WHOLESALE ENQUIRY STRIP
// ==================================================

function WholesaleEnquiryStrip() {
  return (
    <div className="border-y border-orange-100 bg-[#FFF0DF]">

      <div
        className={[
          "mc-container flex min-h-10",
          "flex-wrap items-center",
          "justify-center gap-x-2 gap-y-1",
          "py-2 text-center text-xs",
          "font-medium text-[#10243A]",
          "sm:text-sm",
        ].join(" ")}
      >

        <span>

          Shopping for your business?

        </span>


        <Link
          href="/contact"
          className={[
            "inline-flex items-center gap-1",
            "font-bold text-[#B94700]",
            "hover:underline",
          ].join(" ")}
        >

          Request a wholesale quotation


          <ArrowUpRight
            size={14}
            aria-hidden="true"
          />

        </Link>

      </div>

    </div>
  );
}


// ==================================================
// MAIN STOREFRONT HEADER
// ==================================================

export default function StorefrontHeader({
  categories = [],
}) {
  return (
    <header
      className={[
        "relative z-40",
        "border-b border-slate-200",
        "bg-white shadow-sm",
      ].join(" ")}
    >

      <BusinessCommunicationBar />


      <MainHeader />


      <StorefrontNavigation
        categories={categories}
      />


      <WholesaleEnquiryStrip />

    </header>
  );
}