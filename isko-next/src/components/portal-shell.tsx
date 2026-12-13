import Image from "next/image";
import Link from "next/link";
import { logout } from "@/actions/auth";
import { SideNav, type NavItem } from "./nav-links";

export function PortalShell({ items, name, role, children }: { items: NavItem[]; name: string; role: string; children: React.ReactNode }) {
  return (
    <div className="lg:flex lg:min-h-screen">
      <aside className="no-print flex shrink-0 flex-col gap-4 bg-navy-700 p-4 lg:sticky lg:top-0 lg:h-screen lg:w-64">
        <Link href="/" className="self-start rounded-xl bg-white px-3 py-2">
          <Image src="/images/tesdalogo.png" alt="TESDA home" width={150} height={56} className="h-auto w-36" priority />
        </Link>
        <p className="border-l-4 border-gold-400 pl-3 text-white">
          <span className="block font-bold break-all">{name}</span>
          <span className="text-xs uppercase tracking-widest text-navy-100">{role}</span>
        </p>
        <SideNav items={items} />
        <form action={logout} className="lg:mt-auto">
          <button className="btn w-full border-white/30 text-white hover:bg-white/10">Log out</button>
        </form>
      </aside>
      <main className="min-w-0 flex-1 p-4 sm:p-8">
        <div className="mx-auto flex max-w-6xl flex-col gap-6">{children}</div>
      </main>
    </div>
  );
}
