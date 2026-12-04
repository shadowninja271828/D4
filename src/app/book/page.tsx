import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, Clock, MapPin, Phone, Star } from "lucide-react";
import { Header } from "@/components/Header";
import { BookingForm } from "@/components/BookingForm";
import { Reveal } from "@/components/motion";
import { salon } from "@/data/salon";

const BOOK_SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://samplesaloon-eight.vercel.app";
const BOOK_TITLE = `Reserve your chair · ${salon.name}`;
const BOOK_DESCRIPTION = `Book your haircut, beard trim, facial or bridal appointment at ${salon.name}, ${salon.address.city}. Pick services, date and time, and confirm on WhatsApp in seconds.`;
const OG_IMAGE =
  "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=1200&h=630&fit=crop&q=80&auto=format&fm=jpg";

export const metadata: Metadata = {
  title: "Book an appointment",
  description: BOOK_DESCRIPTION,
  openGraph: {
    title: BOOK_TITLE,
    description: BOOK_DESCRIPTION,
    url: `${BOOK_SITE_URL}/book/`,
    siteName: salon.name,
    type: "website",
    locale: "en_IN",
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: BOOK_TITLE,
        type: "image/jpeg",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: BOOK_TITLE,
    description: BOOK_DESCRIPTION,
    images: [OG_IMAGE],
  },
};

export default function BookPage() {
  return (
    <>
      <Header hideBook />
      <main className="flex-1 pt-20 pb-8 sm:pt-24 sm:pb-12">
        <div className="container-x">
          {/* Top bar: back link + compact mobile rating/call */}
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              className="group inline-flex items-center gap-1.5 text-xs font-medium text-stone transition-colors hover:text-ink sm:text-sm"
            >
              <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-1 sm:h-4 sm:w-4" />
              Back to home
            </Link>
            <a
              href={salon.phoneHref}
              className="inline-flex items-center gap-1.5 rounded-full border border-line bg-card px-3 py-1 text-xs font-semibold text-ink lg:hidden"
            >
              <Phone className="h-3 w-3 text-gold" /> Call salon
            </a>
          </div>

          <div className="mt-3 grid items-start gap-5 lg:mt-6 lg:grid-cols-12 lg:gap-10">
            {/* Concise sticky left column */}
            <aside className="lg:sticky lg:top-24 lg:col-span-4">
              <Reveal>
                <p className="eyebrow hidden lg:inline-flex">Appointments</p>
                <h1 className="text-[1.85rem] leading-[1.04] font-medium sm:text-4xl lg:mt-3 lg:text-5xl">
                  Reserve your <span className="italic text-gold">chair</span>
                </h1>
                <p className="mt-1.5 text-xs leading-relaxed sm:mt-2.5 sm:text-sm">
                  3 quick steps — confirm directly on WhatsApp, no advance payment needed.
                </p>
              </Reveal>

              {/* Desktop salon info card (hidden on mobile so booking widget starts immediately above the fold) */}
              <Reveal delay={0.08} className="card mt-6 hidden space-y-3 p-5 text-sm lg:block">
                <div className="flex items-center gap-2 border-b border-line pb-3 text-xs font-medium text-ink">
                  <Star className="h-3.5 w-3.5 fill-gold text-gold" aria-hidden />
                  <span className="tabular-nums">{salon.rating} on Google</span>
                  <span className="text-stone/70">· {salon.reviewCount} reviews</span>
                </div>
                <p className="flex gap-2.5">
                  <MapPin className="h-4 w-4 shrink-0 translate-y-0.5 text-gold" aria-hidden />
                  <span>
                    <strong className="font-semibold text-ink">{salon.address.line1}</strong>,{" "}
                    {salon.address.line2}
                  </span>
                </p>
                <p className="flex gap-2.5">
                  <Clock className="h-4 w-4 shrink-0 translate-y-0.5 text-gold" aria-hidden />
                  <span>Wed – Mon, 9 AM – 9 PM (Sun 8 AM) · Closed Tuesday</span>
                </p>
                <p className="flex gap-2.5">
                  <Phone className="h-4 w-4 shrink-0 translate-y-0.5 text-gold" aria-hidden />
                  <a href={salon.phoneHref} className="font-semibold text-ink hover:underline">
                    {salon.phoneDisplay}
                  </a>
                </p>
              </Reveal>
            </aside>

            {/* Guided 3-step booking card */}
            <div className="min-w-0 lg:col-span-8">
              <Suspense fallback={<div className="card h-[30rem] animate-pulse" />}>
                <BookingForm />
              </Suspense>

              {/* Subtle 1-line salon info footer on mobile */}
              <p className="mt-4 text-center text-[0.72rem] text-stone/80 lg:hidden">
                {salon.address.line1}, {salon.address.city} · Closed Tuesdays ·{" "}
                <a href={salon.phoneHref} className="font-semibold text-ink underline-offset-2 hover:underline">
                  {salon.phoneDisplay}
                </a>
              </p>
            </div>
          </div>
        </div>
      </main>
    </>
  );
}
