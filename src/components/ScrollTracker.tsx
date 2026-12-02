"use client";

import { useEffect, useRef, useState } from "react";

const SECTIONS = [
  { id: "services", label: "Services" },
  { id: "about", label: "About" },
  { id: "gallery", label: "Lookbook" },
  { id: "visit", label: "Visit" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

/**
 * Floating scroll-spy section tracker.
 * Uses simple per-button color transitions (no sliding width/layout animation)
 * and temporarily pauses scroll-spy during programmatic jumpTo scrolls so the
 * active pill never flickers or bounces across intermediate sections.
 */
export function ScrollTracker() {
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState<SectionId>("services");
  const lockedRef = useRef(false);
  const unlockTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setVisible((prev) => {
        const next = y > 360;
        return prev === next ? prev : next;
      });

      // Don't overwrite the tapped section while smooth-scrolling to it.
      if (lockedRef.current) return;

      const doc = document.documentElement;
      if (window.innerHeight + y >= doc.scrollHeight - 80) {
        setActive((prev) => (prev === "visit" ? prev : "visit"));
        return;
      }

      const trigger = window.innerHeight * 0.35;
      let current: SectionId = "services";
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= trigger) {
          current = s.id;
        }
      }
      setActive((prev) => (prev === current ? prev : current));
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      if (unlockTimerRef.current) window.clearTimeout(unlockTimerRef.current);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  function jumpTo(id: SectionId) {
    lockedRef.current = true;
    if (unlockTimerRef.current) window.clearTimeout(unlockTimerRef.current);
    unlockTimerRef.current = window.setTimeout(() => {
      lockedRef.current = false;
    }, 750);
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <nav
      aria-label="Page section tracker"
      aria-hidden={!visible}
      id="scroll-tracker"
      className={`fixed top-[4.4rem] left-1/2 z-30 max-w-[calc(100vw-1.5rem)] -translate-x-1/2 transition-opacity duration-200 ease-out md:top-auto md:bottom-5 md:z-40 ${
        visible ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <div className="flex items-center gap-0.5 rounded-full border border-line bg-card/95 p-1 shadow-lift backdrop-blur-sm sm:gap-1 sm:p-1.5">
        {SECTIONS.map((s) => {
          const isActive = active === s.id;
          return (
            <button
              key={s.id}
              type="button"
              tabIndex={visible ? 0 : -1}
              onClick={() => jumpTo(s.id)}
              aria-current={isActive ? "location" : undefined}
              className={`cursor-pointer rounded-full px-3 py-1.5 text-[0.72rem] font-semibold tracking-wide transition-colors duration-150 sm:px-4 sm:py-2 sm:text-xs ${
                isActive
                  ? "bg-espresso text-canvas"
                  : "bg-transparent text-stone hover:text-ink"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden
                  className={`h-1.5 w-1.5 rounded-full bg-gold transition-opacity duration-150 ${
                    isActive ? "opacity-100" : "opacity-0"
                  }`}
                />
                {s.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
