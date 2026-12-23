import Link from "next/link";

// The logo image is a one-colour PNG: emblem on the left, wordmark on the right.
// Masking a square box with it, pinned left at full height, shows only the emblem,
// which can then take any colour.
const EMBLEM = "url(/images/tesdalogo.png) left center / auto 100% no-repeat";

/** Gold TESDA emblem with a quiet wordmark, for dark surfaces. */
export function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <Link href="/" aria-label="TESDA Scholarship Monitoring System, home" className="group flex w-fit items-center gap-3 rounded-xl">
      <span className={`grid shrink-0 place-items-center rounded-xl bg-white/[0.06] ring-1 ring-white/10 transition duration-300 group-hover:bg-white/10 group-hover:ring-gold-400/30 ${compact ? "size-9" : "size-11"}`}>
        <span aria-hidden className={`bg-linear-to-br from-gold-300 to-gold-500 ${compact ? "size-7" : "size-8"}`} style={{ mask: EMBLEM, WebkitMask: EMBLEM }} />
      </span>
      <span aria-hidden className="leading-none">
        <span className={`block font-display tracking-[0.12em] text-white ${compact ? "text-base" : "text-lg"}`}>TESDA</span>
        {!compact && <span className="mt-1.5 block text-[9px] font-semibold uppercase tracking-[0.22em] text-navy-200/60">Scholarship Monitoring</span>}
      </span>
    </Link>
  );
}
