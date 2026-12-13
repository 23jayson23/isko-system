"use client";

import { BookOpen, ChartColumn, FileText, GraduationCap, History, LayoutDashboard, Megaphone, Menu, MessagesSquare, Settings, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const ICONS = {
  home: LayoutDashboard, programs: BookOpen, forum: MessagesSquare, settings: Settings, applications: FileText,
  scholars: GraduationCap, reports: ChartColumn, announcements: Megaphone, activity: History,
};

export type NavItem = { href: string; label: string; icon?: keyof typeof ICONS };

const isActive = (path: string, href: string) =>
  path === href || (!["/", "/admin", "/dashboard"].includes(href) && path.startsWith(`${href}/`));

export function TopNav({ items, children }: { items: NavItem[]; children: React.ReactNode }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const Icon = open ? X : Menu;
  return (
    <>
      <button type="button" className="btn-outline px-3 lg:hidden" aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen(!open)}>
        <Icon className="size-5" aria-hidden /> Menu
      </button>
      <nav id="site-menu" className={`${open ? "flex" : "hidden"} w-full flex-col gap-1 pb-2 lg:flex lg:w-auto lg:flex-row lg:items-center lg:pb-0`}>
        {items.map(({ href, label }) => (
          <Link key={href} href={href} onClick={() => setOpen(false)} aria-current={isActive(path, href) ? "page" : undefined}
            className="relative rounded-xl px-3.5 py-2 text-sm font-semibold text-slate-600 transition hover:bg-navy-50 hover:text-navy-900 aria-[current=page]:text-navy-900 aria-[current=page]:after:absolute aria-[current=page]:after:inset-x-3.5 aria-[current=page]:after:-bottom-0.5 aria-[current=page]:after:h-0.5 aria-[current=page]:after:rounded-full aria-[current=page]:after:bg-gold-400">
            {label}
          </Link>
        ))}
        <div className="mt-2 flex gap-2 lg:ml-4 lg:mt-0" onClick={() => setOpen(false)}>{children}</div>
      </nav>
    </>
  );
}

function SideNav({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <nav className="flex flex-col gap-1">
      {items.map(({ href, label, icon }) => {
        const Icon = ICONS[icon ?? "home"];
        return (
          <Link key={href} href={href} onClick={onNavigate} aria-current={isActive(path, href) ? "page" : undefined}
            className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold text-navy-100/90 transition hover:bg-white/10 hover:text-white aria-[current=page]:bg-white aria-[current=page]:text-navy-900 aria-[current=page]:shadow-lg">
            <Icon className="size-[18px] shrink-0" aria-hidden />{label}
          </Link>
        );
      })}
    </nav>
  );
}

/** Fixed sidebar on wide screens; a slide-out menu on phones. */
export function Sidebar({ items, header, footer }: { items: NavItem[]; header: React.ReactNode; footer: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="no-print sticky top-0 z-30 flex items-center justify-between bg-navy-900 px-4 py-3 lg:hidden">
        <span className="font-display text-white">TESDA</span>
        <button type="button" className="btn border-white/20 px-3 text-white" aria-expanded={open} onClick={() => setOpen(true)}>
          <Menu className="size-5" aria-hidden /> Menu
        </button>
      </div>
      {open && <button type="button" aria-label="Close menu" className="fixed inset-0 z-40 bg-navy-900/60 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />}
      <aside onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        className={`no-print ${open ? "visible translate-x-0" : "invisible -translate-x-full"} fixed inset-y-0 left-0 z-50 flex w-72 flex-col gap-5 overflow-y-auto bg-linear-to-b from-navy-800 to-navy-900 p-4 transition-all duration-300 lg:visible lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0 lg:translate-x-0`}>
        <button type="button" className="btn self-end border-white/20 px-3 text-white lg:hidden" onClick={() => setOpen(false)}>
          <X className="size-4" aria-hidden /> Close
        </button>
        {header}
        <SideNav items={items} onNavigate={() => setOpen(false)} />
        <div className="mt-auto">{footer}</div>
      </aside>
    </>
  );
}
