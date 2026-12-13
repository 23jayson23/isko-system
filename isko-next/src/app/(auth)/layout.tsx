import Image from "next/image";
import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden bg-navy-900 bg-[url(/images/bghead.jpg)] bg-cover bg-center lg:block" />
      <div className="flex items-center justify-center p-6">
        <div className="rise w-full max-w-sm">
          <Link href="/" className="mx-auto block w-fit">
            <Image src="/images/logo-title.png" alt="TESDA Scholarship home" width={240} height={170} className="h-auto w-56" priority />
          </Link>
          {children}
        </div>
      </div>
    </main>
  );
}
