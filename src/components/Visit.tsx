"use client";

import { useEffect, useState } from "react";
import { ArrowUpRight, ChevronDown, Clock, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
import { hours, salon, to12h, whatsappLink } from "@/data/salon";
import { Reveal } from "@/components/motion";

/** Current open/closed state, computed only in the browser (static export safe). */
function useToday() {
  const [state, setState] = useState<{ day: number; open: boolean } | null>(null);
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const d = now.getDay();
      const h = hours[d];
      let open = false;
      if (h.open && h.close) {
        const mins = now.getHours() * 60 + now.getMinutes();
        const [oh, om] = h.open.split(":").map(Number);
        const [ch, cm] = h.close.split(":").map(Number);
        open = mins >= oh * 60 + om && mins < ch * 60 + cm;
      }
      setState({ day: d, open });
    };
    tick();
    const id = setInterval(tick, 60_000);
    return () => clearInterval(id);
  }, []);
  return state;
}

function MapCard() {
  const [showEmbed, setShowEmbed] = useState(false);
  const [embedError, setEmbedError] = useState(false);

  if (showEmbed && !embedError) {
    return (
      <div className="relative h-80 sm:h-[28rem] lg:h-full lg:min-h-[34rem]">
        <iframe
          title={`Interactive map showing ${salon.name}`}
          src={salon.links.mapEmbed}
          onError={() => setEmbedError(true)}
          className="h-full w-full grayscale-[25%] sepia-[10%]"
          referrerPolicy="no-referrer-when-downgrade"
          allowFullScreen
        />
        <div className="absolute top-3 right-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setShowEmbed(false)}
            className="cursor-pointer rounded-full border border-line bg-card/95 px-3 py-1.5 text-xs font-semibold text-ink shadow-soft backdrop-blur-sm transition-colors hover:bg-card"
          >
            Close map
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex min-h-[20rem] flex-col items-center justify-center overflow-hidden bg-sand/90 px-5 py-8 text-center sm:min-h-[28rem] sm:p-8 lg:h-full lg:min-h-[34rem]">
      {/* Subtle decorative road/grid lines */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            "linear-gradient(to right, #b48a5a33 1px, transparent 1px), linear-gradient(to bottom, #b48a5a33 1px, transparent 1px)",
          backgroundSize: "36px 36px",
        }}
      />
      <div className="relative flex w-full max-w-sm flex-col items-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-espresso text-gold shadow-soft">
          <MapPin className="h-5 w-5" aria-hidden />
        </span>
        <p className="mt-3 font-display text-2xl font-medium text-ink">{salon.name}</p>
        <p className="mt-1.5 text-xs leading-relaxed text-stone sm:text-sm">
          {salon.address.line1}, {salon.address.line2}
        </p>
        <p className="mt-1 text-[0.7rem] leading-relaxed text-stone/80">
          {salon.address.landmark} · {salon.address.plusCode}
        </p>
        <div className="mt-5 flex w-full flex-col items-center justify-center gap-2.5 sm:w-auto sm:flex-row sm:flex-wrap">
          <a
            href={salon.links.directions}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary min-h-11! w-full max-w-[16rem] px-5! text-xs! sm:min-h-10! sm:w-auto sm:max-w-none"
          >
            Open in Google Maps <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
          <button
            type="button"
            id="load-inline-map"
            onClick={() => {
              setEmbedError(false);
              setShowEmbed(true);
            }}
            className="btn-ghost min-h-11! w-full max-w-[16rem] px-4! text-xs! sm:min-h-10! sm:w-auto sm:max-w-none"
          >
            <MapPin className="h-3.5 w-3.5 text-gold" /> Load map here
          </button>
        </div>
        {embedError && (
          <p className="mt-2.5 text-[0.7rem] text-stone/80">
            Embedded map is blocked in this browser — use &ldquo;Open in Google Maps&rdquo; above.
          </p>
        )}
      </div>
    </div>
  );
}

export function Visit() {
  const today = useToday();
  const [hoursOpen, setHoursOpen] = useState(false);

  const todayHours = today ? hours[today.day] : null;
  const todaySummary =
    todayHours?.open && todayHours?.close
      ? `${todayHours.day}: ${to12h(todayHours.open)} – ${to12h(todayHours.close)}`
      : todayHours
        ? `${todayHours.day}: Closed`
        : "Wed – Mon, 9 AM – 9 PM · Closed Tue";

  return (
    <section id="visit" className="bg-sand/70 py-10 sm:py-24">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow">Visit us</p>
          <h2 className="mt-3 text-3xl font-medium sm:mt-4 sm:text-5xl">
            Find us on <span className="italic text-gold">Champadanga Road</span>
          </h2>
        </Reveal>

        <div className="mt-5 grid gap-4 sm:mt-10 sm:gap-6 lg:grid-cols-12">
          {/* Info card */}
          <Reveal delay={0.05} className="card flex flex-col p-5 sm:p-8 lg:col-span-5">
            <div className="flex gap-3 sm:gap-4">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-gold sm:h-5 sm:w-5" aria-hidden />
              <address className="text-sm not-italic sm:text-base">
                <p className="font-semibold text-ink">{salon.name}</p>
                <p className="mt-1 leading-relaxed">
                  {salon.address.line1}, {salon.address.line2}
                </p>
                <p className="mt-1.5 text-xs text-stone/80 sm:text-sm">
                  {salon.address.landmark} · {salon.address.plusCode}
                </p>
              </address>
            </div>

            <div className="mt-5 flex gap-3 border-t border-line pt-5 sm:mt-7 sm:gap-4 sm:pt-7">
              <Clock className="mt-1 h-4 w-4 shrink-0 text-gold sm:h-5 sm:w-5" aria-hidden />
              <div className="w-full">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-ink sm:text-base">Opening hours</p>
                  {today && (
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        today.open ? "bg-emerald-900/8 text-emerald-800" : "bg-ink/5 text-stone"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${today.open ? "bg-emerald-700" : "bg-stone/60"}`} />
                      {today.open ? "Open now" : "Closed now"}
                    </span>
                  )}
                </div>

                {/* Mobile compact summary toggle */}
                <button
                  type="button"
                  onClick={() => setHoursOpen((o) => !o)}
                  aria-expanded={hoursOpen}
                  className="mt-2 flex w-full cursor-pointer items-center justify-between rounded-xl bg-canvas px-3 py-2 text-xs font-medium text-ink sm:hidden"
                >
                  <span className="tabular-nums">{todaySummary}</span>
                  <ChevronDown
                    className={`h-4 w-4 text-stone transition-transform ${hoursOpen ? "rotate-180" : ""}`}
                    aria-hidden
                  />
                </button>

                <ul className={`mt-2.5 space-y-1 text-xs sm:mt-3 sm:block sm:space-y-1.5 sm:text-sm ${hoursOpen ? "block" : "hidden"}`}>
                  {[1, 2, 3, 4, 5, 6, 0].map((i) => {
                    const h = hours[i];
                    const isToday = today?.day === i;
                    return (
                      <li
                        key={h.day}
                        className={`flex justify-between rounded-lg px-2 py-1 ${isToday ? "bg-canvas font-semibold text-ink" : ""}`}
                      >
                        <span>{h.day}</span>
                        <span className="tabular-nums">
                          {h.open && h.close ? `${to12h(h.open)} – ${to12h(h.close)}` : <em className="not-italic text-gold">Closed</em>}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-2 sm:mt-8 sm:gap-3">
              <a href={salon.phoneHref} id="visit-call" className="btn-ghost min-h-11! flex-col gap-1! px-2! py-2.5 text-xs!">
                <Phone className="h-4 w-4" /> Call
              </a>
              <a
                href={whatsappLink("Hi Devdas Family Saloon! I have a question.")}
                target="_blank"
                rel="noopener noreferrer"
                id="visit-whatsapp"
                className="btn-ghost min-h-11! flex-col gap-1! px-2! py-2.5 text-xs!"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
              <a
                href={salon.links.directions}
                target="_blank"
                rel="noopener noreferrer"
                id="visit-directions"
                className="btn-primary min-h-11! flex-col gap-1! px-2! py-2.5 text-xs!"
              >
                <Navigation className="h-4 w-4" /> Directions
              </a>
            </div>
          </Reveal>

          {/* Error-safe & Instagram/Facebook WebView-safe Map */}
          <Reveal delay={0.12} className="overflow-hidden rounded-3xl border border-line bg-card shadow-soft lg:col-span-7">
            <MapCard />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
