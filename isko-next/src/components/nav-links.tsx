"use client";

import { BookOpen, ChartColumn, FileText, GraduationCap, History, LayoutDashboard, Megaphone, Menu, MessagesSquare, Settings, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Brand } from "./brand";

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
    <nav aria-label="Portal">
      <p className="px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-navy-200/50">Menu</p>
      <div className="mt-2 flex flex-col gap-1">
        {items.map(({ href, label, icon }) => {
          const Icon = ICONS[icon ?? "home"];
          return (
            <Link key={href} href={href} onClick={onNavigate} aria-current={isActive(path, href) ? "page" : undefined}
              className="group relative flex items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-semibold text-navy-100/80 transition duration-200 hover:bg-white/[0.06] hover:text-white aria-[current=page]:bg-linear-to-r aria-[current=page]:from-white/[0.14] aria-[current=page]:to-white/[0.04] aria-[current=page]:text-white aria-[current=page]:shadow-[inset_0_1px_0_rgb(255_255_255/0.08)] aria-[current=page]:ring-1 aria-[current=page]:ring-white/10">
              <span aria-hidden className="absolute -left-4 top-1/2 h-6 w-1 -translate-y-1/2 scale-y-0 rounded-r-full bg-gold-400 transition-transform duration-300 group-aria-[current=page]:scale-y-100" />
              <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-white/[0.04] text-navy-200 ring-1 ring-white/[0.06] transition group-hover:text-white group-aria-[current=page]:bg-linear-to-br group-aria-[current=page]:from-gold-300 group-aria-[current=page]:to-gold-500 group-aria-[current=page]:text-navy-900 group-aria-[current=page]:shadow-md group-aria-[current=page]:shadow-gold-500/25 group-aria-[current=page]:ring-0">
                <Icon className="size-4" aria-hidden />
              </span>
              {label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

/** Fixed sidebar on wide screens; a slide-out menu on phones. */
export function Sidebar({ items, header, footer }: { items: NavItem[]; header: React.ReactNode; footer: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className="no-print sticky top-0 z-30 flex items-center justify-between border-b border-white/10 bg-navy-900/95 px-4 py-3 backdrop-blur lg:hidden">
        <Brand compact />
        <button type="button" className="btn border-white/15 bg-white/5 px-3 text-white hover:bg-white/10" aria-expanded={open} onClick={() => setOpen(true)}>
          <Menu className="size-5" aria-hidden /> Menu
        </button>
      </div>
      {open && <button type="button" aria-label="Close menu" className="fixed inset-0 z-40 bg-navy-900/60 backdrop-blur-sm lg:hidden" onClick={() => setOpen(false)} />}
      <aside onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
        className={`no-print ${open ? "visible translate-x-0" : "invisible -translate-x-full"} fixed inset-y-0 left-0 z-50 isolate flex w-72 flex-col gap-6 overflow-y-auto overflow-x-hidden [scrollbar-width:none] [&::-webkit-scrollbar]:hidden border-r border-white/5 bg-navy-900 p-4 shadow-2xl transition-all duration-300 lg:visible lg:sticky lg:top-0 lg:h-screen lg:w-[17rem] lg:shrink-0 lg:translate-x-0 lg:shadow-none`}>
        {/* Depth: soft glows and a faint grid behind the content. */}
        {/* Clipped in their own layer so the glows never make the sidebar scroll. */}
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute inset-0 bg-linear-to-b from-navy-800 via-navy-900 to-navy-900" />
          <div className="absolute -left-20 -top-24 size-72 rounded-full bg-gold-400/10 blur-3xl" />
          <div className="absolute -bottom-24 -right-24 size-72 rounded-full bg-navy-600/40 blur-3xl" />
          <div className="absolute inset-0 bg-[radial-gradient(rgb(255_255_255/0.05)_1px,transparent_1px)] [background-size:18px_18px] [mask-image:linear-gradient(to_bottom,black,transparent_40%)]" />
        </div>
        <button type="button" className="btn self-end border-white/15 bg-white/5 px-3 text-white lg:hidden" onClick={() => setOpen(false)}>
          <X className="size-4" aria-hidden /> Close
        </button>
        {header}
        <SideNav items={items} onNavigate={() => setOpen(false)} />
        <div className="mt-auto">{footer}</div>
      </aside>
    </>
  );
}
