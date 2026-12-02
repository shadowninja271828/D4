"use client";

import Link from "next/link";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useEffect, useState } from "react";
import { CalendarDays, MessageCircle, Phone } from "lucide-react";
import { salon, whatsappLink } from "@/data/salon";
import { ease } from "@/components/motion";
import { SELECTED_SERVICES_EVENT, SELECTED_SERVICES_KEY } from "@/components/Services";

function readSelected(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(SELECTED_SERVICES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** Thumb-reach action bar on phones; reflects any pre-selected services from the menu. */
export function MobileCTA() {
  const { scrollY } = useScroll();
  const [show, setShow] = useState(false);
  const [selected, setSelected] = useState<string[]>(readSelected);

  useMotionValueEvent(scrollY, "change", (y) => setShow(y > 420));

  useEffect(() => {
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<string[]>).detail;
      setSelected(Array.isArray(detail) ? detail : readSelected());
    };
    window.addEventListener(SELECTED_SERVICES_EVENT, onChange);
    return () => window.removeEventListener(SELECTED_SERVICES_EVENT, onChange);
  }, []);

  const bookHref =
    selected.length > 0 ? `/book?services=${encodeURIComponent(selected.join(","))}` : "/book";

  return (
    <motion.div
      initial={false}
      animate={{ y: show ? 0 : 110, opacity: show ? 1 : 0 }}
      transition={{ duration: 0.4, ease }}
      className="fixed inset-x-3 bottom-3 z-40 md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-hidden={!show}
    >
      <div className="grid grid-cols-[auto_auto_1fr] gap-2 rounded-full border border-line bg-card/95 p-1.5 shadow-lift backdrop-blur-md">
        <a
          href={salon.phoneHref}
          aria-label="Call the salon"
          tabIndex={show ? 0 : -1}
          className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-line text-ink"
        >
          <Phone className="h-5 w-5" />
        </a>
        <a
          href={whatsappLink("Hi Devdas Family Saloon! I have a question.")}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          tabIndex={show ? 0 : -1}
          className="inline-flex h-12 w-12 items-center justify-center rounded-full border border-line text-ink"
        >
          <MessageCircle className="h-5 w-5" />
        </a>
        <Link
          href={bookHref}
          tabIndex={show ? 0 : -1}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-espresso text-sm font-semibold text-canvas"
        >
          <CalendarDays className="h-4 w-4" />
          {selected.length > 0 ? `Book ${selected.length} selected` : "Book a visit"}
        </Link>
      </div>
    </motion.div>
  );
}
