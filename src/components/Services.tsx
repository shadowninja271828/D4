"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { ArrowRight, Check, Clock } from "lucide-react";
import { categories, formatINR } from "@/data/salon";
import { Reveal, ease } from "@/components/motion";

export const SELECTED_SERVICES_KEY = "devdas_selected_services";
export const SELECTED_SERVICES_EVENT = "devdas:services-change";

function readStoredServices(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.sessionStorage.getItem(SELECTED_SERVICES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

function writeStoredServices(list: string[]) {
  try {
    window.sessionStorage.setItem(SELECTED_SERVICES_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent(SELECTED_SERVICES_EVENT, { detail: list }));
  } catch {
    // ignore storage quota / private mode errors
  }
}

export function Services() {
  const [active, setActive] = useState(categories[0].id);
  const [picked, setPicked] = useState<string[]>(readStoredServices);
  const cat = categories.find((c) => c.id === active)!;

  function togglePick(name: string) {
    setPicked((prev) => {
      const next = prev.includes(name) ? prev.filter((n) => n !== name) : [...prev, name];
      writeStoredServices(next);
      return next;
    });
  }

  const bookHref =
    picked.length > 0
      ? `/book?services=${encodeURIComponent(picked.join(","))}`
      : `/book?service=${encodeURIComponent(cat.services[0].name)}`;

  return (
    <section id="services" className="py-10 sm:py-24">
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
        <Reveal delay={0.1} className="mt-5 sm:mt-10">
          <LayoutGroup id="service-tabs">
            <div
              role="tablist"
              aria-label="Service categories"
              className="-mx-5 flex gap-2 overflow-x-auto px-5 py-1.5 [scrollbar-width:none] sm:mx-0 sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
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
        <div className="mt-4 grid gap-3.5 sm:mt-8 sm:gap-6 lg:grid-cols-12">
          <AnimatePresence mode="wait">
            <motion.div
              key={cat.id}
              id={`panel-${cat.id}`}
              role="tabpanel"
              aria-labelledby={`tab-${cat.id}`}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.4, ease }}
              className="grid gap-3.5 sm:gap-6 lg:col-span-12 lg:grid-cols-12"
            >
              {/* Compact h-24 horizontal banner on mobile; full editorial card on desktop */}
              <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl lg:col-span-5">
                <div className="relative h-24 sm:h-auto sm:aspect-[16/10] lg:h-full lg:min-h-[28rem]">
                  <Image
                    src={cat.image.src}
                    alt={cat.image.alt}
                    fill
                    sizes="(min-width: 1024px) 40vw, 100vw"
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-8">
                    <h3 className="font-display text-2xl leading-none text-canvas sm:text-4xl">{cat.label}</h3>
                    <p className="mt-1 max-w-xs truncate text-xs text-canvas/85 sm:mt-2 sm:whitespace-normal sm:text-sm">
                      {cat.blurb}
                    </p>
                  </div>
                </div>
              </div>

              {/* Price list: 1-tap pre-select 2-col grid on mobile, classic editorial list on sm+ */}
              <div className="card p-2.5 sm:p-4 lg:col-span-7">
                <ul className="grid grid-cols-2 gap-2 sm:block sm:divide-y sm:divide-line">
                  {cat.services.map((s, i) => {
                    const isPicked = picked.includes(s.name);
                    return (
                      <motion.li
                        key={s.name}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.3, ease, delay: 0.02 + i * 0.02 }}
                      >
                        {/* Mobile: 1-tap pre-select toggle button */}
                        <button
                          type="button"
                          aria-pressed={isPicked}
                          onClick={() => togglePick(s.name)}
                          className={`flex h-full w-full cursor-pointer flex-col justify-between rounded-2xl border p-2.5 text-left transition-colors sm:hidden ${
                            isPicked
                              ? "border-gold bg-gold/[0.08]"
                              : "border-line/80 bg-canvas/55 hover:border-ink/25"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-1.5">
                            <p className="line-clamp-2 text-[0.8rem] leading-snug font-semibold text-ink">
                              {s.name}
                            </p>
                            <span
                              aria-hidden
                              className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border transition-colors ${
                                isPicked
                                  ? "border-gold bg-gold text-espresso"
                                  : "border-line bg-card text-transparent"
                              }`}
                            >
                              <Check className="h-2.5 w-2.5" strokeWidth={3} />
                            </span>
                          </div>
                          <div className="mt-2 flex items-baseline justify-between gap-1">
                            <span className="truncate text-[0.66rem] text-stone/75">
                              {s.duration ?? s.note ?? ""}
                            </span>
                            <span className="flex shrink-0 items-baseline gap-1 text-right">
                              {s.from && (
                                <span className="text-[0.6rem] tracking-wide text-stone/70 uppercase">from</span>
                              )}
                              <span className="price text-sm">{formatINR(s.price)}</span>
                            </span>
                          </div>
                        </button>

                        {/* Desktop / tablet: editorial row linking to /book */}
                        <Link
                          href={`/book?service=${encodeURIComponent(s.name)}`}
                          className="hidden items-center justify-between gap-3 px-4 py-4 transition-colors hover:bg-canvas/40 sm:flex"
                        >
                          <div className="min-w-0">
                            <p className="text-base font-medium text-ink">{s.name}</p>
                            {(s.duration || s.note) && (
                              <p className="mt-1 flex items-center gap-1.5 text-xs text-stone/80">
                                {s.duration && (
                                  <>
                                    <Clock className="h-3.5 w-3.5" aria-hidden /> {s.duration}
                                  </>
                                )}
                                {s.note && <span>{s.duration ? " · " : ""}{s.note}</span>}
                              </p>
                            )}
                          </div>
                          <div className="flex shrink-0 items-baseline gap-1 text-right">
                            {s.from && (
                              <span className="text-[0.65rem] tracking-wide text-stone/70 uppercase">from</span>
                            )}
                            <span className="price text-lg">{formatINR(s.price)}</span>
                          </div>
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>

                <div className="mt-3 flex flex-col items-start justify-between gap-2 border-t border-line px-1 pt-3 pb-1 sm:mt-0 sm:flex-row sm:items-center sm:px-4 sm:pt-5 sm:pb-3">
                  <p className="text-[0.7rem] text-stone/80 sm:text-xs">
                    <span className="sm:hidden">
                      {picked.length > 0
                        ? `${picked.length} service${picked.length > 1 ? "s" : ""} selected — tap Book below.`
                        : "Tap any service to pre-select for booking."}
                    </span>
                    <span className="hidden sm:inline">
                      Final price is confirmed at the salon before we begin.
                    </span>
                  </p>
                  <Link
                    href={bookHref}
                    className="group inline-flex items-center gap-1.5 text-xs font-semibold text-ink sm:text-sm"
                  >
                    {picked.length > 0 ? `Book ${picked.length} selected` : `Book ${cat.label.toLowerCase()} service`}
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
