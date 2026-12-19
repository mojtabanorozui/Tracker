"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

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
};

function NavIcon({ name }: { name: string }) {
  return (
    <svg
      width="21"
      height="21"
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
    <Link href="/" className="flex items-center gap-3">
      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-indigo-600 shadow-lg shadow-violet-500/20">
        <svg
          width="27"
          height="27"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="m4 14 5-5 4 4 7-8" />
          <path d="M15 5h5v5" />
        </svg>
      </div>

      <div>
        <p className="text-2xl font-bold tracking-tight text-white">
          DayTrack<span className="text-violet-400">.</span>
        </p>
        <p className="text-xs text-zinc-500">Personal workspace</p>
      </div>
    </Link>
  );
}

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 flex-col border-r border-white/5 bg-[#111117] p-5 md:flex">
        <div className="px-2 pt-3">
          <Logo />
        </div>

        <div className="mb-3 mt-12 px-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-zinc-500">
          Workspace
        </div>

        <nav className="flex flex-col gap-2">
          {links.map((link) => {
            const active = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`
                  group relative flex items-center gap-3
                  rounded-xl px-4 py-3
                  text-sm font-medium transition-all duration-200
                  ${
                    active
                      ? "bg-violet-500/15 text-violet-300"
                      : "text-zinc-400 hover:bg-white/5 hover:text-white"
                  }
                `}
              >
                {active && (
                  <span className="absolute -left-5 top-2 bottom-2 w-1 rounded-r-full bg-violet-500" />
                )}

                <NavIcon name={link.icon} />

                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Bottom Branding */}
        <div className="mt-auto rounded-2xl border border-white/5 bg-gradient-to-br from-violet-500/10 to-transparent p-4">
          <p className="text-sm font-semibold text-violet-300">
            Daily reminder
          </p>

          <p className="mt-2 text-xs leading-relaxed text-zinc-400">
            Small steps. Consistent progress.
          </p>
        </div>

        <p className="mt-4 text-center text-xs text-zinc-600">DayTrack v1.0</p>
      </aside>

      {/* Mobile Navigation */}
      <div className="border-b border-white/5 bg-[#111117] p-4 md:hidden">
        <Logo />

        <nav className="mt-4 flex gap-2 overflow-x-auto pb-1">
          {links.map((link) => {
            const active = pathname === link.href;

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`
                  flex shrink-0 items-center gap-2
                  rounded-xl px-3 py-2 text-sm
                  transition-colors
                  ${
                    active
                      ? "bg-violet-500/20 text-violet-300"
                      : "bg-zinc-900 text-zinc-400"
                  }
                `}
              >
                <NavIcon name={link.icon} />
                {link.label}
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
