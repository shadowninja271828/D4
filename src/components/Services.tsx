"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { ArrowRight, Clock } from "lucide-react";
import { categories, formatINR } from "@/data/salon";
import { Reveal, ease } from "@/components/motion";

export function Services() {
  const [active, setActive] = useState(categories[0].id);
  const cat = categories.find((c) => c.id === active)!;

  return (
    <section id="services" className="py-12 sm:py-24">
      <div className="container-x">
        <Reveal className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow">The menu</p>
            <h2 className="mt-3 text-3xl font-medium sm:mt-4 sm:text-5xl">
              Services &amp; <span className="italic text-gold">honest</span> prices
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed sm:text-[0.95rem]">
            Clear prices with nothing hidden. We&apos;ll confirm the final price before we start.
          </p>
        </Reveal>

        {/* Category tabs */}
        <Reveal delay={0.1} className="mt-6 sm:mt-10">
          <LayoutGroup id="service-tabs">
            <div
              role="tablist"
              aria-label="Service categories"
              className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden"
            >
              {categories.map((c) => {
                const isActive = c.id === active;
                return (
                  <button
                    key={c.id}
                    id={`tab-${c.id}`}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    aria-controls={`panel-${c.id}`}
                    onClick={() => setActive(c.id)}
                    className={`relative shrink-0 cursor-pointer rounded-full border px-4 py-2 text-xs font-semibold transition-colors duration-300 sm:px-5 sm:py-2.5 sm:text-sm ${
                      isActive ? "border-espresso text-canvas" : "border-line bg-card text-stone hover:text-ink"
                    }`}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="tab-pill"
                        className="absolute inset-0 rounded-full bg-espresso"
                        transition={{ type: "spring", stiffness: 380, damping: 32 }}
                      />
                    )}
                    <span className="relative">{c.label}</span>
                  </button>
                );
              })}
            </div>
          </LayoutGroup>
        </Reveal>

        {/* Panel */}
        <div className="mt-5 grid gap-4 sm:mt-8 sm:gap-6 lg:grid-cols-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={cat.id}
              id={`panel-${cat.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${cat.id}`}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.45, ease }}
              className="grid gap-4 sm:gap-6 lg:col-span-12 lg:grid-cols-12"
            >
              {/* Image + blurb */}
              <div className="relative overflow-hidden rounded-3xl lg:col-span-5">
                <div className="relative aspect-[21/9] sm:aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[28rem]">
                  <Image
                    src={cat.image.src}
                    alt={cat.image.alt}
                    fill
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/15 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-8">
                    <h3 className="font-display text-2xl text-canvas sm:text-4xl">{cat.label}</h3>
                    <p className="mt-1 max-w-xs text-xs text-canvas/85 sm:mt-2 sm:text-sm">{cat.blurb}</p>
                  </div>
                </div>
              </div>

              {/* Price list */}
              <div className="card p-2 sm:p-4 lg:col-span-7">
                <ul className="divide-y divide-line">
                  {cat.services.map((s, i) => (
                    <motion.li
                      key={s.name}
                      initial={{ opacity: 0, x: 12 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.4, ease, delay: 0.04 + i * 0.03 }}
                      className="flex items-center justify-between gap-3 px-3 py-2.5 sm:px-4 sm:py-4"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-ink sm:text-base">{s.name}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-[0.7rem] text-stone/80 sm:mt-1 sm:text-xs">
                          {s.duration && (
                            <>
                              <Clock className="h-3 w-3 sm:h-3.5 sm:w-3.5" aria-hidden /> {s.duration}
                            </>
                          )}
                          {s.note && <span>{s.duration ? " · " : ""}{s.note}</span>}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-baseline gap-1 text-right">
                        {s.from && <span className="text-[0.65rem] tracking-wide text-stone/70 uppercase">from</span>}
                        <span className="price text-base sm:text-lg">{formatINR(s.price)}</span>
                      </div>
                    </motion.li>
                  ))}
                </ul>
                <div className="flex flex-col items-start justify-between gap-2.5 border-t border-line px-3 pt-4 pb-2 sm:flex-row sm:items-center sm:px-4 sm:pt-5 sm:pb-3">
                  <p className="text-xs text-stone/80">Final price is confirmed at the salon before we begin.</p>
                  <Link
                    href={`/book?service=${encodeURIComponent(cat.services[0].name)}`}
                    className="group inline-flex items-center gap-1.5 text-sm font-semibold text-ink"
                  >
                    Book {cat.label.toLowerCase()} service
                    <ArrowRight className="h-4 w-4 text-gold transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
