"use client";

import { usePathname } from "next/navigation";

import SocialIcon from "./social-icon";

import {
  getWhatsAppLink,
} from "@/lib/storefront/contact-links";

import styles from
  "./floating-whatsapp.module.css";


// ==================================================
// MCTELL CUSTOMS
// FLOATING WHATSAPP COMMUNICATION
// ==================================================


// ==================================================
// ROUTES WHERE WHATSAPP SHOULD NOT APPEAR
// ==================================================

const HIDDEN_ROUTES = [
  "/admin",

  "/login",

  "/register",

  "/auth",

  "/dev-check",
];


// ==================================================
// ROUTE VISIBILITY
// ==================================================

function shouldHideButton(pathname) {
  return HIDDEN_ROUTES.some(
    (route) =>

      pathname === route ||

      pathname.startsWith(`${route}/`)
  );
}


// ==================================================
// FLOATING WHATSAPP COMPONENT
// ==================================================

export default function FloatingWhatsApp() {
  const pathname =
    usePathname() ?? "/";


  if (shouldHideButton(pathname)) {
    return null;
  }


  return (
    <div className={styles.container}>

      <a
        href={getWhatsAppLink()}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Chat with Mctell Customs on WhatsApp"
        className={styles.button}
      >

        {/* Accessible visual tooltip */}

        <span
          aria-hidden="true"
          className={styles.tooltip}
        >

          Chat with us

        </span>


        {/* Official WhatsApp icon */}

        <SocialIcon
          name="whatsapp"
          className={styles.icon}
        />

      </a>

    </div>
  );
}