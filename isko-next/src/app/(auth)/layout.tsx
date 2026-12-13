import { ArrowLeft, CircleCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const BENEFITS = ["Apply online in a few minutes", "Upload requirements from your phone", "Follow your application until payout"];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden bg-navy-900 bg-[url(/images/bghead.jpg)] bg-cover bg-center lg:block">
        <div className="absolute inset-0 bg-linear-to-br from-navy-700/95 to-navy-900/90" />
        <div className="relative flex h-full flex-col justify-center px-16 text-white">
          <p className="font-label text-lg tracking-widest text-gold-400">TESDA</p>
          <p className="mt-3 font-display text-4xl leading-snug">Scholarship Program</p>
          <ul className="mt-10 space-y-4">
            {BENEFITS.map((b) => <li key={b} className="flex items-center gap-3 text-navy-100"><CircleCheck className="size-5 text-gold-400" aria-hidden />{b}</li>)}
          </ul>
        </div>
      </div>
      <div className="relative flex items-center justify-center bg-white px-6 py-16">
        <Link href="/" className="absolute left-5 top-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-navy-900">
          <ArrowLeft className="size-4" aria-hidden />Home
        </Link>
        <div className="rise w-full max-w-sm">
          <Image src="/images/logo-title.png" alt="TESDA Scholarship" width={240} height={170} className="mx-auto h-auto w-44" priority />
          {children}
        </div>
      </div>
    </main>
  );
}
