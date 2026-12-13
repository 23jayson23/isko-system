import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-screen place-content-center gap-4 p-6 text-center">
      <h1 className="text-3xl">Page not found</h1>
      <Link href="/" className="btn-primary justify-self-center">Back to home</Link>
    </main>
  );
}
