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
    <section id="reviews" className="pb-20 sm:pb-28">
      <div className="container-x">
        <Reveal className="relative overflow-hidden rounded-[2rem] bg-espresso px-6 py-14 text-center sm:px-12 sm:py-16">
          {/* soft warm glow for depth */}
          <div
            aria-hidden
            className="pointer-events-none absolute -top-1/2 left-1/2 h-[120%] w-[80%] -translate-x-1/2 rounded-full bg-gold/15 blur-3xl"
          />
          <div className="relative">
            <p className="text-[0.7rem] font-semibold tracking-[0.28em] text-gold uppercase">Google reviews</p>
            <p className="mt-5 font-display text-7xl leading-none text-canvas sm:text-8xl">
              {salon.rating.toFixed(1)}
            </p>
            <div className="mt-4 flex justify-center gap-1" aria-label={`${salon.rating} out of 5 stars`}>
              {[0, 1, 2, 3, 4].map((i) => (
                <Star
                  key={i}
                  aria-hidden
                  className={`h-5 w-5 text-gold ${
                    i < full ? "fill-gold" : i === full && half ? "fill-gold/50" : "fill-transparent"
                  }`}
                />
              ))}
            </div>
            <p className="mx-auto mt-5 max-w-md text-canvas/75">
              Based on {salon.reviewCount} reviews from people in our neighbourhood. Visited us?
              We&apos;d love to hear how it went.
            </p>
            <a
              href={salon.links.reviews}
              target="_blank"
              rel="noopener noreferrer"
              id="reviews-google"
              className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-canvas px-6 text-sm font-semibold text-ink transition-transform duration-300 hover:-translate-y-0.5"
            >
              Read &amp; write reviews <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </Reveal>

        {reviews.length > 0 && (
          <motion.ul
            variants={stagger}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "0px 0px -10% 0px" }}
            className="mt-6 grid gap-4 md:grid-cols-3"
          >
            {reviews.map((r) => (
              <motion.li
                key={r.author}
                variants={fadeUp}
                className="card flex flex-col justify-between p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex gap-0.5" aria-label={`${r.rating} out of 5 stars`}>
                      {[0, 1, 2, 3, 4].map((i) => (
                        <Star
                          key={i}
                          aria-hidden
                          className={`h-4 w-4 text-gold ${i < r.rating ? "fill-gold" : "fill-transparent"}`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-stone/70">{r.date}</span>
                  </div>
                  <p className="mt-4 text-[0.95rem] leading-relaxed text-ink/90">&ldquo;{r.text}&rdquo;</p>
                </div>

                <div className="mt-6 flex items-center gap-3 border-t border-line pt-4">
                  <span
                    aria-hidden
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sand text-xs font-semibold text-ink"
                  >
                    {initials(r.author)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{r.author}</p>
                    <p className="text-xs text-stone/80">{r.service} · Google</p>
                  </div>
                </div>
              </motion.li>
            ))}
          </motion.ul>
        )}
      </div>
    </section>
  );
}
