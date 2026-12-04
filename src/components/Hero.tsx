"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";
import { ArrowRight, MapPin, Phone, Star } from "lucide-react";
import { images, salon } from "@/data/salon";
import { ease } from "@/components/motion";

export function Hero() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], ["0%", "12%"]);

  const line = {
    hidden: { opacity: 0, y: 28 },
    show: (i: number) => ({ opacity: 1, y: 0, transition: { duration: 0.9, ease, delay: 0.15 + i * 0.1 } }),
  };

  return (
    <section ref={ref} className="relative overflow-hidden pt-16 pb-6 sm:pt-32 md:pb-24">
      <div className="container-x grid items-center gap-5 sm:gap-7 md:grid-cols-12 md:gap-8">
        {/* Copy */}
        <div className="md:col-span-6 lg:col-span-5">
          <motion.p initial="hidden" animate="show" custom={0} variants={line} className="eyebrow">
            Unisex salon · {salon.address.locality}
          </motion.p>

          <h1 className="mt-3 text-[2.35rem] leading-[0.98] font-medium sm:mt-5 sm:text-6xl lg:text-[4.6rem]">
            <motion.span initial="hidden" animate="show" custom={1} variants={line} className="block">
              Crafted cuts
            </motion.span>
            <motion.span initial="hidden" animate="show" custom={2} variants={line} className="block italic text-gold">
              for the whole
            </motion.span>
            <motion.span initial="hidden" animate="show" custom={3} variants={line} className="block">
              family.
            </motion.span>
          </h1>

          <motion.p
            initial="hidden"
            animate="show"
            custom={4}
            variants={line}
            className="mt-3 max-w-md text-sm leading-relaxed sm:mt-6 sm:text-[1.02rem]"
          >
            Sharp fades, soft layers, calm facials and wedding-day looks. Local, friendly
            and with honest prices, right on {salon.address.street}.
          </motion.p>

          <motion.div
            initial="hidden"
            animate="show"
            custom={5}
            variants={line}
            className="mt-4 grid grid-cols-2 gap-2.5 sm:mt-8 sm:flex sm:flex-row sm:gap-3"
          >
            <Link href="/book" id="hero-book" className="btn-primary group min-h-11! px-3.5! sm:min-h-12! sm:px-6!">
              <span className="sm:hidden">Book now</span>
              <span className="hidden sm:inline">Book an appointment</span>
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Link>
            <a href={salon.phoneHref} id="hero-call" className="btn-ghost min-h-11! px-3.5! sm:min-h-12! sm:px-6!">
              <Phone className="h-4 w-4" />
              <span className="sm:hidden">Call</span>
              <span className="hidden sm:inline">{salon.phoneDisplay}</span>
            </a>
          </motion.div>

          <motion.div
            initial="hidden"
            animate="show"
            custom={6}
            variants={line}
            className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 border-t border-line pt-3.5 text-xs sm:mt-9 sm:gap-x-6 sm:pt-6 sm:text-sm"
          >
            <a
              href={salon.links.reviews}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 transition-colors hover:text-ink"
            >
              <span className="flex" aria-hidden>
                {[0, 1, 2, 3, 4].map((i) => {
                  const full = Math.floor(salon.rating);
                  const half = salon.rating - full >= 0.5;
                  return (
                    <Star
                      key={i}
                      className={`h-3.5 w-3.5 text-gold sm:h-4 sm:w-4 ${
                        i < full ? "fill-gold" : i === full && half ? "fill-gold/50" : "fill-transparent"
                      }`}
                    />
                  );
                })}
              </span>
              <span>
                <strong className="font-semibold text-ink tabular-nums">{salon.rating}</strong> on Google
                <span className="text-stone/70"> · {salon.reviewCount} reviews</span>
              </span>
            </a>
            <span className="flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-gold sm:h-4 sm:w-4" /> {salon.address.locality}, {salon.address.city}
            </span>
          </motion.div>
        </div>

        {/* Imagery */}
        <div className="relative md:col-span-6 lg:col-span-7">
          <motion.div
            initial={{ opacity: 0, scale: 0.96, clipPath: "inset(8% 8% 8% 8% round 2rem)" }}
            animate={{ opacity: 1, scale: 1, clipPath: "inset(0% 0% 0% 0% round 2rem)" }}
            transition={{ duration: 1.2, ease, delay: 0.1 }}
            className="relative h-52 overflow-hidden rounded-[1.5rem] shadow-lift sm:h-auto sm:aspect-[5/5] sm:rounded-[2rem] lg:ml-10"
          >
            <motion.div style={{ y: imgY }} className="absolute -inset-y-[8%] inset-x-0">
              <Image
                src={images.hero.src}
                alt={images.hero.alt}
                fill
                priority
                sizes="(min-width: 1024px) 55vw, (min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            </motion.div>
            <div className="absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent" />
          </motion.div>

          {/* Floating detail card */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease, delay: 0.8 }}
            className="card absolute -bottom-6 left-4 w-[15.5rem] p-3 sm:left-0 sm:w-72 lg:-left-2"
          >
            <div className="flex items-center gap-3">
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-2xl">
                <Image src={images.tools.src} alt={images.tools.alt} fill sizes="64px" className="object-cover" />
              </div>
              <div>
                <p className="font-display text-lg leading-tight text-ink">Men&apos;s haircut</p>
                <p className="mt-0.5 text-xs">
                  from <span className="price text-sm">₹100</span> · 30 min
                </p>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
