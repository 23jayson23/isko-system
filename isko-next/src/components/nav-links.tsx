"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

export type NavItem = { href: string; label: string };

const isActive = (path: string, href: string) =>
  path === href || (!["/", "/admin", "/dashboard"].includes(href) && path.startsWith(`${href}/`));

export function TopNav({ items, children }: { items: NavItem[]; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" className="btn-outline lg:hidden" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>
        {open ? "Close" : "Menu"}
      </button>
      <nav id="site-menu" className={`${open ? "flex" : "hidden"} w-full flex-col gap-1 pb-3 lg:flex lg:w-auto lg:flex-row lg:items-center lg:pb-0`}>
        {items.map(({ href, label }) => (
          <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={isActive(path, href) ? "page" : undefined}
            className="rounded-full px-3 py-2 text-sm font-semibold text-slate-600 hover:bg-navy-50 hover:text-navy-700 aria-[current=page]:bg-navy-50 aria-[current=page]:text-navy-700">
            {label}
          </Link>
        ))}
        <div className="mt-2 flex gap-2 lg:ml-3 lg:mt-0" onClick={() => setOpen(false)}>{children}</div>
      </nav>
    </>
  );
}

export function SideNav({ items }: { items: NavItem[] }) {
  const path = usePathname();
  return (
    <nav className="flex gap-1 overflow-x-auto lg:flex-col">
      {items.map(({ href, label }) => (
        <Link key={href} href={href} aria-current={isActive(path, href) ? "page" : undefined}
          className="whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-semibold text-navy-100 hover:bg-white/10 aria-[current=page]:bg-gold-400 aria-[current=page]:text-navy-900">
          {label}
        </Link>
      ))}
    </nav>
  );
}
