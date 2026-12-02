import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { ArrowLeft, Clock, MapPin, Phone } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BookingForm } from "@/components/BookingForm";
import { Reveal } from "@/components/motion";
import { images, salon } from "@/data/salon";

export const metadata: Metadata = {
  title: "Book an appointment",
  description: `Book your haircut, beard trim, facial or bridal appointment at ${salon.name}, Champadanga. Choose a service, date and time, and confirm on WhatsApp in seconds.`,
};

export default function BookPage() {
  return (
    <>
      <Header />
      <main className="flex-1 pt-24 pb-16 sm:pt-32 sm:pb-24">
        <div className="container-x">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 text-sm font-medium text-stone transition-colors hover:text-ink"
          >
            <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" /> Back to home
          </Link>

          <div className="mt-6 grid gap-10 lg:grid-cols-12 lg:gap-14">
            {/* Intro + side info */}
            <aside className="lg:col-span-4">
              <Reveal>
                <p className="eyebrow">Appointments</p>
                <h1 className="mt-4 text-[2.6rem] leading-[1.02] font-medium sm:text-5xl">
                  Reserve your <span className="italic text-gold">chair</span>
                </h1>
                <p className="mt-5 leading-relaxed">
                  Choose a service and time. We&apos;ll confirm on WhatsApp, usually within a few
                  minutes during opening hours.
                </p>
              </Reveal>

              <Reveal delay={0.1} className="mt-8 hidden overflow-hidden rounded-3xl lg:block">
                <div className="relative aspect-[4/3]">
                  <Image src={images.tools.src} alt={images.tools.alt} fill sizes="30vw" className="object-cover" />
                </div>
              </Reveal>

              <Reveal delay={0.15} className="mt-8 space-y-4 text-sm">
                <p className="flex gap-3">
                  <MapPin className="h-4 w-4 shrink-0 translate-y-0.5 text-gold" aria-hidden />
                  <span>
                    {salon.address.line1}, {salon.address.line2}
                  </span>
                </p>
                <p className="flex gap-3">
                  <Clock className="h-4 w-4 shrink-0 translate-y-0.5 text-gold" aria-hidden />
                  <span>Wed – Mon, 9 AM – 9 PM (Sunday from 8 AM) · Closed Tuesday</span>
                </p>
                <p className="flex gap-3">
                  <Phone className="h-4 w-4 shrink-0 translate-y-0.5 text-gold" aria-hidden />
                  <a href={salon.phoneHref} className="font-semibold text-ink hover:underline">
                    {salon.phoneDisplay}
                  </a>
                </p>
              </Reveal>
            </aside>

            {/* Form */}
            <div className="min-w-0 lg:col-span-8">
              <Suspense fallback={<div className="card h-[40rem] animate-pulse" />}>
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
