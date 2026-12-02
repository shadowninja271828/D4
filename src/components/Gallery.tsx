"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { images } from "@/data/salon";
import { Reveal, fadeUp, stagger } from "@/components/motion";

export function Gallery() {
  return (
    <section id="gallery" className="py-20 sm:py-28">
      <div className="container-x">
        <Reveal className="text-center">
          <p className="eyebrow justify-center">Lookbook</p>
          <h2 className="mt-4 text-4xl font-medium sm:text-5xl">
            Details that <span className="italic text-gold">make the look</span>
          </h2>
          <p className="mx-auto mt-4 max-w-md text-[0.95rem]">
            Inspiration for your next visit. Bring a photo and we&apos;ll make it work for you.
          </p>
        </Reveal>

        <motion.ul
          variants={stagger}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "0px 0px -15% 0px" }}
          className="mt-12 columns-2 gap-3 sm:gap-4 md:columns-3 lg:columns-4"
        >
          {images.gallery.map((img) => (
            <motion.li
              key={img.src}
              variants={fadeUp}
              className="group relative mb-3 break-inside-avoid overflow-hidden rounded-2xl sm:mb-4"
            >
              <div className={`relative ${"tall" in img && img.tall ? "aspect-[3/4]" : "aspect-square"}`}>
                <Image
                  src={img.src}
                  alt={img.alt}
                  fill
                  sizes="(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw"
                  className="object-cover transition-transform duration-[1.2s] ease-out group-hover:scale-[1.04]"
                />
              </div>
            </motion.li>
          ))}
        </motion.ul>
        <p className="mt-6 text-center text-[0.7rem] text-stone/60">Photography via Unsplash</p>
      </div>
    </section>
  );
}
