"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { useState } from "react";
import { supabase } from "../lib/supabase";

const links = [
  { href: "/", label: "Dashboard", icon: "dashboard" },
  { href: "/tasks", label: "Tasks", icon: "tasks" },
  { href: "/goals", label: "Goals", icon: "goals" },
  { href: "/screen-time", label: "Screen Time", icon: "timer" },
  { href: "/reports", label: "Reports", icon: "reports" },
  { href: "/nofap", label: "NoFap", icon: "flame" },
];

const icons: Record<string, ReactNode> = {
  dashboard: (
    <>
      <rect x="3" y="3" width="7" height="7" rx="1.5" />
      <rect x="14" y="3" width="7" height="7" rx="1.5" />
      <rect x="3" y="14" width="7" height="7" rx="1.5" />
      <rect x="14" y="14" width="7" height="7" rx="1.5" />
    </>
  ),
  tasks: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <path d="m8 12 3 3 5-6" />
    </>
  ),
  goals: (
    <>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1" />
    </>
  ),
  timer: (
    <>
      <circle cx="12" cy="14" r="8" />
      <path d="M9 2h6M12 6v3M12 14l3-3" />
    </>
  ),
  reports: (
    <>
      <path d="M3 3v18h18" />
      <path d="M8 16v-5M13 16V6M18 16V9" />
    </>
  ),
  flame: (
    <path d="M12 22c-5 0-8-3-8-7 0-4 3-7 6-10 0 4 2 5 3 6 2-2 3-5 3-8 4 4 5 8 5 12 0 4-4 7-9 7Z" />
  ),
  logout: (
    <>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <path d="m16 17 5-5-5-5" />
      <path d="M21 12H9" />
    </>
  ),
};

function NavIcon({ name }: { name: string }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
      aria-hidden="true"
    >
      {icons[name]}
    </svg>
  );
}

function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-violet-400/20 bg-gradient-to-br from-violet-500 to-violet-700 shadow-lg shadow-violet-600/20 transition-all duration-300 group-hover:shadow-violet-500/40">
        <svg
          width="25"
          height="25"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="m4 14 5-5 4 4 7-8" />
          <path d="M15 5h5v5" />
        </svg>
      </div>

      <div>
        <p className="text-[23px] font-bold tracking-tight text-white">
          DayTrack<span className="text-violet-400">.</span>
        </p>
        <p className="text-[11px] font-medium tracking-wide text-zinc-500">
          PERSONAL WORKSPACE
        </p>
      </div>
    </Link>
  );
}

function isLinkActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  async function handleLogout() {
    setLoggingOut(true);
    setLogoutError("");

    try {
      const { error } = await supabase.auth.signOut({
        scope: "local",
      });

      if (error) throw error;

      router.replace("/login");
      router.refresh();
    } catch (err) {
      setLogoutError(
        err instanceof Error ? err.message : "Logout failed. Try again.",
      );
      setLoggingOut(false);
    }
  }

  return (
    <>
      {/* Desktop edge trigger */}
      <button
        type="button"
        aria-label="Open sidebar"
        onMouseEnter={() => setSidebarOpen(true)}
        onFocus={() => setSidebarOpen(true)}
        className="fixed inset-y-0 left-0 z-[60] hidden w-3 cursor-e-resize md:block"
      />

      {/* Desktop sidebar */}
      <aside
        onMouseLeave={() => setSidebarOpen(false)}
        className={`
          fixed inset-y-0 left-0 z-50 hidden
          w-64 flex-col border-r border-white/[0.06]
          bg-[#101019] px-5 py-6
          shadow-2xl shadow-black/30
          transition-transform duration-300 ease-in-out
          md:flex
          ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        <div className="px-1">
          <Logo />
        </div>

        <div className="mb-3 mt-12 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-600">
          Workspace
        </div>

        <nav className="flex flex-col gap-1.5">
          {links.map((link) => {
            const active = isLinkActive(pathname, link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`
                  group relative flex items-center gap-3
                  rounded-xl border px-3.5 py-3
                  text-[13px] font-medium
                  transition-all duration-200
                  ${
                    active
                      ? "border-violet-500/15 bg-violet-500/[0.12] text-violet-300 shadow-[inset_0_0_20px_rgba(139,92,246,0.04)]"
                      : "border-transparent text-zinc-400 hover:border-white/[0.04] hover:bg-white/[0.04] hover:text-zinc-100"
                  }
                `}
              >
                {active && (
                  <span className="absolute -left-[21px] top-2 bottom-2 w-[3px] rounded-r-full bg-violet-400 shadow-[0_0_12px_rgba(167,139,250,0.7)]" />
                )}

                <span
                  className={`transition-colors ${
                    active
                      ? "text-violet-400"
                      : "text-zinc-500 group-hover:text-zinc-200"
                  }`}
                >
                  <NavIcon name={link.icon} />
                </span>

                <span>{link.label}</span>

                {active && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-violet-400 shadow-[0_0_8px_rgba(167,139,250,0.8)]" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto">
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="mb-4 flex w-full items-center gap-3 rounded-xl border border-red-500/10 bg-red-500/[0.05] px-3.5 py-3 text-[13px] font-medium text-red-400 transition-all hover:bg-red-500/15 hover:text-red-300 disabled:opacity-50"
          >
            <NavIcon name="logout" />
            {loggingOut ? "Logging out..." : "Logout"}
          </button>

          {logoutError && (
            <p role="alert" className="mb-3 text-xs text-red-400">
              {logoutError}
            </p>
          )}

          <div className="rounded-2xl border border-violet-500/15 bg-gradient-to-br from-violet-500/[0.12] via-violet-500/[0.05] to-transparent p-4">
            <div className="mb-3 flex h-8 w-8 items-center justify-center rounded-lg bg-violet-500/15 text-violet-300">
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M12 3v2M12 19v2M3 12h2M19 12h2" />
                <circle cx="12" cy="12" r="7" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </div>

            <p className="text-sm font-semibold text-zinc-100">
              Stay consistent.
            </p>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
              Small steps every day lead to meaningful progress.
            </p>
          </div>

          <div className="mt-5 border-t border-white/[0.06] pt-4 text-center">
            <p className="text-[10px] font-medium tracking-wider text-zinc-600">
              DAYTRACK <span className="text-violet-500">•</span> VERSION 1.0
            </p>
          </div>
        </div>
      </aside>

      {/* Mobile navigation stays visible */}
      <div className="border-b border-white/[0.06] bg-[#101019] px-4 py-4 md:hidden">
        <Logo />

        <nav className="mt-5 flex gap-2 overflow-x-auto pb-1">
          {links.map((link) => {
            const active = isLinkActive(pathname, link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`
                  flex shrink-0 items-center gap-2
                  rounded-xl border px-3 py-2.5
                  text-xs font-medium transition-all
                  ${
                    active
                      ? "border-violet-500/20 bg-violet-500/[0.13] text-violet-300"
                      : "border-white/[0.04] bg-white/[0.03] text-zinc-400 hover:bg-white/[0.07] hover:text-white"
                  }
                `}
              >
                <span className={active ? "text-violet-400" : "text-zinc-500"}>
                  <NavIcon name={link.icon} />
                </span>
                {link.label}
              </Link>
            );
          })}

          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex shrink-0 items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-xs font-medium text-red-400 transition hover:bg-red-500/20 disabled:opacity-50"
          >
            <NavIcon name="logout" />
            {loggingOut ? "Logging out..." : "Logout"}
          </button>
        </nav>

        {logoutError && (
          <p role="alert" className="mt-2 text-xs text-red-400">
            {logoutError}
          </p>
        )}
      </div>
    </>
  );
}
