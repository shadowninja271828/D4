"use client";

import { motion } from "framer-motion";
import { ArrowUpRight, Star } from "lucide-react";
import { reviews, salon } from "@/data/salon";
import { Reveal, fadeUp, stagger } from "@/components/motion";

function initials(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function Reviews() {
  const full = Math.floor(salon.rating);
  const half = salon.rating - full >= 0.5;

  return (
    <section id="reviews" className="pb-14 sm:pb-20">
      <div className="container-x">
        <Reveal className="relative overflow-hidden rounded-[2rem] bg-espresso p-5 sm:p-8">
          {/* soft warm glow for depth */}
          <div
            aria-hidden
            className="pointer-events-none absolute -top-1/2 left-1/2 h-[120%] w-[80%] -translate-x-1/2 rounded-full bg-gold/15 blur-3xl"
          />

          {/* Compact header row: rating on the left, review CTA on the right */}
          <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <p className="font-display text-5xl leading-none text-canvas tabular-nums sm:text-6xl">
                {salon.rating.toFixed(1)}
              </p>
              <div>
                <div className="flex items-center gap-1" aria-label={`${salon.rating} out of 5 stars`}>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <Star
                      key={i}
                      aria-hidden
                      className={`h-4 w-4 text-gold ${
                        i < full ? "fill-gold" : i === full && half ? "fill-gold/50" : "fill-transparent"
                      }`}
                    />
                  ))}
                </div>
                <p className="mt-1 text-xs font-medium tracking-wide text-canvas/80 sm:text-sm">
                  Google reviews <span className="text-canvas/55">· {salon.reviewCount} reviews</span>
                </p>
              </div>
            </div>

            <a
              href={salon.links.reviews}
              target="_blank"
              rel="noopener noreferrer"
              id="reviews-google"
              className="inline-flex min-h-10 shrink-0 items-center justify-center gap-1.5 self-start rounded-full bg-canvas px-4 text-xs font-semibold text-ink transition-transform duration-300 hover:-translate-y-0.5 sm:self-auto sm:min-h-11 sm:px-5 sm:text-sm"
            >
              Read &amp; write reviews <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>

          {/* Merged compact review cards — horizontal swipe on mobile, 3-col grid on desktop */}
          {reviews.length > 0 && (
            <motion.ul
              variants={stagger}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              className="relative -mx-5 mt-5 flex snap-x snap-mandatory gap-3 overflow-x-auto border-t border-canvas/10 px-5 pt-5 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-3 md:overflow-visible md:px-0 [&::-webkit-scrollbar]:hidden"
            >
              {reviews.map((r) => (
                <motion.li
                  key={r.author}
                  variants={fadeUp}
                  className="flex w-[78vw] max-w-xs shrink-0 snap-center flex-col justify-between rounded-2xl border border-canvas/10 bg-canvas/[0.05] p-4 md:w-auto md:max-w-none"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex gap-0.5" aria-label={`${r.rating} out of 5 stars`}>
                        {[0, 1, 2, 3, 4].map((i) => (
                          <Star
                            key={i}
                            aria-hidden
                            className={`h-3.5 w-3.5 text-gold ${i < r.rating ? "fill-gold" : "fill-transparent"}`}
                          />
                        ))}
                      </div>
                      <span className="text-[0.7rem] text-canvas/50">{r.date}</span>
                    </div>
                    <p className="mt-2.5 text-xs leading-relaxed text-canvas/85 sm:text-[0.84rem]">
                      &ldquo;{r.text}&rdquo;
                    </p>
                  </div>

                  <div className="mt-3.5 flex items-center gap-2.5 border-t border-canvas/10 pt-3">
                    <span
                      aria-hidden
                      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-gold/20 text-[0.65rem] font-semibold text-gold"
                    >
                      {initials(r.author)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-canvas">{r.author}</p>
                      <p className="text-[0.68rem] text-canvas/55">{r.service} · Google</p>
                    </div>
                  </div>
                </motion.li>
              ))}
            </motion.ul>
          )}
        </Reveal>
      </div>
    </section>
  );
}
