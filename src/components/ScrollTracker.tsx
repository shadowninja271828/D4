"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

const SECTIONS = [
  { id: "services", label: "Services" },
  { id: "about", label: "About" },
  { id: "gallery", label: "Lookbook" },
  { id: "visit", label: "Visit" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

/**
 * Lightweight, GPU-composited floating scroll-spy section tracker.
 * Uses cached button geometry + CSS transform transitions instead of FLIP layoutId
 * so there is zero layout thrashing or jank during fast mobile scrolling.
 */
export function ScrollTracker() {
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState<SectionId>("services");
  const [pill, setPill] = useState<{ left: number; width: number }>({ left: 0, width: 0 });
  const btnRefs = useRef<Partial<Record<SectionId, HTMLButtonElement | null>>>({});

  // Measure active button once per change / resize (no FLIP reflow during scroll).
  useLayoutEffect(() => {
    const measure = () => {
      const el = btnRefs.current[active];
      if (!el) return;
      setPill({ left: el.offsetLeft, width: el.offsetWidth });
    };
    measure();
    window.addEventListener("resize", measure, { passive: true });
    return () => window.removeEventListener("resize", measure);
  }, [active]);

  // Single passive RAF-throttled scroll listener; only updates state on actual change.
  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setVisible((prev) => {
        const next = y > 360;
        return prev === next ? prev : next;
      });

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
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  function jumpTo(id: SectionId) {
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  return (
    <nav
      aria-label="Page section tracker"
      aria-hidden={!visible}
      id="scroll-tracker"
      className={`fixed top-[4.4rem] left-1/2 z-30 max-w-[calc(100vw-1.5rem)] -translate-x-1/2 transition-[opacity,transform] duration-200 ease-out will-change-transform md:top-auto md:bottom-5 md:z-40 ${
        visible
          ? "pointer-events-auto translate-y-0 opacity-100"
          : "pointer-events-none translate-y-2 opacity-0"
      }`}
    >
      <div className="relative flex items-center gap-0.5 rounded-full border border-line bg-card/95 p-1 shadow-lift backdrop-blur-sm sm:gap-1 sm:p-1.5">
        {/* Single GPU-composited sliding pill */}
        {pill.width > 0 && (
          <span
            aria-hidden
            style={{
              width: pill.width,
              transform: `translate3d(${pill.left}px, 0, 0)`,
            }}
            className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-espresso transition-[transform,width] duration-250 ease-out will-change-transform sm:top-1.5 sm:bottom-1.5"
          />
        )}

        {SECTIONS.map((s) => {
          const isActive = active === s.id;
          return (
            <button
              key={s.id}
              ref={(el) => {
                btnRefs.current[s.id] = el;
              }}
              type="button"
              tabIndex={visible ? 0 : -1}
              onClick={() => jumpTo(s.id)}
              aria-current={isActive ? "location" : undefined}
              className={`relative z-10 cursor-pointer rounded-full px-3 py-1.5 text-[0.72rem] font-semibold tracking-wide transition-colors duration-200 sm:px-4 sm:py-2 sm:text-xs ${
                isActive ? "text-canvas" : "text-stone hover:text-ink"
              }`}
            >
              <span className="flex items-center gap-1.5">
                <span
                  aria-hidden
                  className={`h-1.5 w-1.5 rounded-full transition-opacity duration-200 ${
                    isActive ? "bg-gold opacity-100" : "bg-gold opacity-0"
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
