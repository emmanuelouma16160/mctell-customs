
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import AdminIcon from "./admin-icon";

import {
  getAdminNavigation,
  getActiveNavigation,
} from "./admin-navigation-config";

export default function AdminNavigation({
  role,
  onNavigate,
  label = "Administrative navigation",
}) {
  const pathname =
    usePathname() ?? "/admin";

  const navigation =
    getAdminNavigation(role);

  const activeHref =
    getActiveNavigation(
      pathname,
      navigation
    );

  return (
    <nav
      aria-label={label}
      className="space-y-7"
    >
      {navigation.map((group) => (
        <section key={group.label}>
          <h2 className="mb-3 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">
            {group.label}
          </h2>

          <ul className="space-y-1">
            {group.items.map((item) => {
              const isActive =
                activeHref === item.href;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    prefetch={false}
                    onClick={onNavigate}
                    aria-current={
                      isActive
                        ? "page"
                        : undefined
                    }
                    className={`group flex min-h-11 items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                      isActive
                        ? "bg-slate-700 text-white shadow-sm"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white"
                    }`}
                  >
                    <AdminIcon
                      name={item.icon}
                      className={`h-5 w-5 shrink-0 ${
                        isActive
                          ? "text-white"
                          : "text-slate-400 group-hover:text-white"
                      }`}
                    />

                    <span className="min-w-0 flex-1">
                      {item.label}
                    </span>

                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="h-2 w-2 shrink-0 rounded-full bg-emerald-400"
                      />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </nav>
  );
}
