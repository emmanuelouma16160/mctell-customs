
// import Link from "next/link";

// import SocialIcon from
//   "@/components/storefront/social-icon";

// import SocialLinks from
//   "@/components/storefront/social-links";

// import {
//   BUSINESS_CONFIG,
// } from "@/lib/storefront/business-config";

// import {
//   getWhatsAppLink,
//   getPhoneLink,
//   getEmailLink,
//   getWholesaleWhatsAppLink,
// } from "@/lib/storefront/contact-links";

// export const metadata = {
//   title: "Contact Us | Mctell Customs",

//   description:
//     "Contact Mctell Customs for product enquiries, wholesale quotations and customer support in Kenya.",
// };

// const contactMethods = [
//   {
//     icon: "whatsapp",

//     title: "Chat on WhatsApp",

//     description:
//       "Send us your product enquiries or request assistance directly through WhatsApp.",

//     value:
//       BUSINESS_CONFIG.contact.phoneDisplay,

//     href:
//       getWhatsAppLink(),

//     action:
//       "Start WhatsApp chat",

//     external: true,

//     iconStyle:
//       "bg-green-100 text-green-800",
//   },

//   {
//     icon: "email",

//     title: "Send us an email",

//     description:
//       "Email us for business enquiries, product information and quotation requests.",

//     value:
//       BUSINESS_CONFIG.contact.email,

//     href:
//       getEmailLink({
//         subject:
//           "Mctell Customs Enquiry",
//       }),

//     action:
//       "Send an email",

//     external: false,

//     iconStyle:
//       "bg-orange-100 text-orange-700",
//   },

//   {
//     icon: "phone",

//     title: "Call us",

//     description:
//       "Contact our team directly by telephone to discuss your enquiry.",

//     value:
//       BUSINESS_CONFIG.contact.phoneDisplay,

//     href:
//       getPhoneLink(),

//     action:
//       "Make a call",

//     external: false,

//     iconStyle:
//       "bg-blue-100 text-blue-800",
//   },
// ];

// export default function ContactPage() {
//   return (
//     <main
//       className="
//         min-h-screen
//         bg-[#F8F6F2]
//         pb-24
//         text-[#10243A]
//       "
//     >
//       <div
//         className="
//           mx-auto
//           max-w-7xl
//           px-4
//           py-6
//           sm:px-6
//           lg:px-8
//         "
//       >
//         <nav
//           aria-label="Breadcrumb"

//           className="
//             mb-6
//             flex
//             items-center
//             gap-2
//             text-sm
//             text-slate-600
//           "
//         >
//           <Link
//             href="/"

//             className="hover:text-orange-700"
//           >
//             Home
//           </Link>

//           <span aria-hidden="true">
//             /
//           </span>

//           <span
//             aria-current="page"

//             className="font-semibold"
//           >
//             Contact us
//           </span>
//         </nav>

//         <section
//           className="
//             relative
//             isolate
//             overflow-hidden
//             rounded-3xl
//             bg-[#10243A]
//             px-6
//             py-16
//             text-white
//             sm:px-12
//             sm:py-20
//           "
//         >
//           <div
//             aria-hidden="true"

//             className="
//               pointer-events-none
//               absolute
//               -right-20
//               -top-32
//               -z-10
//               h-80
//               w-80
//               rounded-full
//               bg-[#FF6B00]
//               opacity-80
//             "
//           />

//           <div
//             aria-hidden="true"

//             className="
//               pointer-events-none
//               absolute
//               -bottom-40
//               right-12
//               -z-10
//               h-80
//               w-80
//               rounded-full
//               bg-[#143E65]
//             "
//           />

//           <div className="max-w-2xl">
//             <p
//               className="
//                 mb-4
//                 text-sm
//                 font-bold
//                 uppercase
//                 tracking-[0.2em]
//                 text-orange-300
//               "
//             >
//               Mctell Customs
//             </p>

//             <h1
//               className="
//                 text-4xl
//                 font-extrabold
//                 tracking-tight
//                 sm:text-5xl
//                 lg:text-6xl
//               "
//             >
//               We would love to
//               <span className="text-orange-400">
//                 {" "}hear from you.
//               </span>
//             </h1>

//             <p
//               className="
//                 mt-6
//                 max-w-xl
//                 text-base
//                 leading-relaxed
//                 text-slate-200
//                 sm:text-lg
//               "
//             >
//               Connect with our team for
//               product information,
//               wholesale enquiries and
//               customer assistance.
//             </p>
//           </div>
//         </section>

//         <section
//           aria-labelledby="contact-methods"

//           className="py-12"
//         >
//           <p
//             className="
//               mb-2
//               text-sm
//               font-bold
//               uppercase
//               tracking-widest
//               text-orange-700
//             "
//           >
//             Get in touch
//           </p>

//           <h2
//             id="contact-methods"

//             className="
//               mb-8
//               text-3xl
//               font-extrabold
//             "
//           >
//             Choose how to contact us
//           </h2>

//           <div
//             className="
//               grid
//               gap-6
//               md:grid-cols-3
//             "
//           >
//             {contactMethods.map(
//               (method) => (
//                 <article
//                   key={method.icon}

//                   className="
//                     flex
//                     min-w-0
//                     flex-col
//                     rounded-2xl
//                     border
//                     border-slate-200
//                     bg-white
//                     p-6
//                     shadow-sm

//                     motion-safe:transition-all
//                     motion-safe:duration-300
//                     motion-safe:hover:-translate-y-1

//                     hover:border-orange-300
//                     hover:shadow-lg
//                   "
//                 >
//                   <div
//                     className={`
//                       mb-5
//                       flex
//                       h-14
//                       w-14
//                       items-center
//                       justify-center
//                       rounded-2xl
//                       ${method.iconStyle}
//                     `}
//                   >
//                     <SocialIcon
//                       name={method.icon}

//                       className="h-7 w-7"
//                     />
//                   </div>

//                   <h3
//                     className="
//                       text-xl
//                       font-extrabold
//                     "
//                   >
//                     {method.title}
//                   </h3>

//                   <p
//                     className="
//                       mt-3
//                       text-sm
//                       leading-relaxed
//                       text-slate-600
//                     "
//                   >
//                     {method.description}
//                   </p>

//                   <p
//                     className="
//                       mt-5
//                       break-all
//                       font-bold
//                       text-[#10243A]
//                     "
//                   >
//                     {method.value}
//                   </p>

//                   <a
//                     href={method.href}

//                     target={
//                       method.external
//                         ? "_blank"
//                         : undefined
//                     }

//                     rel={
//                       method.external
//                         ? "noopener noreferrer"
//                         : undefined
//                     }

//                     className="
//                       mt-auto
//                       inline-flex
//                       min-h-12
//                       items-center
//                       justify-center
//                       rounded-full
//                       bg-[#FF6B00]
//                       px-5
//                       py-3
//                       text-center
//                       text-sm
//                       font-bold
//                       text-[#10243A]
//                       transition-colors

//                       hover:bg-[#10243A]
//                       hover:text-white

//                       focus-visible:outline-2
//                       focus-visible:outline-offset-4
//                       focus-visible:outline-orange-600
//                     "
//                     style={{
//                       marginTop: "1.5rem",
//                     }}
//                   >
//                     {method.action}
//                   </a>
//                 </article>
//               )
//             )}
//           </div>
//         </section>

//         <section
//           className="
//             grid
//             gap-6
//             lg:grid-cols-2
//           "
//         >
//           <article
//             className="
//               rounded-3xl
//               bg-[#143E65]
//               p-8
//               text-white
//               sm:p-10
//             "
//           >
//             <p
//               className="
//                 text-sm
//                 font-semibold
//                 uppercase
//                 tracking-widest
//                 text-orange-300
//               "
//             >
//               Business enquiries
//             </p>

//             <h2
//               className="
//                 mt-4
//                 text-3xl
//                 font-extrabold
//               "
//             >
//               Buying in bulk?
//             </h2>

//             <p
//               className="
//                 mt-4
//                 leading-relaxed
//                 text-slate-200
//               "
//             >
//               Contact us to discuss your
//               wholesale requirements
//               and request a quotation.
//             </p>

//             <a
//               href={
//                 getWholesaleWhatsAppLink()
//               }

//               target="_blank"

//               rel="noopener noreferrer"

//               className="
//                 mt-6
//                 inline-flex
//                 min-h-12
//                 items-center
//                 gap-3
//                 rounded-full
//                 bg-[#FF6B00]
//                 px-6
//                 py-3
//                 font-bold
//                 text-[#10243A]
//                 transition-colors
//                 hover:bg-orange-300
//               "
//             >
//               <SocialIcon
//                 name="whatsapp"
//               />

//               Request a quotation
//             </a>
//           </article>

//           <article
//             className="
//               rounded-3xl
//               border
//               border-slate-200
//               bg-white
//               p-8
//               sm:p-10
//             "
//           >
//             <p
//               className="
//                 text-sm
//                 font-bold
//                 uppercase
//                 tracking-widest
//                 text-orange-700
//               "
//             >
//               Stay connected
//             </p>

//             <h2
//               className="
//                 mt-4
//                 text-3xl
//                 font-extrabold
//               "
//             >
//               Follow Mctell Customs
//             </h2>

//             <p
//               className="
//                 mb-7
//                 mt-4
//                 leading-relaxed
//                 text-slate-600
//               "
//             >
//               Visit our official social
//               media channels to discover
//               product updates and
//               connect with our business.
//             </p>

//             <SocialLinks
//               showLabels={true}
//             />
//           </article>
//         </section>

//         <div
//           className="
//             mt-12
//             border-t
//             border-slate-200
//             pt-6
//             text-center
//             text-sm
//             text-slate-600
//           "
//         >
//           © {new Date().getFullYear()}{" "}
//           Mctell Customs.
//           All rights reserved.
//         </div>
//       </div>
//     </main>
//   );
// }



import Link from "next/link";

import SocialIcon from
  "@/components/storefront/social-icon";

import SocialLinks from
  "@/components/storefront/social-links";

import {
  BUSINESS_CONFIG,
} from "@/lib/storefront/business-config";

import {
  getWhatsAppLink,
  getEmailLink,
  getPhoneLink,
  getWholesaleWhatsAppLink,
} from "@/lib/storefront/contact-links";

export const metadata = {
  title: "Contact Us | Mctell Customs",

  description:
    "Connect with Mctell Customs for product enquiries, wholesale quotations and customer assistance in Kenya.",
};

const contactMethods = [
  {
    id: "whatsapp",

    title: "Chat on WhatsApp",

    description:
      "Enquire about our products, prices and availability directly through WhatsApp.",

    value:
      BUSINESS_CONFIG.contact.phoneDisplay,

    href: getWhatsAppLink(),

    action: "Start a conversation",

    iconStyle:
      "bg-green-100 text-green-700",

    external: true,
  },

  {
    id: "email",

    title: "Email our team",

    description:
      "Send us your business enquiries, quotation requests and customer support questions.",

    value:
      BUSINESS_CONFIG.contact.email,

    href: getEmailLink({
      subject: "Mctell Customs Enquiry",
    }),

    action: "Send an email",

    iconStyle:
      "bg-orange-100 text-orange-700",

    external: false,
  },

  {
    id: "phone",

    title: "Give us a call",

    description:
      "Speak directly with our team to discuss your product and purchasing requirements.",

    value:
      BUSINESS_CONFIG.contact.phoneDisplay,

    href: getPhoneLink(),

    action: "Call Mctell Customs",

    iconStyle:
      "bg-blue-100 text-blue-700",

    external: false,
  },
];

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-[#F8F6F2] pb-24 text-[#10243A]">

      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">

        {/* Breadcrumb */}

        <nav
          aria-label="Breadcrumb"
          className="mb-6 flex items-center gap-3 text-sm text-slate-600"
        >
          <Link
            href="/"
            className="transition-colors hover:text-orange-700"
          >
            Home
          </Link>

          <span aria-hidden="true">/</span>

          <span
            aria-current="page"
            className="font-semibold text-[#10243A]"
          >
            Contact us
          </span>
        </nav>


        {/* Contact hero */}

        <section className="relative isolate overflow-hidden rounded-3xl bg-[#10243A] px-6 py-16 text-white sm:px-12 sm:py-24">

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-28 -z-10 h-96 w-96 rounded-full bg-[#FF6B00] opacity-80"
          />

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-48 right-8 -z-10 h-96 w-96 rounded-full bg-[#143E65]"
          />

          <div className="max-w-2xl">

            <p className="mb-5 text-xs font-bold uppercase tracking-[0.22em] text-orange-300 sm:text-sm">
              Connect with Mctell Customs
            </p>

            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
              Great products.
              <span className="block text-orange-400">
                Great connections.
              </span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
              We would love to hear from you.
              Contact our team for product information,
              wholesale quotations and customer assistance.
            </p>

            <a
              href={getWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-8 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#FF6B00] px-6 py-3 font-bold text-[#10243A] motion-safe:transition-all motion-safe:hover:-translate-y-1 hover:bg-orange-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <SocialIcon name="whatsapp" />

              Chat with our team
            </a>

          </div>

        </section>


        {/* Contact methods */}

        <section
          aria-labelledby="contact-heading"
          className="py-14"
        >

          <p className="mb-3 text-sm font-bold uppercase tracking-widest text-orange-700">
            We are here to help
          </p>

          <h2
            id="contact-heading"
            className="mb-8 text-3xl font-extrabold tracking-tight sm:text-4xl"
          >
            Choose how to reach us
          </h2>

          <div className="grid gap-5 md:grid-cols-3">

            {contactMethods.map((method) => (

              <article
                key={method.id}
                className="flex min-w-0 flex-col rounded-3xl border border-slate-200 bg-white p-6 shadow-sm motion-safe:transition-all motion-safe:duration-300 motion-safe:hover:-translate-y-2 hover:border-orange-300 hover:shadow-xl"
              >

                <div
                  className={`mb-6 flex h-14 w-14 items-center justify-center rounded-2xl ${method.iconStyle}`}
                >
                  <SocialIcon
                    name={method.id}
                    className="h-7 w-7"
                  />
                </div>

                <h3 className="text-xl font-extrabold">
                  {method.title}
                </h3>

                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {method.description}
                </p>

                <p className="my-6 break-all text-sm font-bold sm:text-base">
                  {method.value}
                </p>

                <a
                  href={method.href}
                  target={
                    method.external
                      ? "_blank"
                      : undefined
                  }
                  rel={
                    method.external
                      ? "noopener noreferrer"
                      : undefined
                  }
                  className="mt-auto inline-flex min-h-12 items-center justify-center rounded-full bg-[#FF6B00] px-5 py-3 text-center text-sm font-bold text-[#10243A] transition-colors hover:bg-[#10243A] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-600"
                >
                  {method.action}
                </a>

              </article>

            ))}

          </div>

        </section>


        {/* Wholesale and social media */}

        <section className="grid gap-6 lg:grid-cols-2">

          <article className="relative isolate overflow-hidden rounded-3xl bg-[#143E65] p-8 text-white sm:p-10">

            <div
              aria-hidden="true"
              className="pointer-events-none absolute -bottom-24 -right-24 -z-10 h-64 w-64 rounded-full bg-[#FF6B00] opacity-40"
            />

            <p className="text-sm font-bold uppercase tracking-widest text-orange-300">
              Wholesale enquiries
            </p>

            <h2 className="mt-4 text-3xl font-extrabold">
              Buying in bulk?
            </h2>

            <p className="mt-4 max-w-md leading-relaxed text-slate-200">
              Connect with our team to discuss your
              wholesale requirements and request
              a quotation for your business.
            </p>

            <a
              href={getWholesaleWhatsAppLink()}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-7 inline-flex min-h-12 items-center gap-3 rounded-full bg-[#FF6B00] px-6 py-3 font-bold text-[#10243A] transition-colors hover:bg-orange-300 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
            >
              <SocialIcon name="whatsapp" />

              Request a quotation
            </a>

          </article>


          <article className="rounded-3xl border border-slate-200 bg-white p-8 sm:p-10">

            <p className="text-sm font-bold uppercase tracking-widest text-orange-700">
              Stay connected
            </p>

            <h2 className="mt-4 text-3xl font-extrabold">
              Follow our journey
            </h2>

            <p className="mb-7 mt-4 leading-relaxed text-slate-600">
              Discover product updates and connect
              with Mctell Customs through our
              official social media platforms.
            </p>

            <SocialLinks showLabels={true} />

          </article>

        </section>


        {/* Contact page footer */}

        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-7 text-sm text-slate-600 sm:flex-row">

          <p>
            Mctell Customs. All rights reserved.
          </p>

          <Link
            href="/"
            className="font-semibold text-[#10243A] transition-colors hover:text-orange-700"
          >
            Return to homepage
          </Link>

        </div>

      </div>

    </main>
  );
}
