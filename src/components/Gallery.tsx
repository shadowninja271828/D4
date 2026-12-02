"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { images } from "@/data/salon";
import { Reveal, ease, fadeUp, stagger } from "@/components/motion";

const AUTOPLAY_MS = 3800;

export function Gallery() {
  const photos = images.gallery;
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  // Auto-advance the mobile carousel unless the user is interacting with it.
  useEffect(() => {
    if (paused) return;
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % photos.length);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [paused, photos.length]);

  const prev = () => setIndex((i) => (i - 1 + photos.length) % photos.length);
  const next = () => setIndex((i) => (i + 1) % photos.length);

  return (
    <section id="gallery" className="py-12 sm:py-24">
      <div className="container-x">
        <Reveal className="text-center">
          <p className="eyebrow justify-center">Lookbook</p>
          <h2 className="mt-3 text-3xl font-medium sm:mt-4 sm:text-5xl">
            Details that <span className="italic text-gold">make the look</span>
          </h2>
          <p className="mx-auto mt-2.5 max-w-md text-sm sm:mt-4 sm:text-[0.95rem]">
            Inspiration for your next visit. Bring a photo and we&apos;ll make it work for you.
          </p>
        </Reveal>

        {/* Mobile: compact live auto-playing carousel (avoids long vertical collage scroll) */}
        <div
          className="relative mt-6 md:hidden"
          onTouchStart={() => setPaused(true)}
          onTouchEnd={() => setPaused(false)}
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
        >
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl bg-sand shadow-soft">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={photos[index].src}
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -24 }}
                transition={{ duration: 0.4, ease }}
                drag="x"
                dragConstraints={{ left: 0, right: 0 }}
                dragElastic={0.2}
                onDragEnd={(_, info) => {
                  if (info.offset.x < -40) next();
                  else if (info.offset.x > 40) prev();
                }}
                className="absolute inset-0 cursor-grab active:cursor-grabbing"
              >
                <Image
                  src={photos[index].src}
                  alt={photos[index].alt}
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/65 via-ink/15 to-transparent p-4 pt-10">
                  <p className="text-xs font-medium text-canvas/90">{photos[index].alt}</p>
                </div>
              </motion.div>
            </AnimatePresence>

            <button
              type="button"
              aria-label="Previous photo"
              onClick={prev}
              className="absolute top-1/2 left-2.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-canvas/20 bg-ink/45 text-canvas backdrop-blur-md"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              aria-label="Next photo"
              onClick={next}
              className="absolute top-1/2 right-2.5 flex h-9 w-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-canvas/20 bg-ink/45 text-canvas backdrop-blur-md"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* Dot indicators */}
          <div className="mt-3 flex items-center justify-center gap-1.5">
            {photos.map((img, i) => (
              <button
                key={img.src}
                type="button"
                aria-label={`View photo ${i + 1}`}
                aria-current={i === index ? "true" : undefined}
                onClick={() => setIndex(i)}
                className={`h-1.5 cursor-pointer rounded-full transition-all duration-300 ${
                  i === index ? "w-6 bg-espresso" : "w-1.5 bg-line"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Desktop / tablet: editorial masonry grid */}
        <motion.ul
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "0px 0px -15% 0px" }}
          className="mt-12 hidden columns-3 gap-4 md:block lg:columns-4"
        >
          {photos.map((img) => (
            <motion.li
              key={img.src}
              variants={fadeUp}
              className="group relative mb-4 break-inside-avoid overflow-hidden rounded-2xl"
            >
              <div className={`relative ${"tall" in img && img.tall ? "aspect-[3/4]" : "aspect-square"}`}>
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="(min-width: 1024px) 25vw, 33vw"
                  className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
                />
              </div>
            </motion.li>
          ))}
        </motion.ul>
        <p className="mt-4 text-center text-[0.7rem] text-stone/60 sm:mt-6">Photography via Unsplash</p>
      </div>
    </section>
  );
}
