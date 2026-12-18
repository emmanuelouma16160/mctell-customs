import SocialIcon from "./social-icon";

import {
  getSocialLinks,
} from "@/lib/storefront/contact-links";


// ==================================================
// MCTELL CUSTOMS
// OFFICIAL SOCIAL MEDIA CHANNELS
// ==================================================

export default function SocialLinks({
  dark = false,

  showLabels = false,
}) {
  const links = getSocialLinks();

  return (
    <nav
      aria-label="Mctell Customs social media"
      className="flex flex-wrap items-center gap-3"
    >

      {links.map((link) => {
        const isWhatsAppChannel =
          link.id === "whatsapp";

        return (
          <a
            key={link.id}
            href={link.href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={
              isWhatsAppChannel

                ? "Follow Mctell Customs on WhatsApp Channel"

                : `Visit Mctell Customs on ${link.label}`
            }
            title={link.label}
            className={[
              "inline-flex min-h-11",

              "items-center justify-center gap-2",

              "rounded-full px-3 py-2",

              "motion-safe:transition-all",

              "motion-safe:duration-300",

              "motion-safe:hover:-translate-y-1",

              "focus-visible:outline-2",

              "focus-visible:outline-offset-4",

              "focus-visible:outline-orange-500",

              isWhatsAppChannel

                ? "bg-[#25D366] text-[#10243A] hover:bg-[#20BD5A]"

                : dark

                  ? "bg-white/10 text-white hover:bg-orange-500 hover:text-slate-950"

                  : "border border-slate-200 bg-white text-slate-800 hover:border-orange-500 hover:bg-orange-50",
            ].join(" ")}
          >

            <SocialIcon
              name={link.id}
              className="h-5 w-5 shrink-0"
            />


            {(showLabels || isWhatsAppChannel) && (

              <span className="text-sm font-semibold">

                {link.label}

              </span>

            )}

          </a>
        );
      })}

    </nav>
  );
}