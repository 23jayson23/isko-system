import { ArrowLeft, FileCheck2, ShieldCheck, Smartphone, TrendingUp } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const BENEFITS = [
  [FileCheck2, "Apply online in minutes", "A short four-step form, no lines and no paper."],
  [Smartphone, "Upload from your phone", "Send your requirements as photos or PDFs."],
  [TrendingUp, "Track until payout", "See every step from submission to release."],
] as const;

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen bg-[#f6f8fb] lg:grid-cols-[1.1fr_1fr]">
      {/* Brand panel */}
      <aside className="relative isolate hidden overflow-hidden bg-navy-900 lg:flex lg:flex-col">
        <div aria-hidden className="absolute inset-0 -z-20 bg-[url(/images/bghead.jpg)] bg-cover bg-center opacity-40 mix-blend-luminosity" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-linear-to-br from-navy-700/95 via-navy-800/95 to-navy-900" />
        <div aria-hidden className="absolute -right-32 -top-32 -z-10 size-[28rem] rounded-full bg-gold-400/20 blur-3xl" />
        <div aria-hidden className="absolute -bottom-40 -left-24 -z-10 size-[26rem] rounded-full bg-navy-600/60 blur-3xl" />
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(rgb(255_255_255/0.06)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:linear-gradient(to_bottom,black,transparent_85%)]" />

        <div className="flex flex-1 flex-col justify-between p-12 xl:p-16">
          <Link href="/" className="w-fit rounded-2xl bg-white px-4 py-2.5 shadow-lg shadow-black/20">
            <Image src="/images/tesdalogo.png" alt="TESDA home" width={150} height={56} className="h-auto w-36" priority />
          </Link>

          <div className="max-w-lg">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-gold-300 ring-1 ring-white/15 backdrop-blur">
              <span className="size-1.5 rounded-full bg-gold-300" aria-hidden />Scholarship portal
            </p>
            <h2 className="mt-6 font-display text-4xl font-normal leading-[1.15] text-white xl:text-5xl">
              Skills for work,<br /><span className="text-gold-400">fully funded.</span>
            </h2>
            <p className="mt-5 max-w-md text-base leading-7 text-navy-100/80">
              Apply for TESDA scholarships, send your requirements and follow your application in one place.
            </p>

            <ul className="mt-10 space-y-3">
              {BENEFITS.map(([Icon, title, body]) => (
                <li key={title} className="flex items-center gap-4 rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10 backdrop-blur-sm">
                  <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-linear-to-br from-gold-300 to-gold-500 text-navy-900 shadow-md shadow-gold-500/20">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-white">{title}</span>
                    <span className="block text-sm text-navy-100/70">{body}</span>
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <p className="flex items-center gap-2 text-xs text-navy-100/60">
            <ShieldCheck className="size-4 text-gold-300" aria-hidden />
            Your information is handled under the Data Privacy Act of 2012.
          </p>
        </div>
      </aside>

      {/* Form panel */}
      <div className="relative flex items-center justify-center px-5 py-20 sm:px-8">
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-linear-to-b from-navy-50 to-transparent" />
        <Link href="/" className="absolute left-5 top-5 inline-flex items-center gap-2 rounded-full bg-white px-3.5 py-2 text-sm font-semibold text-slate-600 shadow-soft ring-1 ring-slate-200/70 transition hover:text-navy-900 hover:ring-navy-200">
          <ArrowLeft className="size-4" aria-hidden />Home
        </Link>
        <div className="rise relative w-full max-w-md">
          <div className="rounded-[28px] border border-slate-200/70 bg-white p-7 shadow-lift sm:p-10">
            <Image src="/images/logo-title.png" alt="TESDA Scholarship" width={240} height={170} className="mx-auto h-auto w-36" priority />
            {children}
          </div>
          <p className="mt-6 text-center text-xs text-slate-400">TESDA Scholarship Monitoring System</p>
        </div>
      </div>
    </main>
  );
}
