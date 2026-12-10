
"use client";

import {
  useEffect,
  useRef,
  useState,
} from "react";

import Link from "next/link";
import { usePathname } from "next/navigation";

import AdminIcon from "./admin-icon";
import AdminNavigation from "./admin-navigation";

import {
  getAdminNavigation,
  getActiveNavigation,
} from "./admin-navigation-config";

function BrandIdentity({ onNavigate }) {
  return (
    <Link
      href="/admin"
      prefetch={false}
      onClick={onNavigate}
      className="flex items-center gap-3 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
    >
      <div
        aria-hidden="true"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-600 bg-slate-800 text-sm font-bold tracking-wider text-white"
      >
        MC
      </div>

      <div className="min-w-0">
        <p className="text-sm font-bold tracking-wide text-white">
          MCTELL CUSTOMS
        </p>

        <p className="mt-1 text-xs text-slate-400">
          Administration portal
        </p>
      </div>
    </Link>
  );
}

function StaffIdentity({ staff }) {
  const roleLabel =
    staff.role === "owner"
      ? "Business owner"
      : staff.role;

  const initial = (
    staff.email?.charAt(0) || "A"
  ).toUpperCase();

  return (
    <div className="rounded-xl border border-slate-700 bg-slate-800 p-3">
      <div className="flex items-center gap-3">
        <div
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-700 text-sm font-bold text-white"
        >
          {initial}
        </div>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold text-white">
            {roleLabel}
          </p>

          <p
            title={staff.email ?? ""}
            className="mt-1 truncate text-xs text-slate-400"
          >
            {staff.email ||
              "Authorized account"}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function AdminShell({
  staff,
  children,
}) {
  const pathname =
    usePathname() ?? "/admin";

  const [mobileOpen, setMobileOpen] =
    useState(false);

  const menuButtonRef = useRef(null);

  const mobileNavRef = useRef(null);

  const navigation =
    getAdminNavigation(staff.role);

  const activeHref =
    getActiveNavigation(
      pathname,
      navigation
    );

  const activeItem = navigation
    .flatMap((group) => group.items)
    .find(
      (item) => item.href === activeHref
    );

  const pageLabel =
    activeItem?.label || "Administration";

  useEffect(() => {
    if (!mobileOpen) {
      return;
    }

    mobileNavRef.current?.focus();

    function handleEscape(event) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    function handleResize() {
      if (window.innerWidth >= 1024) {
        setMobileOpen(false);
      }
    }

    window.addEventListener(
      "keydown",
      handleEscape
    );

    window.addEventListener(
      "resize",
      handleResize
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleEscape
      );

      window.removeEventListener(
        "resize",
        handleResize
      );
    };
  }, [mobileOpen]);

  function closeMobileNavigation() {
    setMobileOpen(false);
    menuButtonRef.current?.focus();
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <a
        href="#admin-main-content"
        className="sr-only z-50 rounded-lg bg-white px-4 py-3 font-semibold text-slate-900 shadow-lg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to main content
      </a>

      <div className="mx-auto flex min-h-screen max-w-[2000px]">
        {/* Desktop sidebar */}

        <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 flex-col border-r border-slate-800 bg-slate-900 text-white lg:flex">
          <div className="border-b border-slate-800 p-5">
            <BrandIdentity />
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-3 py-6">
            <AdminNavigation
              role={staff.role}
              label="Desktop administrative navigation"
            />
          </div>

          <div className="space-y-3 border-t border-slate-800 p-4">
            <StaffIdentity staff={staff} />

            <p className="px-1 text-xs leading-5 text-slate-400">
              Mctell Customs business management
            </p>
          </div>
        </aside>

        {/* Main administrative workspace */}

        <div className="min-w-0 flex-1">
          <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
            <div className="flex min-h-16 items-center justify-between gap-3 px-4 sm:px-6">
              <div className="flex min-w-0 items-center gap-3">
                <button
                  ref={menuButtonRef}
                  type="button"
                  aria-label={
                    mobileOpen
                      ? "Close administrative menu"
                      : "Open administrative menu"
                  }
                  aria-expanded={mobileOpen}
                  aria-controls="admin-mobile-navigation"
                  onClick={() =>
                    setMobileOpen(
                      (previous) => !previous
                    )
                  }
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900 lg:hidden"
                >
                  <AdminIcon
                    name={
                      mobileOpen
                        ? "close"
                        : "menu"
                    }
                  />
                </button>

                <div className="min-w-0">
                  <p className="text-xs font-medium text-slate-500">
                    Administration
                  </p>

                  <p className="truncate text-sm font-bold text-slate-900 sm:text-base">
                    {pageLabel}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <span className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 sm:inline-flex">
                  <AdminIcon
                    name="shield"
                    className="h-4 w-4"
                  />

                  Protected workspace
                </span>

                <Link
                  href="/account"
                  prefetch={false}
                  aria-label="My account"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                >
                  <AdminIcon name="user" />
                </Link>
              </div>
            </div>

            {/* Mobile navigation */}

            <div
              id="admin-mobile-navigation"
              hidden={!mobileOpen}
              className="lg:hidden"
            >
              <div
                ref={mobileNavRef}
                tabIndex={-1}
                className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-slate-700 bg-slate-900 p-4 text-white outline-none"
              >
                <div className="mb-5 flex items-center justify-between gap-3 border-b border-slate-700 pb-5">
                  <BrandIdentity
                    onNavigate={
                      closeMobileNavigation
                    }
                  />

                  <button
                    type="button"
                    onClick={
                      closeMobileNavigation
                    }
                    aria-label="Close navigation"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-slate-300 hover:bg-slate-700 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
                  >
                    <AdminIcon name="close" />
                  </button>
                </div>

                <AdminNavigation
                  role={staff.role}
                  label="Mobile administrative navigation"
                  onNavigate={
                    closeMobileNavigation
                  }
                />

                <div className="mt-6 border-t border-slate-700 pt-5">
                  <StaffIdentity staff={staff} />
                </div>
              </div>
            </div>
          </header>

          {/* Existing administrative pages */}

          <div
            id="admin-main-content"
            tabIndex={-1}
            className="min-w-0 outline-none"
          >
            {children}
          </div>

          {/* Administrative footer */}

          <footer className="border-t border-slate-200 bg-white px-4 py-5 sm:px-6">
            <div className="flex flex-col gap-2 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between">
              <p>
                Mctell Customs — Administration
              </p>

              <p>
                Authorized personnel only
              </p>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}
