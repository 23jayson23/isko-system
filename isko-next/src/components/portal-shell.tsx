import { LogOut } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { logout } from "@/actions/auth";
import { Sidebar, type NavItem } from "./nav-links";

export function PortalShell({ items, name, role, children }: { items: NavItem[]; name: string; role: string; children: React.ReactNode }) {
  return (
    <div className="lg:flex lg:min-h-screen">
      <Sidebar
        items={items}
        header={<div className="space-y-4">
          <Link href="/" className="block w-fit rounded-2xl bg-white px-3 py-2">
            <Image src="/images/tesdalogo.png" alt="TESDA home" width={150} height={56} className="h-auto w-36" priority />
          </Link>
          <div className="flex items-center gap-3 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
            <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold-400 font-bold uppercase text-navy-900" aria-hidden>{name[0]}</span>
            <p className="min-w-0 text-white">
              <span className="block truncate text-sm font-bold">{name}</span>
              <span className="text-[11px] uppercase tracking-widest text-navy-200">{role}</span>
            </p>
          </div>
        </div>}
        footer={<form action={logout}>
          <button className="btn w-full justify-start border-white/15 text-navy-100 hover:bg-white/10"><LogOut className="size-4" aria-hidden /> Log out</button>
        </form>}
      />
      <main className="min-w-0 flex-1 px-4 py-6 sm:px-8 sm:py-10">
        <div className="rise mx-auto flex max-w-6xl flex-col gap-6">{children}</div>
      </main>
    </div>
  );
}
