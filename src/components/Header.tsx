"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Phone, X } from "lucide-react";
import { salon } from "@/data/salon";
import { ease } from "@/components/motion";

const nav = [
  { href: "/#services", label: "Services" },
  { href: "/#about", label: "About" },
  { href: "/#gallery", label: "Lookbook" },
  { href: "/#visit", label: "Visit" },
];

export function Header({ hideBook = false }: { hideBook?: boolean }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Lock page scroll while the mobile menu is open.
  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${
        scrolled || open
          ? "border-b border-line/80 bg-canvas/85 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="container-x flex h-16 items-center justify-between sm:h-20">
        <Link href="/" id="nav-logo" className="group flex flex-col leading-none" onClick={() => setOpen(false)}>
          <span className="font-display text-[1.45rem] font-semibold tracking-tight text-ink sm:text-2xl">
            Devdas
            <span className="ml-1.5 font-normal italic text-gold">Family Saloon</span>
          </span>
        </Link>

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

        <div className="flex items-center gap-2">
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
            className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-line bg-card/70 text-ink md:hidden"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={open ? "x" : "m"}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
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
            transition={{ duration: 0.5, ease }}
            className="overflow-hidden md:hidden"
          >
            <motion.ul
              className="container-x flex flex-col gap-1 pt-6"
              initial="hidden"
              animate="show"
              variants={{ hidden: {}, show: { transition: { staggerChildren: 0.06, delayChildren: 0.1 } } }}
            >
              {nav.map((n) => (
                <motion.li
                  key={n.href}
                  variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}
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
                variants={{ hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0 } }}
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
