import Image from "next/image";
import Link from "next/link";
import { HeroVideo } from "@/components/hero-video";
import { AnnouncementItem } from "@/components/ui";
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

const STEPS = ["Create an account", "Fill in the application", "Upload your requirements", "Track your progress"];

export default function Home() {
  const latest = announcements(3);
  return (
    <>
      <section className="relative isolate overflow-hidden bg-navy-900 bg-[url(/images/bghead.jpg)] bg-cover bg-center">
        <HeroVideo />
        <div className="absolute inset-0 bg-navy-900/70" />
        <div className="shell rise relative flex min-h-[70vh] flex-col items-center justify-center py-20 text-center text-white">
          <p className="font-label text-xl tracking-widest text-gold-400">Welcome to TESDA</p>
          <h1 className="mt-4 text-4xl text-white sm:text-6xl">Scholarship Program</h1>
          <p className="mt-5 max-w-xl text-navy-100">Free and assisted skills training. Apply online and follow your application until payout.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/apply" className="btn-gold px-8 py-3">Apply now</Link>
            <Link href="/programs" className="btn border-white/50 px-8 py-3 text-white hover:bg-white/10">Browse programs</Link>
          </div>
        </div>
      </section>

      <section className="shell relative -mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4" aria-label="Vision, mission, values and quality statement">
        {PILLARS.map((p) => (
          <article key={p.title} className="card text-center transition hover:-translate-y-1 hover:shadow-lg">
            <Image src={`/images/${p.icon}.png`} alt="" width={72} height={72} className="mx-auto size-16 object-contain" />
            <h2 className="mt-4 text-base">{p.title}</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">{p.body}</p>
          </article>
        ))}
      </section>

      <section className="shell mt-20">
        <h2 className="text-center text-3xl">How to apply</h2>
        <ol className="mt-8 grid gap-4 sm:grid-cols-4">
          {STEPS.map((step, i) => (
            <li key={step} className="card flex items-center gap-3 sm:flex-col sm:text-center">
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-gold-400 font-bold text-navy-900">{i + 1}</span>
              <span className="font-semibold">{step}</span>
            </li>
          ))}
        </ol>
      </section>

      <section className="shell mt-20 space-y-10">
        <h2 className="text-center text-3xl">Programs offered</h2>
        {SECTORS.map((s, i) => (
          <article key={s.image} className={`flex flex-col items-center gap-8 md:flex-row ${i % 2 ? "md:flex-row-reverse md:text-right" : ""}`}>
            <Image src={`/images/${s.image}.png`} alt="" width={320} height={320} className="h-auto w-64 object-contain mix-blend-multiply" />
            <div className="flex-1">
              <h3 className="font-display text-2xl text-navy-700">{s.title}</h3>
              <p className="mt-3 leading-7 text-slate-600">{s.body}</p>
            </div>
          </article>
        ))}
        <p className="text-center"><Link href="/programs" className="btn-primary">See all programs</Link></p>
      </section>

      {latest.length > 0 && (
        <section className="shell mt-20">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-2xl">Latest announcements</h2>
            <Link href="/announcements" className="btn-outline">View all</Link>
          </div>
          <div className="mt-6 grid gap-4 md:grid-cols-3">{latest.map((a) => <AnnouncementItem key={a.id} item={a} />)}</div>
        </section>
      )}
    </>
  );
}
