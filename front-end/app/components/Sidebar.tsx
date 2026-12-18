"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/", label: "Dashboard" },
  { href: "/tasks", label: "Tasks" },
  { href: "/goals", label: "Goals" },
  { href: "/screen-time", label: "Screen Time" },
  { href: "/reports", label: "Reports" },
  { href: "/nofap", label: "NoFap" },
];

function linkClass(active: boolean) {
  return active
    ? "rounded-lg bg-zinc-800 p-3 text-white"
    : "rounded-lg p-3 text-zinc-400 hover:text-white";
}

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <>
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-zinc-800 bg-zinc-950 p-6 md:block">
        <Link href="/" className="text-2xl font-bold">
          DayTrack<span className="text-blue-500">.</span>
        </Link>

        <nav className="mt-12 flex flex-col gap-2">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={linkClass(pathname === link.href)}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </aside>

      <nav className="flex gap-2 overflow-x-auto border-b border-zinc-800 bg-zinc-950 p-3 md:hidden">
        {links.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={`shrink-0 text-sm ${linkClass(pathname === link.href)}`}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
