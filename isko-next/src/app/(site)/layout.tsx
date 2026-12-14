import Image from "next/image";
import Link from "next/link";
import { unstable_rethrow } from "next/navigation";
import { TopNav } from "@/components/nav-links";
import { getUser } from "@/lib/auth";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/announcements", label: "Announcements" },
  { href: "/programs", label: "Programs" },
  { href: "/forum", label: "Forum" },
  { href: "/apply", label: "Apply" },
  { href: "/about", label: "About us" },
];

const FOOTER_LINKS = [
  ["TESDA website", "https://www.tesda.gov.ph"],
  ["TESDA Online Program", "https://e-tesda.gov.ph/"],
  ["BSRS account", "https://bsrs.tesda.gov.ph/login"],
  ["List of TESDA courses", "https://car.tesda.gov.ph/tesdacar/list-of-tesda-courses/"],
];

const PARTNERS = [
  ["dole.png", "Department of Labor and Employment"],
  ["bagong-pilipinas.png", "Bagong Pilipinas"],
  ["transparency-seal.png", "Transparency Seal"],
  ["tuv-sud.png", "TÜV SÜD"],
  ["foi.jpg", "Freedom of Information"],
];

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  // If the session cannot be checked, show the public header instead of an error page.
  const user = await getUser().catch((error) => {
    unstable_rethrow(error); // Next's own signals, such as reading cookies during a build.
    console.error(error);
    return null;
  });
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#content" className="sr-only focus:not-sr-only focus:p-3">Skip to content</a>
      <header className="sticky top-0 z-30 border-b border-slate-200/70 bg-white/85 backdrop-blur-xl">
        <div className="shell flex flex-wrap items-center justify-between gap-3 py-3">
          <Link href="/"><Image src="/images/tesdalogo.png" alt="TESDA home" width={150} height={56} className="h-auto w-32" priority /></Link>
          <TopNav items={NAV}>
            {user ? (
              <Link href={user.role === "admin" ? "/admin" : "/dashboard"} className="btn-primary">My dashboard</Link>
            ) : (
              <>
                <Link href="/login" className="btn-outline">Log in</Link>
                <Link href="/register" className="btn-primary">Sign up</Link>
              </>
            )}
          </TopNav>
        </div>
      </header>

      <main id="content" className="flex-1">{children}</main>

      <section className="shell mt-20 text-center" aria-label="Partners">
        <p className="font-label text-sm tracking-widest text-slate-500">Powered by</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-8 opacity-70">
          {PARTNERS.map(([file, name]) => (
            <Image key={file} src={`/images/${file}`} alt={name} width={80} height={80} className="h-16 w-20 object-contain" />
          ))}
        </div>
      </section>

      <footer className="mt-12 border-t-4 border-gold-400 bg-navy-900 text-sm text-navy-200">
        <div className="shell grid gap-10 py-14 sm:grid-cols-3">
          <div>
            <p className="font-display text-2xl text-white">TESDA</p>
            <p className="mt-2">Technical Education and Skills Development Authority</p>
          </div>
          <div className="space-y-2">
            <p className="font-bold text-gold-400">Contact</p>
            <p><a className="hover:underline" href="tel:88877777">8887-7777</a></p>
            <p><a className="hover:underline" href="mailto:contactcenter@tesda.gov.ph">contactcenter@tesda.gov.ph</a></p>
            <p>0917-479-4370 (text only)</p>
          </div>
          <div className="space-y-2">
            <p className="font-bold text-gold-400">Useful links</p>
            {FOOTER_LINKS.map(([label, href]) => <p key={href}><a className="hover:underline" href={href} target="_blank" rel="noreferrer">{label}</a></p>)}
          </div>
        </div>
        <p className="border-t border-white/10 py-4 text-center font-label">© {new Date().getFullYear()} TESDA Guiguinto. All rights reserved.</p>
      </footer>
    </div>
  );
}
