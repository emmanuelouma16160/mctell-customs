import Link from "next/link";

import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Headphones,
  ShoppingBag,
  ClipboardList,
} from "lucide-react";

import SocialIcon from
  "@/components/storefront/social-icon";

import {
  getWhatsAppLink,
  getWholesaleWhatsAppLink,
} from "@/lib/storefront/contact-links";


// ==================================================
// MCTELL CUSTOMS
// WHOLESALE PURCHASING AND CUSTOMER BENEFITS
// ==================================================


// ==================================================
// WHOLESALE QUOTATION REQUIREMENTS
// ==================================================

const QUOTATION_REQUIREMENTS = [
  "Products you are interested in",

  "Required quantities",

  "Your purchasing requirements",
];


// ==================================================
// WHOLESALE QUOTATION INFORMATION
// ==================================================

function WholesaleQuotationInformation() {
  return (
    <div
      className={[
        "relative rounded-2xl",
        "border border-white/15",
        "bg-white/10 p-6",
        "sm:rounded-3xl sm:p-8",
      ].join(" ")}
    >

      {/* Quotation icon */}

      <div
        className={[
          "flex h-14 w-14",
          "items-center justify-center",
          "rounded-2xl",
          "bg-[#FF934D]",
          "text-[#10243A]",
        ].join(" ")}
      >

        <ClipboardList
          size={28}
          strokeWidth={1.8}
          aria-hidden="true"
        />

      </div>


      {/* Quotation heading */}

      <h3 className="mt-5 text-xl font-bold text-white sm:text-2xl">

        Prepare your quotation request

      </h3>


      <p className="mt-3 text-sm leading-6 text-slate-200">

        Share the following information with
        our team to help us understand your
        purchasing needs.

      </p>


      {/* Business purchasing requirements */}

      <ul className="mt-6 space-y-4">

        {QUOTATION_REQUIREMENTS.map(
          (requirement) => (

            <li
              key={requirement}
              className="flex items-start gap-3"
            >

              <CheckCircle2
                size={20}
                strokeWidth={1.8}
                aria-hidden="true"
                className="mt-0.5 shrink-0 text-[#FFAA70]"
              />


              <span className="text-sm font-medium leading-6 text-white">

                {requirement}

              </span>

            </li>

          )
        )}

      </ul>


      <div className="mt-6 border-t border-white/15 pt-5">

        <p className="text-sm leading-6 text-slate-200">

          Contact our team to confirm pricing,
          availability and purchasing arrangements.

        </p>

      </div>

    </div>
  );
}


// ==================================================
// PREMIUM WHOLESALE PURCHASING BANNER
// ==================================================

function WholesaleBanner() {
  return (
    <section
      id="wholesale"
      aria-labelledby="wholesale-heading"
      className="mc-container scroll-mt-8 py-10 sm:py-14"
    >

      <div
        className={[
          "relative isolate overflow-hidden",
          "rounded-[1.75rem]",
          "bg-[#10243A]",
          "sm:rounded-[2rem]",
        ].join(" ")}
      >

        {/* Decorative background accents */}

        <div
          aria-hidden="true"
          className={[
            "pointer-events-none absolute",
            "-left-56 -top-64 -z-10",
            "h-[38rem] w-[38rem]",
            "rounded-full",
            "bg-[#143E65] opacity-70",
          ].join(" ")}
        />


        <div
          aria-hidden="true"
          className={[
            "pointer-events-none absolute",
            "-bottom-56 -right-48 -z-10",
            "h-[34rem] w-[34rem]",
            "rounded-full",
            "bg-[#FF6B00] opacity-10",
          ].join(" ")}
        />


        <div
          className={[
            "grid items-center gap-8",
            "px-6 py-10",
            "sm:px-10 sm:py-14",
            "lg:grid-cols-[1.15fr_0.85fr]",
            "lg:gap-14 lg:px-14",
            "xl:px-16",
          ].join(" ")}
        >

          {/* Wholesale information */}

          <div>

            <p
              className={[
                "text-xs font-bold uppercase",
                "tracking-[0.18em]",
                "text-[#FFAA70]",
                "sm:text-sm",
              ].join(" ")}
            >

              Wholesale purchasing

            </p>


            <h2
              id="wholesale-heading"
              className={[
                "mt-5 max-w-3xl",
                "text-3xl font-extrabold",
                "leading-tight tracking-tight",
                "text-white",
                "sm:text-4xl lg:text-5xl",
              ].join(" ")}
            >

              Power your business with


              <span className="block text-[#FF934D]">

                Mctell Customs.

              </span>

            </h2>


            <p
              className={[
                "mt-5 max-w-xl",
                "text-base leading-7",
                "text-slate-200",
                "sm:text-lg",
              ].join(" ")}
            >

              Looking to purchase products in bulk?
              Contact our team for a quotation
              tailored to your business and
              purchasing requirements.

            </p>


            {/* Wholesale purchasing actions */}

            <div className="mt-8 flex flex-wrap items-center gap-3">

              <a
                href={getWholesaleWhatsAppLink()}
                target="_blank"
                rel="noopener noreferrer"
                className={[
                  "inline-flex min-h-12",
                  "items-center justify-center",
                  "gap-3 rounded-xl",
                  "bg-[#FF934D]",
                  "px-5 py-3",
                  "text-sm font-bold",
                  "text-[#10243A]",
                  "transition-colors",
                  "hover:bg-orange-300",
                  "sm:px-6",
                ].join(" ")}
              >

                <SocialIcon
                  name="whatsapp"
                  className="h-5 w-5 shrink-0"
                />


                Request a wholesale quotation


                <ArrowUpRight
                  size={17}
                  className="shrink-0"
                  aria-hidden="true"
                />

              </a>


              <Link
                href="/contact"
                className={[
                  "inline-flex min-h-12",
                  "items-center justify-center",
                  "gap-2 rounded-xl",
                  "border border-white/30",
                  "px-5 py-3",
                  "text-sm font-bold",
                  "text-white",
                  "transition-colors",
                  "hover:bg-white/10",
                ].join(" ")}
              >

                Contact our team


                <ArrowRight
                  size={17}
                  aria-hidden="true"
                />

              </Link>

            </div>

          </div>


          {/* Quotation instructions */}

          <WholesaleQuotationInformation />

        </div>

      </div>

    </section>
  );
}


// ==================================================
// CUSTOMER BENEFIT CARD
// ==================================================

function CustomerBenefitCard({
  title,

  description,

  actionLabel,

  href,

  Icon,

  external = false,
}) {
  const className = [
    "mc-interactive-card group",
    "flex h-full min-w-0 flex-col",
    "rounded-2xl",
    "border border-slate-200",
    "bg-white p-6",
    "text-[#10243A]",
    "sm:p-7",
  ].join(" ");


  const content = (
    <>

      {/* Customer benefit icon */}

      <div
        className={[
          "flex h-14 w-14",
          "items-center justify-center",
          "rounded-2xl",
          "bg-[#FFF0DF]",
          "text-[#B94700]",
          "transition-colors",
          "group-hover:bg-[#FF934D]",
          "group-hover:text-[#10243A]",
        ].join(" ")}
      >

        <Icon
          size={27}
          strokeWidth={1.8}
          aria-hidden="true"
        />

      </div>


      {/* Customer benefit information */}

      <h3 className="mt-5 text-lg font-bold text-[#10243A]">

        {title}

      </h3>


      <p className="mt-3 text-sm leading-6 text-slate-600">

        {description}

      </p>


      {/* Customer benefit action */}

      <div className="mt-auto pt-6">

        <span
          className={[
            "inline-flex items-center",
            "gap-2 text-sm font-bold",
            "text-[#B94700]",
          ].join(" ")}
        >

          {actionLabel}


          <ArrowUpRight
            size={17}
            aria-hidden="true"
            className={[
              "motion-safe:transition-transform",
              "motion-safe:group-hover:translate-x-0.5",
              "motion-safe:group-hover:-translate-y-0.5",
            ].join(" ")}
          />

        </span>

      </div>

    </>
  );


  if (external) {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={className}
      >

        {content}

      </a>
    );
  }


  return (
    <Link
      href={href}
      className={className}
    >

      {content}

    </Link>
  );
}


// ==================================================
// WHATSAPP CUSTOMER BENEFIT ICON
// ==================================================

function WhatsAppBenefitIcon({
  size = 27,
}) {
  return (
    <SocialIcon
      name="whatsapp"
      className="shrink-0"
      style={{
        width: size,
        height: size,
      }}
    />
  );
}


// ==================================================
// CUSTOMER BENEFITS SECTION
// ==================================================

function CustomerBenefits() {
  const benefits = [
    {
      title: "Retail and wholesale",

      description:
        "Explore our catalogue and discover purchasing options for your personal and business needs.",

      actionLabel: "Browse products",

      href: "/shop",

      Icon: ShoppingBag,
    },

    {
      title: "Customer assistance",

      description:
        "Connect with our team for assistance with products, purchasing enquiries and business requirements.",

      actionLabel: "Contact our team",

      href: "/contact",

      Icon: Headphones,
    },

    {
      title: "Product enquiries",

      description:
        "Speak directly with our team through our official WhatsApp channel for product information.",

      actionLabel: "Chat on WhatsApp",

      href: getWhatsAppLink(),

      Icon: WhatsAppBenefitIcon,

      external: true,
    },
  ];


  return (
    <section
      aria-labelledby="customer-benefits-heading"
      className="mc-container pb-14 pt-5 sm:pb-16"
    >

      <div className="mb-7">

        <h2
          id="customer-benefits-heading"
          className="mc-heading text-3xl sm:text-4xl"
        >

          How we can help

        </h2>


        <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base">

          Discover our shopping options and
          connect directly with the Mctell
          Customs team.

        </p>

      </div>


      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-5">

        {benefits.map((benefit) => (

          <CustomerBenefitCard
            key={benefit.title}
            {...benefit}
          />

        ))}

      </div>

    </section>
  );
}


// ==================================================
// MAIN HOMEPAGE BUSINESS COMPONENT
// ==================================================

export default function HomepageBusiness() {
  return (
    <>

      <WholesaleBanner />


      <CustomerBenefits />

    </>
  );
}