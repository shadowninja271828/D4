"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Phone, X } from "lucide-react";
import { salon } from "@/data/salon";
import { ease } from "@/components/motion";

const nav = [
  { id: "services", href: "/#services", label: "Services" },
  { id: "about", href: "/#about", label: "About" },
  { id: "gallery", href: "/#gallery", label: "Lookbook" },
  { id: "visit", href: "/#visit", label: "Visit" },
] as const;

type SectionId = (typeof nav)[number]["id"];

export function Header({ hideBook = false }: { hideBook?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [showMobilePills, setShowMobilePills] = useState(false);
  const [active, setActive] = useState<SectionId>("services");
  const [open, setOpen] = useState(false);
  const lockedRef = useRef(false);
  const unlockTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const y = window.scrollY;
      setScrolled((prev) => {
        const next = y > 12;
        return prev === next ? prev : next;
      });
      if (!hideBook) {
        setShowMobilePills((prev) => {
          const next = y > 340;
          return prev === next ? prev : next;
        });
        if (!lockedRef.current) {
          const doc = document.documentElement;
          if (window.innerHeight + y >= doc.scrollHeight - 80) {
            setActive((prev) => (prev === "visit" ? prev : "visit"));
          } else {
            const trigger = window.innerHeight * 0.35;
            let current: SectionId = "services";
            for (const s of nav) {
              const el = document.getElementById(s.id);
              if (el && el.getBoundingClientRect().top <= trigger) current = s.id;
            }
            setActive((prev) => (prev === current ? prev : current));
          }
        }
      }
    };

    const onScroll = () => {
      if (!raf) raf = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      if (raf) window.cancelAnimationFrame(raf);
      if (unlockTimerRef.current) window.clearTimeout(unlockTimerRef.current);
      window.removeEventListener("scroll", onScroll);
    };
  }, [hideBook]);

  // Lock page scroll while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  function jumpToSection(id: SectionId) {
    lockedRef.current = true;
    if (unlockTimerRef.current) window.clearTimeout(unlockTimerRef.current);
    unlockTimerRef.current = window.setTimeout(() => {
      lockedRef.current = false;
    }, 750);
    setActive(id);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const mobileCompactNav = showMobilePills && !open && !hideBook;

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled || open
          ? "border-b border-line/80 bg-canvas/92 backdrop-blur-md"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="container-x flex h-14 items-center justify-between gap-2 sm:h-20">
        {/* Brand logo (hidden on mobile when scrolled into sections so pills fit in ONE single bar) */}
        <Link
          href="/"
          id="nav-logo"
          className={`group flex flex-col leading-none ${mobileCompactNav ? "hidden md:flex" : "flex"}`}
          onClick={() => setOpen(false)}
        >
          <span className="font-display text-[1.35rem] font-semibold tracking-tight text-ink sm:text-2xl">
            {salon.shortName}
            <span className="ml-1.5 font-normal italic text-gold">{salon.subtitle}</span>
          </span>
        </Link>

        {/* Mobile single-bar section pills on scroll (replaces stacked double-header) */}
        {mobileCompactNav && (
          <nav
            aria-label="Page sections"
            id="mobile-scroll-pills"
            className="flex min-w-0 flex-1 items-center gap-0.5 overflow-x-auto [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden"
          >
            {nav.map((n) => {
              const isActive = active === n.id;
              return (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => jumpToSection(n.id)}
                  aria-current={isActive ? "location" : undefined}
                  className={`shrink-0 cursor-pointer rounded-full px-2.5 py-1 text-[0.72rem] font-semibold tracking-wide transition-colors duration-150 ${
                    isActive ? "bg-espresso text-canvas" : "text-stone hover:text-ink"
                  }`}
                >
                  {n.label}
                </button>
              );
            })}
          </nav>
        )}

        {/* Desktop nav (unchanged) */}
        <nav aria-label="Primary" className="hidden items-center gap-9 md:flex">
          {nav.map((n) => (
            <Link
              key={n.href}
              href={n.href}
              className="group relative text-sm font-medium text-stone transition-colors hover:text-ink"
            >
              {n.label}
              <span className="absolute -bottom-1.5 left-0 h-px w-full origin-left scale-x-0 bg-gold transition-transform duration-300 group-hover:scale-x-100" />
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={salon.phoneHref}
            id="nav-call"
            aria-label={`Call ${salon.name}`}
            className="hidden h-11 w-11 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-card sm:inline-flex"
          >
            <Phone className="h-4 w-4" />
          </a>
          {!hideBook && (
            <Link href="/book" id="nav-book" className="btn-primary hidden min-h-11! px-5! sm:inline-flex">
              Book a visit
            </Link>
          )}
          <button
            type="button"
            id="nav-menu-toggle"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((o) => !o)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card/80 text-ink md:hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={open ? "x" : "m"}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label="Mobile"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "100dvh", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.4, ease }}
            className="overflow-hidden md:hidden"
          >
            <motion.ul
              className="container-x flex flex-col gap-1 pt-6"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.05, delayChildren: 0.08 } } }}
            >
              {nav.map((n) => (
                <motion.li
                  key={n.href}
                  variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}
                  className="border-b border-line"
                >
                  <Link
                    href={n.href}
                    onClick={() => setOpen(false)}
                    className="flex items-center justify-between py-5 font-display text-3xl text-ink"
                  >
                    {n.label}
                    <span className="text-sm font-sans text-gold">→</span>
                  </Link>
                </motion.li>
              ))}
              <motion.li
                variants={{ hidden: { opacity: 0, y: 14 }, show: { opacity: 1, y: 0 } }}
                className={`mt-8 grid gap-3 ${hideBook ? "grid-cols-1" : "grid-cols-2"}`}
              >
                <a href={salon.phoneHref} className="btn-ghost">
                  <Phone className="h-4 w-4" /> Call
                </a>
                {!hideBook && (
                  <Link href="/book" onClick={() => setOpen(false)} className="btn-primary">
                    Book a visit
                  </Link>
                )}
              </motion.li>
            </motion.ul>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
