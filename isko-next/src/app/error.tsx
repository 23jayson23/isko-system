"use client";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="grid min-h-[60vh] place-content-center justify-items-center gap-4 p-6 text-center">
      <h1 className="text-3xl">Something went wrong</h1>
      <p className="text-slate-500">Your information is safe. Please try again.</p>
      <button type="button" className="btn-primary" onClick={reset}>Try again</button>
    </main>
  );
}
