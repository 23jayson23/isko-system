import { LogOut } from "lucide-react";
import { logout } from "@/actions/auth";
import { Brand } from "./brand";
import { Sidebar, type NavItem } from "./nav-links";

export function PortalShell({ items, name, role, children }: { items: NavItem[]; name: string; role: string; children: React.ReactNode }) {
  return (
    <div className="lg:flex lg:min-h-screen">
      <Sidebar
        items={items}
        header={<div className="space-y-5">
          <div className="px-1 pt-1"><Brand /></div>
          <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-white/[0.10] to-white/[0.03] p-3.5 ring-1 ring-white/10 backdrop-blur">
            <div aria-hidden className="absolute -right-8 -top-8 size-24 rounded-full bg-gold-400/15 blur-2xl" />
            <div className="relative flex items-center gap-3">
              <span className="relative shrink-0" aria-hidden>
                <span className="grid size-11 place-items-center rounded-full bg-linear-to-br from-gold-300 to-gold-500 text-base font-extrabold uppercase text-navy-900 shadow-md shadow-gold-500/30 ring-2 ring-white/20">{name[0]}</span>
                <span className="absolute -bottom-0.5 -right-0.5 size-3 rounded-full bg-emerald-400 ring-2 ring-navy-800" />
              </span>
              <p className="min-w-0 text-white">
                <span className="block truncate text-sm font-bold">{name}</span>
                <span className="mt-0.5 inline-block rounded-full bg-gold-400/15 px-2 py-0.5 text-[10px] font-bold uppercase tracking-widest text-gold-300 ring-1 ring-gold-400/20">{role}</span>
              </p>
            </div>
          </div>
        </div>}
        footer={<form action={logout} className="border-t border-white/10 pt-4">
          <button className="group flex w-full cursor-pointer items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-semibold text-navy-100/80 transition hover:bg-red-500/10 hover:text-red-200">
            <span className="grid size-8 place-items-center rounded-lg bg-white/[0.04] ring-1 ring-white/[0.06] transition group-hover:bg-red-500/15 group-hover:ring-red-400/20">
              <LogOut className="size-4" aria-hidden />
            </span>
            Log out
          </button>
        </form>}
      />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-10">
        <div className="rise mx-auto flex max-w-6xl flex-col gap-6">{children}</div>
      </main>
    </div>
  );
}
