
import Link from "next/link";

import BrandWordmark from "./brand-wordmark";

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

const shoppingLinks = [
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
];

const supportLinks = [
  {
    label: "Contact us",
    href: "/contact",
  },
  {
    label: "My account",
    href: "/account",
  },
];

export default function StorefrontFooter() {
  return (
    <footer className="relative isolate overflow-hidden bg-[#10243A] pb-24 text-white">

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-44 -top-44 -z-10 h-96 w-96 rounded-full border-[60px] border-[#FF6B00]/15"
      />

      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-44 -left-44 -z-10 h-96 w-96 rounded-full bg-[#143E65]"
      />

      <div className="mc-container py-14">

        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">

          <section>

            <BrandWordmark dark />

            <p className="mt-6 max-w-sm text-sm leading-7 text-slate-300">
              Explore our product collections
              and connect with our team for
              retail and wholesale enquiries
              in Kenya.
            </p>

            <div className="mt-6">
              <SocialLinks dark />
            </div>

          </section>

          <section aria-labelledby="footer-shopping">

            <h2
              id="footer-shopping"
              className="mb-5 font-bold"
            >
              Explore our store
            </h2>

            <ul className="space-y-4">

              {shoppingLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-300 transition-colors hover:text-orange-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}

            </ul>

          </section>

          <section aria-labelledby="footer-support">

            <h2
              id="footer-support"
              className="mb-5 font-bold"
            >
              Customer support
            </h2>

            <ul className="space-y-4">

              {supportLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-slate-300 transition-colors hover:text-orange-300"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}

              <li>
                <a
                  href={getWholesaleWhatsAppLink()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-slate-300 hover:text-orange-300"
                >
                  Wholesale quotations
                </a>
              </li>

            </ul>

          </section>

          <section
            aria-labelledby="footer-contact"
            className="min-w-0"
          >

            <h2
              id="footer-contact"
              className="mb-5 font-bold"
            >
              Get in touch
            </h2>

            <div className="space-y-5">

              <a
                href={getPhoneLink()}
                className="flex items-center gap-3 text-sm text-slate-300 hover:text-orange-300"
              >
                <SocialIcon
                  name="phone"
                  className="h-5 w-5 shrink-0 text-orange-400"
                />

                {BUSINESS_CONFIG.contact.phoneDisplay}
              </a>

              <a
                href={getEmailLink()}
                className="flex items-start gap-3 text-sm text-slate-300 hover:text-orange-300"
              >
                <SocialIcon
                  name="email"
                  className="h-5 w-5 shrink-0 text-orange-400"
                />

                <span className="min-w-0 break-all">
                  {BUSINESS_CONFIG.contact.email}
                </span>
              </a>

              <a
                href={getWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-11 items-center gap-3 rounded-full bg-white/10 px-4 py-3 text-sm font-semibold transition-colors hover:bg-white/20"
              >
                <SocialIcon
                  name="whatsapp"
                  className="h-5 w-5 text-green-400"
                />

                Chat on WhatsApp
              </a>

            </div>

          </section>

        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/15 pt-7 text-sm text-slate-300 sm:flex-row">

          <p>
            Mctell Customs. All rights reserved.
          </p>

          <Link
            href="/contact"
            className="hover:text-orange-300"
          >
            Connect with our team
          </Link>

        </div>

      </div>

    </footer>
  );
}
