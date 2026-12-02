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

              {/* Price list: compact 2-col tappable grid on mobile, classic editorial list on sm+ */}
              <div className="card p-2.5 sm:p-4 lg:col-span-7">
                <ul className="grid grid-cols-2 gap-2 sm:block sm:divide-y sm:divide-line">
                  {cat.services.map((s, i) => (
                    <motion.li
                      key={s.name}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, ease, delay: 0.03 + i * 0.025 }}
                    >
                      <Link
                        href={`/book?service=${encodeURIComponent(s.name)}`}
                        className="flex h-full flex-col justify-between rounded-2xl border border-line/80 bg-canvas/55 p-2.5 transition-colors hover:border-ink/25 hover:bg-canvas sm:flex-row sm:items-center sm:gap-3 sm:rounded-none sm:border-0 sm:bg-transparent sm:px-4 sm:py-4 sm:hover:bg-canvas/40"
                      >
                        <div className="min-w-0">
                          <p className="line-clamp-2 text-[0.8rem] leading-snug font-semibold text-ink sm:line-clamp-none sm:text-base sm:font-medium">
                            {s.name}
                          </p>
                          {(s.duration || s.note) && (
                            <p className="mt-0.5 hidden items-center gap-1.5 text-xs text-stone/80 sm:mt-1 sm:flex">
                              {s.duration && (
                                <>
                                  <Clock className="h-3.5 w-3.5" aria-hidden /> {s.duration}
                                </>
                              )}
                              {s.note && <span>{s.duration ? " · " : ""}{s.note}</span>}
                            </p>
                          )}
                        </div>

                        <div className="mt-2 flex items-baseline justify-between gap-1 sm:mt-0 sm:shrink-0 sm:justify-end">
                          <span className="truncate text-[0.66rem] text-stone/75 sm:hidden">
                            {s.duration ?? s.note ?? ""}
                          </span>
                          <span className="flex shrink-0 items-baseline gap-1 text-right">
                            {s.from && (
                              <span className="text-[0.6rem] tracking-wide text-stone/70 uppercase sm:text-[0.65rem]">
                                from
                              </span>
                            )}
                            <span className="price text-sm sm:text-lg">{formatINR(s.price)}</span>
                          </span>
                        </div>
                      </Link>
                    </motion.li>
                  ))}
                </ul>
                <div className="mt-3 flex flex-col items-start justify-between gap-2 border-t border-line px-1 pt-3 pb-1 sm:mt-0 sm:flex-row sm:items-center sm:px-4 sm:pt-5 sm:pb-3">
                  <p className="text-[0.7rem] text-stone/80 sm:text-xs">
                    Tap any service to book · Final price confirmed before we begin.
                  </p>
                  <Link
                    href={`/book?service=${encodeURIComponent(cat.services[0].name)}`}
                    className="group inline-flex items-center gap-1.5 text-xs font-semibold text-ink sm:text-sm"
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
