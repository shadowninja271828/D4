"use client";

import { useEffect, useState } from "react";
import { Clock, MapPin, MessageCircle, Navigation, Phone } from "lucide-react";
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

export function Visit() {
  const today = useToday();

  return (
    <section id="visit" className="bg-sand/70 py-20 sm:py-28">
      <div className="container-x">
        <Reveal>
          <p className="eyebrow">Visit us</p>
          <h2 className="mt-4 text-4xl font-medium sm:text-5xl">
            Find us on <span className="italic text-gold">Champadanga Road</span>
          </h2>
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Info card */}
          <Reveal delay={0.05} className="card flex flex-col p-6 sm:p-8 lg:col-span-5">
            <div className="flex gap-4">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-gold" aria-hidden />
              <address className="not-italic">
                <p className="font-semibold text-ink">{salon.name}</p>
                <p className="mt-1 leading-relaxed">
                  {salon.address.line1}
                  <br />
                  {salon.address.line2}
                </p>
                <p className="mt-2 text-sm text-stone/80">
                  {salon.address.landmark} · Plus code {salon.address.plusCode}
                </p>
              </address>
            </div>

            <div className="mt-7 flex gap-4 border-t border-line pt-7">
              <Clock className="mt-1 h-5 w-5 shrink-0 text-gold" aria-hidden />
              <div className="w-full">
                <div className="flex items-center justify-between">
                  <p className="font-semibold text-ink">Opening hours</p>
                  {today && (
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                        today.open ? "bg-emerald-900/8 text-emerald-800" : "bg-ink/5 text-stone"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${today.open ? "bg-emerald-700" : "bg-stone/60"}`} />
                      {today.open ? "Open now" : "Closed now"}
                    </span>
                  )}
                </div>
                <ul className="mt-3 space-y-1.5 text-sm">
                  {/* Start the week on Monday for readability */}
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

            <div className="mt-8 grid grid-cols-3 gap-2 sm:gap-3">
              <a href={salon.phoneHref} id="visit-call" className="btn-ghost flex-col gap-1! px-2! py-3 text-xs!">
                <Phone className="h-4 w-4" /> Call
              </a>
              <a
                href={whatsappLink("Hi Devdas Family Saloon! I have a question.")}
                target="_blank"
                rel="noopener noreferrer"
                id="visit-whatsapp"
                className="btn-ghost flex-col gap-1! px-2! py-3 text-xs!"
              >
                <MessageCircle className="h-4 w-4" /> WhatsApp
              </a>
              <a
                href={salon.links.directions}
                target="_blank"
                rel="noopener noreferrer"
                id="visit-directions"
                className="btn-primary flex-col gap-1! px-2! py-3 text-xs!"
              >
                <Navigation className="h-4 w-4" /> Directions
              </a>
            </div>
          </Reveal>

          {/* Map */}
          <Reveal delay={0.12} className="overflow-hidden rounded-3xl border border-line bg-card shadow-soft lg:col-span-7">
            <iframe
              title={`Map showing ${salon.name}`}
              src={salon.links.mapEmbed}
              className="h-[22rem] w-full grayscale-[35%] sepia-[12%] sm:h-[28rem] lg:h-full lg:min-h-[34rem]"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
