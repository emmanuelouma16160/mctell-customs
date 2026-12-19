"use client";

import Link from "next/link";

import {
  usePathname,
  useSearchParams,
} from "next/navigation";

import {
  Suspense,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

import {
  ArrowRight,
  ChevronDown,
  Menu,
  UserRound,
  X,
} from "lucide-react";

import {
  getWhatsAppLink,
} from "@/lib/storefront/contact-links";

import SocialIcon from
  "@/components/storefront/social-icon";


// ==================================================
// MAIN NAVIGATION LINKS
// ==================================================

const NAVIGATION_LINKS = [
  {
    label: "Home",
    href: "/",
  },

  {
    label: "Shop",
    href: "/shop",
    quick: true,
  },

  {
    label: "Special offers",
    mobileLabel: "Offers",
    href: "/shop?offers=true",
    quick: true,
  },

  {
    label: "Solar calculator",
    href: "/solar-calculator",
    highlighted: true,
  },

  {
    label: "Contact",
    href: "/contact",
    quick: true,
  },
];


// ==================================================
// MOBILE QUICK NAVIGATION
// ==================================================

const QUICK_NAVIGATION_LINKS =
  NAVIGATION_LINKS.filter(
    (link) => link.quick === true
  );


// ==================================================
// REUSABLE NAVIGATION LINK
// ==================================================

function NavigationLink({
  link,
  activeHref,
  onClick,
  mobile = false,
  quick = false,
}) {
  const isActive =
    activeHref === link.href;

  let className = [
    "mc-nav-link whitespace-nowrap",

    link.highlighted
      ? "font-bold text-[#B94700]"
      : "",

    isActive
      ? "underline underline-offset-4"
      : "",
  ].join(" ");

  if (mobile) {
    className = [
      "flex min-h-12 items-center",
      "justify-between rounded-lg",
      "px-3 py-3 text-sm font-semibold",

      isActive
        ? "bg-orange-50 text-[#B94700]"

        : link.highlighted
          ? "bg-orange-50/70 font-bold text-[#B94700] hover:bg-orange-100"

          : "text-[#10243A] hover:bg-slate-50",
    ].join(" ");
  }

  if (quick) {
    className = [
      "inline-flex min-h-11 items-center",
      "whitespace-nowrap",
      "text-xs font-semibold sm:text-sm",

      isActive
        ? "text-[#B94700] underline underline-offset-4"

        : "text-[#10243A] hover:text-[#B94700]",
    ].join(" ");
  }

  return (
    <Link
      href={link.href}
      onClick={onClick}
      aria-current={
        isActive ? "page" : undefined
      }
      className={[
        className,
        "focus-visible:outline",
        "focus-visible:outline-2",
        "focus-visible:outline-offset-2",
        "focus-visible:outline-[#143E65]",
      ].join(" ")}
    >

      {
        quick
          ? link.mobileLabel || link.label
          : link.label
      }

      {mobile && isActive && (
        <ArrowRight
          size={16}
          aria-hidden="true"
        />
      )}

    </Link>
  );
}


// ==================================================
// DYNAMIC CATEGORY LINKS
// ==================================================

function CategoryLinks({
  categories,
  activeCategory,
  onClick,
}) {
  return (
    <>

      <Link
        href="/shop"
        onClick={onClick}
        className={[
          "flex min-h-11 items-center",
          "justify-between rounded-lg",
          "bg-[#F8F6F2] px-4 py-3",
          "text-sm font-bold text-[#10243A]",
          "hover:bg-orange-50",
        ].join(" ")}
      >

        All products

        <ArrowRight
          size={16}
          aria-hidden="true"
        />

      </Link>


      {categories.map((category) => {
        const isActive =
          activeCategory === category.slug;

        return (
          <Link
            key={category.id}
            href={
              `/shop?category=${encodeURIComponent(category.slug)}`
            }
            onClick={onClick}
            aria-current={
              isActive ? "location" : undefined
            }
            className={[
              "flex min-h-11 items-center",
              "rounded-lg px-4 py-3",
              "text-sm font-medium",

              isActive
                ? "bg-orange-50 font-bold text-[#B94700]"

                : "text-slate-700 hover:bg-orange-50 hover:text-[#10243A]",
            ].join(" ")}
          >

            {category.name}

          </Link>
        );
      })}


      {categories.length === 0 && (
        <p className="px-4 py-3 text-sm text-slate-500">
          Collections are being prepared.
        </p>
      )}

    </>
  );
}


// ==================================================
// NAVIGATION INTERFACE
// ==================================================

function NavigationContent({
  categories = [],
  activeHref = "",
  activeCategory = "",
}) {
  const [mobileOpen, setMobileOpen] =
    useState(false);

  const [categoriesOpen, setCategoriesOpen] =
    useState(false);

  const desktopCategoryId = useId();

  const mobileNavigationId = useId();

  const menuButtonRef = useRef(null);

  const categoryButtonRef = useRef(null);

  const categoryContainerRef = useRef(null);

  const mobileContainerRef = useRef(null);


  function closeMenus() {
    setMobileOpen(false);

    setCategoriesOpen(false);
  }


  // ==================================================
  // ESCAPE KEY AND OUTSIDE CLICK HANDLING
  // ==================================================

  useEffect(() => {
    if (!mobileOpen && !categoriesOpen) {
      return;
    }

    function handleEscape(event) {
      if (event.key !== "Escape") {
        return;
      }

      if (categoriesOpen) {
        setCategoriesOpen(false);

        categoryButtonRef.current?.focus();
      }

      if (mobileOpen) {
        setMobileOpen(false);

        menuButtonRef.current?.focus();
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

      if (
        mobileOpen &&
        !mobileContainerRef.current?.contains(
          event.target
        )
      ) {
        setMobileOpen(false);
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


  // ==================================================
  // CLOSE MENUS WHEN SCREEN SIZE CHANGES
  // ==================================================

  useEffect(() => {
    const desktopMediaQuery =
      window.matchMedia("(min-width: 1024px)");

    function handleScreenChange() {
      setMobileOpen(false);

      setCategoriesOpen(false);
    }

    desktopMediaQuery.addEventListener(
      "change",
      handleScreenChange
    );

    return () => {
      desktopMediaQuery.removeEventListener(
        "change",
        handleScreenChange
      );
    };

  }, []);


  return (
    <div className="border-t border-slate-100 bg-white">

      {/* ==================================================
          DESKTOP NAVIGATION
          ================================================== */}

      <nav
        aria-label="Main navigation"
        className={[
          "mc-container hidden min-h-16",
          "items-center justify-between",
          "gap-3 lg:flex xl:gap-5",
        ].join(" ")}
      >

        <div className="flex min-w-0 items-center gap-3 xl:gap-7">

          {/* Desktop category dropdown */}

          <div
            ref={categoryContainerRef}
            className="relative shrink-0"
            onBlur={(event) => {
              if (
                !event.currentTarget.contains(
                  event.relatedTarget
                )
              ) {
                setCategoriesOpen(false);
              }
            }}
          >

            <button
              ref={categoryButtonRef}
              type="button"
              aria-expanded={categoriesOpen}
              aria-controls={desktopCategoryId}
              onClick={() => {
                setMobileOpen(false);

                setCategoriesOpen(
                  (current) => !current
                );
              }}
              className={[
                "inline-flex min-h-11",
                "items-center justify-between",
                "gap-3 rounded-xl",
                "bg-[#10243A] px-4 py-3",
                "whitespace-nowrap",
                "text-sm font-bold text-white",
                "transition-colors",
                "hover:bg-[#143E65]",
                "xl:min-w-52",
              ].join(" ")}
            >

              <Menu
                size={20}
                aria-hidden="true"
              />

              <span>
                All categories
              </span>

              <ChevronDown
                size={16}
                aria-hidden="true"
                className={[
                  "motion-safe:transition-transform",

                  categoriesOpen
                    ? "rotate-180"
                    : "",
                ].join(" ")}
              />

            </button>


            <div
              id={desktopCategoryId}
              hidden={!categoriesOpen}
              className={[
                "absolute left-0 top-full",
                "z-50 mt-2 w-72",
                "max-h-[60dvh] overflow-y-auto",
                "rounded-2xl border",
                "border-slate-200 bg-white",
                "p-2 shadow-xl",
              ].join(" ")}
            >

              <CategoryLinks
                categories={categories}
                activeCategory={activeCategory}
                onClick={closeMenus}
              />

            </div>

          </div>


          {/* Desktop page navigation */}

          {NAVIGATION_LINKS.map((link) => (
            <NavigationLink
              key={link.href}
              link={link}
              activeHref={activeHref}
              onClick={closeMenus}
            />
          ))}

        </div>


        {/* Desktop assistance link */}

        <a
          href={getWhatsAppLink()}
          target="_blank"
          rel="noopener noreferrer"
          className={[
            "flex min-h-11 shrink-0",
            "items-center gap-2",
            "text-sm font-semibold",
            "text-[#10243A]",
            "hover:text-[#B94700]",
          ].join(" ")}
        >

          <SocialIcon
            name="whatsapp"
            className="h-5 w-5"
          />

          <span className="sr-only xl:not-sr-only">
            Talk to our team
          </span>

        </a>

      </nav>


      {/* ==================================================
          MOBILE NAVIGATION
          ================================================== */}

      <div
        ref={mobileContainerRef}
        className="mc-container lg:hidden"
      >

        {/* Mobile navigation controls */}

        <div className="flex items-center justify-between gap-2 py-2">

          <button
            ref={menuButtonRef}
            type="button"
            aria-expanded={mobileOpen}
            aria-controls={mobileNavigationId}
            aria-label={
              mobileOpen
                ? "Close navigation"
                : "Open navigation"
            }
            onClick={() => {
              setCategoriesOpen(false);

              setMobileOpen(
                (current) => !current
              );
            }}
            className={[
              "inline-flex min-h-11 shrink-0",
              "items-center gap-2",
              "rounded-lg bg-[#10243A]",
              "px-3 text-sm font-bold",
              "text-white hover:bg-[#143E65]",
            ].join(" ")}
          >

            {mobileOpen ? (
              <X
                size={20}
                aria-hidden="true"
              />
            ) : (
              <Menu
                size={20}
                aria-hidden="true"
              />
            )}

            Menu

          </button>


          {/* Frequently used mobile destinations */}

          <nav
            aria-label="Quick navigation"
            className="flex items-center gap-3 sm:gap-5"
          >

            {QUICK_NAVIGATION_LINKS.map((link) => (
              <NavigationLink
                key={link.href}
                link={link}
                activeHref={activeHref}
                onClick={closeMenus}
                quick
              />
            ))}

          </nav>

        </div>


        {/* Expanded mobile navigation */}

        <nav
          id={mobileNavigationId}
          hidden={!mobileOpen}
          aria-label="Mobile navigation"
          className={[
            "max-h-[60dvh] overflow-y-auto",
            "overscroll-contain",
            "border-t border-slate-100",
            "bg-white pb-5 pt-3",
          ].join(" ")}
        >

          <div className="space-y-1">

            {NAVIGATION_LINKS.map((link) => (
              <NavigationLink
                key={link.href}
                link={link}
                activeHref={activeHref}
                onClick={closeMenus}
                mobile
              />
            ))}

          </div>


          {/* Mobile category collection */}

          <div className="mt-5 border-t border-slate-100 pt-5">

            <h2 className="mb-3 px-3 text-xs font-bold uppercase tracking-widest text-[#B94700]">
              Shop by category
            </h2>

            <div className="space-y-1">

              <CategoryLinks
                categories={categories}
                activeCategory={activeCategory}
                onClick={closeMenus}
              />

            </div>

          </div>


          {/* Mobile account access */}

          <Link
            href="/account"
            onClick={closeMenus}
            className={[
              "mt-5 flex min-h-12",
              "items-center gap-3",
              "rounded-xl bg-[#F8F6F2]",
              "px-4 text-sm font-bold",
              "text-[#10243A]",
              "hover:bg-orange-50",
            ].join(" ")}
          >

            <UserRound
              size={20}
              aria-hidden="true"
            />

            My account

          </Link>


          {/* Mobile customer assistance */}

          <a
            href={getWhatsAppLink()}
            target="_blank"
            rel="noopener noreferrer"
            onClick={closeMenus}
            className={[
              "mt-3 flex min-h-12",
              "items-center gap-3",
              "rounded-xl bg-[#10243A]",
              "px-4 text-sm font-bold",
              "text-white hover:bg-[#143E65]",
            ].join(" ")}
          >

            <SocialIcon
              name="whatsapp"
              className="h-5 w-5"
            />

            Talk to our team

          </a>

        </nav>

      </div>

    </div>
  );
}


// ==================================================
// ROUTE-AWARE NAVIGATION
// ==================================================

function NavigationWithRoute({
  categories,
}) {
  const pathname = usePathname();

  const searchParams = useSearchParams();

  const isOffersPage =
    pathname === "/shop" &&
    searchParams?.get("offers") === "true";

  const activeCategory =
    pathname === "/shop"
      ? searchParams?.get("category") || ""
      : "";

  let activeHref = "";

  if (pathname === "/") {
    activeHref = "/";

  } else if (isOffersPage) {
    activeHref = "/shop?offers=true";

  } else if (pathname === "/shop") {
    activeHref = "/shop";

  } else if (
    pathname === "/solar-calculator"
  ) {
    activeHref = "/solar-calculator";

  } else if (pathname === "/contact") {
    activeHref = "/contact";
  }

  return (
    <NavigationContent
      key={
        `${pathname || ""}:${searchParams?.toString() || ""}`
      }
      categories={categories}
      activeHref={activeHref}
      activeCategory={activeCategory}
    />
  );
}


// ==================================================
// MAIN NAVIGATION EXPORT
// ==================================================

export default function StorefrontNavigation({
  categories = [],
}) {
  return (
    <Suspense
      fallback={
        <NavigationContent
          categories={categories}
        />
      }
    >

      <NavigationWithRoute
        categories={categories}
      />

    </Suspense>
  );
}