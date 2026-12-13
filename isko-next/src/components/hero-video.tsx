"use client";

import { useEffect, useState } from "react";

/** The video is large, so it only loads on wide screens that allow motion and normal data use. */
export function HeroVideo() {
  const [show, setShow] = useState(false);
  useEffect(() => {
    const saveData = (navigator as { connection?: { saveData?: boolean } }).connection?.saveData;
    const wide = window.matchMedia("(min-width: 768px) and (prefers-reduced-motion: no-preference)").matches;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- depends on browser-only settings
    setShow(wide && !saveData);
  }, []);
  if (!show) return null;
  return <video className="absolute inset-0 size-full object-cover" src="/video/hero.mp4" autoPlay muted loop playsInline aria-hidden />;
}
