
"use client";

import { usePathname } from "next/navigation";

import SocialIcon from "./social-icon";

import {
  getWhatsAppLink,
} from "@/lib/storefront/contact-links";


// ==================================================
// ROUTES WHERE WHATSAPP SHOULD NOT APPEAR
// ==================================================

const hiddenRoutes = [
  "/admin",
  "/login",
  "/register",
  "/auth",
  "/dev-check",
];


// ==================================================
// DETERMINISTIC COMPONENT STYLES
// ==================================================

const containerClassName = [
  "pointer-events-none",
  "fixed",
  "bottom-[max(1rem,env(safe-area-inset-bottom))]",
  "right-4",
  "z-50",
  "sm:right-6",
  "sm:bottom-[max(1.5rem,env(safe-area-inset-bottom))]",
].join(" ");


const buttonClassName = [
  "group",
  "pointer-events-auto",
  "relative",
  "flex",
  "h-14",
  "w-14",
  "items-center",
  "justify-center",
  "rounded-full",

  "bg-[#25D366]",
  "text-[#10243A]",

  "shadow-lg",
  "ring-4",
  "ring-white/70",

  "motion-safe:transition-all",
  "motion-safe:duration-300",
  "motion-safe:hover:scale-110",

  "hover:bg-[#20BD5A]",
  "hover:shadow-xl",

  "focus-visible:outline-2",
  "focus-visible:outline-offset-4",
  "focus-visible:outline-[#10243A]",

  "sm:h-16",
  "sm:w-16",
].join(" ");


const tooltipClassName = [
  "pointer-events-none",
  "absolute",
  "right-full",
  "mr-3",

  "hidden",
  "whitespace-nowrap",

  "rounded-lg",
  "bg-[#10243A]",

  "px-4",
  "py-2",

  "text-sm",
  "font-semibold",
  "text-white",

  "opacity-0",
  "shadow-lg",

  "motion-safe:transition-opacity",
  "motion-safe:duration-200",

  "group-hover:opacity-100",
  "group-focus-visible:opacity-100",

  "sm:block",
].join(" ");


// ==================================================
// FLOATING WHATSAPP COMPONENT
// ==================================================

export default function FloatingWhatsApp() {
  const pathname = usePathname() ?? "/";

  const shouldHide = hiddenRoutes.some(
    (route) =>
      pathname === route ||
      pathname.startsWith(`${route}/`)
  );

  if (shouldHide) {
    return null;
  }

  return (
    <div className={containerClassName}>

      <a
        href={getWhatsAppLink()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Mctell Customs on WhatsApp"
        className={buttonClassName}
      >

        <span
          aria-hidden="true"
          className={tooltipClassName}
        >
          Chat with us
        </span>

        <SocialIcon
          name="whatsapp"
          className="h-8 w-8 sm:h-9 sm:w-9"
        />

      </a>

    </div>
  );
}
