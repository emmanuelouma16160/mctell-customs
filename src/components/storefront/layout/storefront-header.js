
import Link from "next/link";

import {
  UserRound,
  ArrowUpRight,
} from "lucide-react";

import BrandWordmark from "./brand-wordmark";

import StorefrontSearch from "./storefront-search";

import StorefrontNavigation from "./storefront-navigation";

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

export default function StorefrontHeader({
  categories = [],
}) {
  const socials = getSocialLinks();

  return (
    <header className="relative z-40 bg-white shadow-sm">

      {/* Business communication bar */}

      <div className="bg-[#10243A] text-white">

        <div className="mc-container flex min-h-10 items-center justify-between gap-4 text-xs">

          <a
            href={getWhatsAppLink()}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 hover:text-orange-300"
          >
            <SocialIcon
              name="whatsapp"
              className="h-4 w-4"
            />

            <span>
              {BUSINESS_CONFIG.contact.phoneDisplay}
            </span>
          </a>

          <a
            href={getEmailLink()}
            className="hidden items-center gap-2 hover:text-orange-300 md:flex"
          >
            <SocialIcon
              name="email"
              className="h-4 w-4"
            />

            {BUSINESS_CONFIG.contact.email}
          </a>

          <div className="flex items-center gap-4">

            {socials.map((social) => (
              <a
                key={social.id}
                href={social.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={social.label}
                className="inline-flex min-h-10 min-w-8 items-center justify-center hover:text-orange-300"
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

      {/* Main branded header */}

      <div className="mc-container py-4">

        <div className="flex items-center justify-between gap-4 lg:gap-12">

          <BrandWordmark />

          <StorefrontSearch
            id="desktop-product-search"
            className="hidden max-w-2xl flex-1 md:flex"
          />

          <div className="flex shrink-0 items-center gap-3 sm:gap-5">

            <Link
              href="/account"
              aria-label="My account"
              className="flex min-h-11 items-center gap-2 text-[#10243A] hover:text-[#B94700]"
            >
              <UserRound
                size={24}
                aria-hidden="true"
              />

              <span className="hidden text-sm font-semibold xl:inline">
                My account
              </span>
            </Link>

            <a
              href={getWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with Mctell Customs"
              className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F8F6F2] text-[#10243A] motion-safe:transition-transform motion-safe:hover:scale-105 hover:bg-orange-100"
            >
              <SocialIcon
                name="whatsapp"
                className="h-6 w-6"
              />
            </a>

          </div>

        </div>

        <StorefrontSearch
          id="mobile-product-search"
          className="mt-4 md:hidden"
        />

      </div>

      <StorefrontNavigation
        categories={categories}
      />

      {/* Wholesale enquiry strip */}

      <div className="border-t border-orange-100 bg-[#FFF5E9]">

        <div className="mc-container flex min-h-10 flex-wrap items-center justify-center gap-x-2 gap-y-1 py-2 text-center text-xs font-medium text-[#10243A]">

          <span>
            Shopping for your business?
          </span>

          <Link
            href="/contact"
            className="inline-flex items-center gap-1 font-bold text-[#B94700]"
          >
            Request a wholesale quotation

            <ArrowUpRight
              size={13}
              aria-hidden="true"
            />
          </Link>

        </div>

      </div>

    </header>
  );
}
