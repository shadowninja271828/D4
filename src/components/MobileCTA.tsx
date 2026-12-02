"use client";

import Link from "next/link";
import { motion, useMotionValueEvent, useScroll } from "framer-motion";
import { useState } from "react";
import { CalendarDays, MessageCircle, Phone } from "lucide-react";
import { salon, whatsappLink } from "@/data/salon";
import { ease } from "@/components/motion";

/** Thumb-reach action bar on phones; appears once the hero is scrolled past. */
export function MobileCTA() {
  const { scrollY } = useScroll();
  const [show, setShow] = useState(false);
  useMotionValueEvent(scrollY, "change", (y) => setShow(y > 480));

  return (
    <motion.div
      initial={false}
      animate={{ y: show ? 0 : 110, opacity: show ? 1 : 0 }}
      transition={{ duration: 0.45, ease }}
      className="fixed inset-x-3 bottom-3 z-40 md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      aria-hidden={!show}
    >
      <div className="grid grid-cols-[auto_auto_1fr] gap-2 rounded-full border border-line bg-card/90 p-1.5 shadow-lift backdrop-blur-xl">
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
          href="/book"
          tabIndex={show ? 0 : -1}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-espresso text-sm font-semibold text-canvas"
        >
          <CalendarDays className="h-4 w-4" /> Book a visit
        </Link>
      </div>
    </motion.div>
  );
}
