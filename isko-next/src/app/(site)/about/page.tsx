import Image from "next/image";
import { PageTitle } from "@/components/ui";

export const metadata = { title: "About us" };

export default function AboutPage() {
  return (
    <div className="shell grid items-center gap-10 pt-12 md:grid-cols-2">
      <div className="rise space-y-4 leading-7">
        <PageTitle title="About us" />
        <p className="text-xl font-extrabold">Welcome to TESDA!</p>
        <p>Through the years, TESDA has reached millions of our kababayans by providing inclusive and free technical vocational education and training (TVET) nationwide through various training modalities.</p>
        <p>The new TESDA slogan and logo demonstrate the Agency&apos;s stronger advocacy to give our kababayans even better access to quality-assured and globally competitive tech-voc, and communicate to the public TESDA&apos;s aspiration to provide public service with a heart aligned with the administration&apos;s brand of governance and leadership, ‘Bagong Pilipinas’.</p>
        <p className="font-semibold">Sa TESDA, Lingap ay Maaasahan.</p>
        <a className="btn-primary" target="_blank" rel="noreferrer" href="https://sites.google.com/a/tesda.gov.ph/tesda-regional-office-vii/corporate-information/mission-vision-value-and-quality-statement">Learn more</a>
      </div>
      <Image src="/images/tesda-about.jpg" alt="TESDA trainees at work" width={500} height={500} className="mx-auto aspect-square w-full max-w-md rounded-full object-cover shadow-xl" priority />
    </div>
  );
}
