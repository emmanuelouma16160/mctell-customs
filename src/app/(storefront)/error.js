
"use client";

import Link from "next/link";

import {
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import {
  getSupportWhatsAppLink,
} from "@/lib/storefront/contact-links";

export default function StorefrontError({
  reset,
}) {
  return (
    <main className="mc-container py-16">

      <div className="mx-auto max-w-xl rounded-3xl border border-slate-200 bg-white p-8 text-center sm:p-12">

        <AlertCircle
          size={56}
          aria-hidden="true"
          className="mx-auto text-[#B94700]"
        />

        <h1 className="mc-heading mt-6 text-3xl">
          Something went wrong
        </h1>

        <p className="mt-5 leading-7 text-slate-600">
          We could not load this part of our
          storefront. Please try again or
          contact our team for assistance.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-3">

          <button
            type="button"
            onClick={() => reset()}
            className="mc-button-primary"
          >

            <RefreshCw
              size={18}
              aria-hidden="true"
            />

            Try again

          </button>

          <Link
            href="/"
            className="mc-button-secondary"
          >
            Return home
          </Link>

        </div>

        <a
          href={getSupportWhatsAppLink()}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex text-sm font-bold text-[#B94700]"
        >
          Contact customer support
        </a>

      </div>

    </main>
  );
}
