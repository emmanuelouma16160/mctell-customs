
"use client";

import Link from "next/link";

import {
  usePathname,
} from "next/navigation";

import {
  useRef,
  useState,
  useEffect,
} from "react";

import {
  ChevronDown,
  Menu,
  X,
  UserRound,
} from "lucide-react";

import {
  getWhatsAppLink,
} from "@/lib/storefront/contact-links";

import SocialIcon from
  "@/components/storefront/social-icon";

const links = [
  {
    label: "Home",
    href: "/",
  },
  {
    label: "Shop",
    href: "/shop",
  },
  {
    label: "Offers",
    href: "/shop?offers=true",
  },
  {
    label: "Contact",
    href: "/contact",
  },
];

export default function StorefrontNavigation({
  categories = [],
}) {
  const pathname = usePathname();

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const [categoriesOpen, setCategoriesOpen] =
    useState(false);

  const menuButtonRef = useRef(null);

  const categoryButtonRef = useRef(null);

  const categoryContainerRef = useRef(null);

  function isActive(href) {
    if (href.includes("?")) {
      return false;
    }

    if (href === "/") {
      return pathname === "/";
    }

    return (
      pathname === href ||
      pathname?.startsWith(`${href}/`)
    );
  }

  function closeMenus() {
    setMobileOpen(false);
    setCategoriesOpen(false);
  }

  useEffect(() => {
    function handleEscape(event) {
      if (event.key !== "Escape") {
        return;
      }

      if (mobileOpen) {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }

      if (categoriesOpen) {
        setCategoriesOpen(false);
        categoryButtonRef.current?.focus();
      }
    }

    function handleOutsideClick(event) {
      if (
        categoriesOpen &&
        !categoryContainerRef.current?.contains(
          event.target
        )
      ) {
        setCategoriesOpen(false);
      }
    }

    window.addEventListener(
      "keydown",
      handleEscape
    );

    document.addEventListener(
      "pointerdown",
      handleOutsideClick
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleEscape
      );

      document.removeEventListener(
        "pointerdown",
        handleOutsideClick
      );
    };
  }, [mobileOpen, categoriesOpen]);

  return (
    <div className="border-t border-slate-100">

      {/* Desktop navigation */}

      <nav
        aria-label="Main navigation"
        className="mc-container hidden items-center justify-between gap-6 lg:flex"
      >
        <div className="flex items-center gap-8">

          {links.slice(0, 2).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="mc-nav-link"
              aria-current={
                isActive(link.href)
                  ? "page"
                  : undefined
              }
              onClick={closeMenus}
            >
              {link.label}
            </Link>
          ))}

          <div
            ref={categoryContainerRef}
            className="relative"
          >
            <button
              ref={categoryButtonRef}
              type="button"
              aria-expanded={categoriesOpen}
              aria-controls="desktop-categories"
              onClick={() =>
                setCategoriesOpen(
                  (current) => !current
                )
              }
              className="mc-nav-link gap-1"
            >
              Categories

              <ChevronDown
                size={15}
                aria-hidden="true"
                className={[
                  "motion-safe:transition-transform",
                  categoriesOpen
                    ? "rotate-180"
                    : "",
                ].join(" ")}
              />
            </button>

            {categoriesOpen && (
              <div
                id="desktop-categories"
                className="absolute left-0 top-full z-40 w-72 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl"
              >
                <Link
                  href="/shop"
                  onClick={closeMenus}
                  className="block rounded-xl px-4 py-3 text-sm font-bold text-[#10243A] hover:bg-orange-50"
                >
                  All products
                </Link>

                {categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/shop?category=${encodeURIComponent(category.slug)}`}
                    onClick={closeMenus}
                    className="block rounded-xl px-4 py-3 text-sm text-slate-700 hover:bg-orange-50 hover:text-[#10243A]"
                  >
                    {category.name}
                  </Link>
                ))}

                {categories.length === 0 && (
                  <p className="px-4 py-3 text-sm text-slate-500">
                    Collections coming soon.
                  </p>
                )}
              </div>
            )}
          </div>

          {links.slice(2).map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="mc-nav-link"
              aria-current={
                isActive(link.href)
                  ? "page"
                  : undefined
              }
              onClick={closeMenus}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <a
          href={getWhatsAppLink()}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 items-center gap-2 text-sm font-semibold text-[#10243A] hover:text-[#B94700]"
        >
          <SocialIcon name="whatsapp" />
          Talk to our team
        </a>
      </nav>

      {/* Mobile navigation */}

      <div className="mc-container flex items-center justify-between py-2 lg:hidden">
        <button
          ref={menuButtonRef}
          type="button"
          aria-expanded={mobileOpen}
          aria-controls="mobile-navigation"
          aria-label={
            mobileOpen
              ? "Close navigation"
              : "Open navigation"
          }
          onClick={() =>
            setMobileOpen(
              (current) => !current
            )
          }
          className="inline-flex min-h-11 items-center gap-2 rounded-xl px-2 text-sm font-bold text-[#10243A] hover:bg-orange-50"
        >
          {mobileOpen ? (
            <X size={23} aria-hidden="true" />
          ) : (
            <Menu size={23} aria-hidden="true" />
          )}

          Menu
        </button>

        <Link
          href="/shop"
          className="text-sm font-bold text-[#B94700]"
        >
          Browse products
        </Link>
      </div>

      {mobileOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="mc-container max-h-[55dvh] overflow-y-auto border-t border-slate-100 bg-white pb-5 lg:hidden"
        >
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={closeMenus}
              aria-current={
                isActive(link.href)
                  ? "page"
                  : undefined
              }
              className="block border-b border-slate-100 px-2 py-4 text-sm font-semibold text-[#10243A]"
            >
              {link.label}
            </Link>
          ))}

          <p className="mb-2 mt-5 text-xs font-bold uppercase tracking-widest text-[#B94700]">
            Categories
          </p>

          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/shop?category=${encodeURIComponent(category.slug)}`}
              onClick={closeMenus}
              className="block px-2 py-3 text-sm text-slate-700"
            >
              {category.name}
            </Link>
          ))}

          <Link
            href="/account"
            onClick={closeMenus}
            className="mt-4 flex min-h-11 items-center gap-2 rounded-xl bg-[#F8F6F2] px-4 text-sm font-semibold"
          >
            <UserRound
              size={19}
              aria-hidden="true"
            />

            My account
          </Link>
        </nav>
      )}

    </div>
  );
}
