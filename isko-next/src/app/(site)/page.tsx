import { ArrowRight, ChevronDown, CloudUpload, GraduationCap, PencilLine, ShieldCheck, UserCheck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { HeroVideo } from "@/components/hero-video";
import { AnnouncementItem, ProgressTracker } from "@/components/ui";
import { COURSES, PROGRAMS } from "@/lib/constants";
import { announcements } from "@/lib/queries";

const PILLARS = [
  { icon: "vision", title: "Vision", body: "The transformational leader in the technical education and skills development of the Filipino workforce." },
  { icon: "mission", title: "Mission", body: "TESDA sets direction, promulgates relevant standards, and implements programs geared towards a quality-assured and inclusive technical education and skills development and certification system." },
  { icon: "goal", title: "Values", body: "We believe in demonstrated competence, institutional integrity, personal commitment, culture of innovativeness and a deep sense of nationalism." },
  { icon: "objectives", title: "Quality statement", body: "“We measure our worth by the satisfaction of the customers we serve.” We commit to comply with applicable requirements and continually improve our systems and processes." },
];

const SECTORS = [
  { image: "infotech", title: "Information technology", body: "Animation, visual design and computer courses for digital work." },
  { image: "language", title: "Language", body: "English courses that prepare you for study and customer-facing jobs." },
  { image: "electric", title: "Electronics and electrical", body: "Hands-on training in electrical installation and electronic products servicing." },
];

const STEPS = [
  { icon: UserCheck, title: "Create an account", body: "Pick a username and password." },
  { icon: PencilLine, title: "Fill in the form", body: "Four short steps with a review at the end." },
  { icon: CloudUpload, title: "Upload requirements", body: "Photos or PDFs, up to 4 MB each." },
  { icon: GraduationCap, title: "Track your progress", body: "See each stage from your dashboard." },
];

const FAQ = [
  ["What should I prepare before applying?", "Your ID or LRN number, contact details and address. For uploads: barangay indigency certificate, a valid ID with 3 specimen signatures, certificate of registration, a profile picture and your signature."],
  ["Can I change my application after sending it?", "Yes, while it is still marked Submitted or Needs revision. Once it is approved the form is locked."],
  ["What file types can I upload?", "PNG, JPG or PDF, up to 4 MB per file. You can replace a file until your application is paid out."],
  ["How do I know if my application was approved?", "Log in and open your dashboard. The progress tracker shows the current stage, along with any note from the office."],
];

export default async function Home() {
  // The landing page still opens if the database cannot be reached; it only leaves out the news.
  const latest = await announcements(3).catch((error) => {
    console.error(error);
    return [];
  });
  return (
    <>
      <section className="relative isolate overflow-hidden bg-navy-900 bg-[url(/images/bghead.jpg)] bg-cover bg-center">
        <HeroVideo />
        <div className="absolute inset-0 bg-linear-to-r from-navy-900 via-navy-900/90 to-navy-900/70" />
        <div className="shell relative grid items-center gap-12 py-20 text-white lg:grid-cols-[1.15fr_1fr] lg:py-28">
          <div className="rise">
            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 text-xs font-semibold text-gold-300 ring-1 ring-white/15">
              <ShieldCheck className="size-4" aria-hidden />TESDA scholarship applications online
            </p>
            <h1 className="mt-6 font-display text-4xl font-normal leading-tight text-white sm:text-6xl">
              Build a skill.<br /><span className="text-gold-400">Get supported.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-8 text-navy-100">Apply for the TESDA Scholarship Program, send your requirements from your phone and follow your application all the way to payout.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/apply" className="btn-gold min-h-12 px-7">Apply now <ArrowRight className="size-4" aria-hidden /></Link>
              <Link href="/programs" className="btn min-h-12 border-white/25 bg-white/5 px-7 text-white backdrop-blur hover:bg-white/15">Browse programs</Link>
            </div>
            <dl className="mt-12 flex gap-10 border-t border-white/10 pt-6">
              {[[PROGRAMS.length, "Scholarship programs"], [COURSES.length, "Courses listed"]].map(([value, label]) => (
                <div key={label}>
                  <dd className="text-3xl font-extrabold">{value}</dd>
                  <dt className="text-xs text-navy-200">{label}</dt>
                </div>
              ))}
            </dl>
          </div>
          <div className="rise hidden rounded-3xl bg-white p-7 text-slate-700 shadow-lift [animation-delay:150ms] md:block" aria-hidden>
            <p className="eyebrow">Example</p>
            <p className="mt-1 text-lg font-bold text-navy-900">Track every stage</p>
            <div className="mt-6"><ProgressTracker status="approved" /></div>
            <p className="mt-6 rounded-2xl bg-navy-50 p-4 text-sm leading-6"><b>Note from the office:</b> Your form is approved. Next stop is accounting.</p>
          </div>
        </div>
      </section>

      <section className="shell mt-20" aria-labelledby="how">
        <p className="eyebrow text-center">Simple process</p>
        <h2 id="how" className="section-title mt-2 text-center">How to apply</h2>
        <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(({ icon: Icon, title, body }, i) => (
            <li key={title} className="card card-hover reveal relative">
              <span className="absolute right-5 top-4 font-display text-4xl text-slate-100" aria-hidden>{i + 1}</span>
              <span className="icon-tile"><Icon className="size-5" aria-hidden /></span>
              <h3 className="mt-4 font-bold">{title}</h3>
              <p className="mt-1.5 text-sm leading-6 text-slate-500">{body}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="shell mt-24" aria-labelledby="sectors">
        <p className="eyebrow text-center">What you can learn</p>
        <h2 id="sectors" className="section-title mt-2 text-center">Programs offered</h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {SECTORS.map((s) => (
            <Link key={s.image} href="/programs" className="card card-hover reveal group flex flex-col">
              <span className="grid h-52 place-items-center rounded-2xl bg-white">
                <Image src={`/images/${s.image}.png`} alt="" width={220} height={220} className="h-48 w-auto object-contain transition duration-500 group-hover:scale-105" />
              </span>
              <h3 className="mt-5 text-lg font-bold">{s.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-6 text-slate-500">{s.body}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-navy-700">Explore <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden /></span>
            </Link>
          ))}
        </div>
      </section>

      <section className="shell mt-24 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" aria-label="Vision, mission, values and quality statement">
        {PILLARS.map((p) => (
          <article key={p.title} className="card reveal">
            <Image src={`/images/${p.icon}.png`} alt="" width={72} height={72} className="size-14 object-contain" />
            <h2 className="mt-5 text-base">{p.title}</h2>
            <p className="mt-2 text-sm leading-7 text-slate-500">{p.body}</p>
          </article>
        ))}
      </section>

      {latest.length > 0 && (
        <section className="shell mt-24">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="eyebrow">Stay updated</p>
              <h2 className="section-title mt-2">Announcements</h2>
            </div>
            <Link href="/announcements" className="btn-outline">View all</Link>
          </div>
          <div className="mt-8 grid gap-5 md:grid-cols-3">{latest.map((a) => <AnnouncementItem key={a.id} item={a} />)}</div>
        </section>
      )}

      <section className="shell mt-24 max-w-3xl" aria-labelledby="faq">
        <h2 id="faq" className="section-title text-center">Common questions</h2>
        <div className="mt-8 space-y-3">
          {FAQ.map(([question, answer]) => (
            <details key={question} name="faq" className="group rounded-2xl border border-slate-200/70 bg-white px-5 shadow-soft">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-semibold text-navy-900">
                {question}<ChevronDown className="size-5 shrink-0 text-slate-400 transition group-open:rotate-180" aria-hidden />
              </summary>
              <p className="pb-5 text-sm leading-7 text-slate-600">{answer}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="shell mt-24">
        <div className="flex flex-col items-center gap-5 rounded-[2rem] bg-linear-to-br from-navy-700 to-navy-900 px-6 py-14 text-center shadow-lift">
          <h2 className="section-title text-white">Ready to start?</h2>
          <p className="max-w-md text-sm leading-7 text-navy-200">Create your account and send your application today.</p>
          <Link href="/apply" className="btn-gold min-h-12 px-8">Apply now <ArrowRight className="size-4" aria-hidden /></Link>
        </div>
      </section>
    </>
  );
}
