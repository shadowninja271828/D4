import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, Clock, MapPin, Phone } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BookingForm } from "@/components/BookingForm";
import { Reveal } from "@/components/motion";
import { salon } from "@/data/salon";

export const metadata: Metadata = {
  title: "Book an appointment",
  description: `Book your haircut, beard trim, facial or bridal appointment at ${salon.name}, Champadanga. Choose services, pick a date and time, and confirm on WhatsApp in seconds.`,
};

export default function BookPage() {
  return (
    <>
      <Header />
      <main className="flex-1 pt-20 pb-14 sm:pt-28 sm:pb-20">
        <div className="container-x">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 text-sm font-medium text-stone transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to home
          </Link>

          <div className="mt-5 grid items-start gap-6 lg:grid-cols-12 lg:gap-10">
            {/* Concise sticky left column */}
            <aside className="lg:sticky lg:top-24 lg:col-span-4">
              <Reveal>
                <p className="eyebrow">Appointments</p>
                <h1 className="mt-3 text-[2.25rem] leading-[1.02] font-medium sm:text-5xl">
                  Reserve your <span className="italic text-gold">chair</span>
                </h1>
                <p className="mt-3 text-[0.95rem] leading-relaxed">
                  Pick your services and slot — confirm directly on WhatsApp in seconds.
                </p>
              </Reveal>

              {/* Compact salon info card */}
              <Reveal delay={0.08} className="card mt-5 space-y-3 p-4 text-xs sm:p-5 sm:text-sm">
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

            {/* Compact 3-step interactive booking card */}
            <div className="min-w-0 lg:col-span-8">
              <Suspense fallback={<div className="card h-[32rem] animate-pulse" />}>
                <BookingForm />
              </Suspense>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
