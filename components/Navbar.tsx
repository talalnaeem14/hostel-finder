"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { useShortlist } from "@/components/ShortlistProvider";

interface NavItem {
  href: string;
  label: string;
}

const items: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/hostels", label: "Hostels" },
  { href: "/shortlist", label: "Shortlist" },
  { href: "/visit-request", label: "Request a Visit" },
  { href: "/about", label: "About" },
];

export default function Navbar({ authSlot }: { authSlot?: ReactNode }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const { count } = useShortlist();

  const linkClass = (href: string) =>
    `block rounded-md px-3 py-2 text-sm font-medium transition ${
      pathname === href
        ? "bg-indigo-600 text-white"
        : "text-slate-700 hover:bg-slate-200"
    }`;

  const renderLabel = (item: NavItem) => (
    <>
      {item.label}
      {item.href === "/shortlist" && count > 0 && (
        <span className="ml-1 rounded-full bg-red-500 px-2 py-0.5 text-xs text-white">
          {count}
        </span>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
        <Link href="/" className="text-xl font-bold text-indigo-600">
          HostelHub
        </Link>

        <button
          className="rounded-md border px-3 py-1 md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? "✕" : "☰"}
        </button>

        <div className="hidden items-center gap-4 md:flex">
          <ul className="flex gap-1">
            {items.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className={linkClass(item.href)}>
                  {renderLabel(item)}
                </Link>
              </li>
            ))}
          </ul>
          <div className="text-sm font-medium text-slate-700">{authSlot}</div>
        </div>
      </nav>

      {open && (
        <div className="border-t px-4 py-2 md:hidden">
          <ul className="space-y-1">
            {items.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={linkClass(item.href)}
                  onClick={() => setOpen(false)}
                >
                  {renderLabel(item)}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-2 border-t pt-2 text-sm font-medium text-slate-700">
            {authSlot}
          </div>
        </div>
      )}
    </header>
  );
}