"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, LayoutGroup, motion, useMotionValueEvent, useScroll } from "framer-motion";
import { ease } from "@/components/motion";

const SECTIONS = [
  { id: "services", label: "Services" },
  { id: "about", label: "About" },
  { id: "gallery", label: "Lookbook" },
  { id: "visit", label: "Visit" },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];

/**
 * Floating scroll-spy tracker showing which section the viewer is currently reading.
 * Desktop: floating pill centered at the bottom.
 * Mobile: compact floating pill tucked below the header (avoids overlapping MobileCTA).
 */
export function ScrollTracker() {
  const { scrollY } = useScroll();
  const [visible, setVisible] = useState(false);
  const [active, setActive] = useState<SectionId>("services");

  useMotionValueEvent(scrollY, "change", (y) => {
    setVisible(y > 360);
  });

  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const doc = document.documentElement;
      // If near the very bottom, always highlight the last section ("Visit").
      if (window.innerHeight + window.scrollY >= doc.scrollHeight - 80) {
        setActive("visit");
        return;
      }

      const trigger = window.innerHeight * 0.35;
      let current: SectionId = "services";
      for (const s of SECTIONS) {
        const el = document.getElementById(s.id);
        if (!el) continue;
        if (el.getBoundingClientRect().top <= trigger) {
          current = s.id;
        }
      }
      setActive(current);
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
    <AnimatePresence>
      {visible && (
        <motion.nav
          aria-label="Page section tracker"
          id="scroll-tracker"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
          transition={{ duration: 0.35, ease }}
          className="fixed top-[4.4rem] left-1/2 z-30 max-w-[calc(100vw-1.5rem)] -translate-x-1/2 md:top-auto md:bottom-5 md:z-40"
        >
          <LayoutGroup id="scroll-tracker-tabs">
            <ul className="flex items-center gap-0.5 rounded-full border border-line bg-card/90 p-1 shadow-lift backdrop-blur-xl sm:gap-1 sm:p-1.5">
              {SECTIONS.map((s) => {
                const isActive = active === s.id;
                return (
                  <li key={s.id}>
                    <button
                      type="button"
                      onClick={() => jumpTo(s.id)}
                      aria-current={isActive ? "location" : undefined}
                      className={`relative cursor-pointer rounded-full px-3 py-1.5 text-[0.72rem] font-semibold tracking-wide transition-colors sm:px-4 sm:py-2 sm:text-xs ${
                        isActive ? "text-canvas" : "text-stone hover:text-ink"
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="scroll-tracker-pill"
                          className="absolute inset-0 rounded-full bg-espresso"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                      <span className="relative flex items-center gap-1.5">
                        <span
                          aria-hidden
                          className={`h-1.5 w-1.5 rounded-full transition-colors ${
                            isActive ? "bg-gold" : "bg-transparent"
                          }`}
                        />
                        {s.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </LayoutGroup>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
