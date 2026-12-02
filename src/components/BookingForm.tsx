"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, CircleCheck, MessageCircle, Phone } from "lucide-react";
import { categories, formatINR, hours, salon, to12h, whatsappLink } from "@/data/salon";
import { ease } from "@/components/motion";

type DayOption = { iso: string; dow: number; label: string; dayNum: string; month: string };

const DAYS_AHEAD = 14;
const SLOT_MINUTES = 30;
/** Last bookable slot starts this many minutes before closing. */
const LAST_SLOT_BUFFER = 30;

function toISODate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function buildDays(now: Date): DayOption[] {
  const out: DayOption[] = [];
  for (let i = 0; i < DAYS_AHEAD; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const h = hours[d.getDay()];
    if (!h.open) continue; // weekly off-day
    out.push({
      iso: toISODate(d),
      dow: d.getDay(),
      label: i === 0 ? "Today" : i === 1 ? "Tomorrow" : d.toLocaleDateString("en-IN", { weekday: "short" }),
      dayNum: String(d.getDate()),
      month: d.toLocaleDateString("en-IN", { month: "short" }),
    });
  }
  return out;
}

function buildSlots(day: DayOption | undefined, now: Date): string[] {
  if (!day) return [];
  const h = hours[day.dow];
  if (!h.open || !h.close) return [];
  const [oh, om] = h.open.split(":").map(Number);
  const [ch, cm] = h.close.split(":").map(Number);
  const start = oh * 60 + om;
  const end = ch * 60 + cm - LAST_SLOT_BUFFER;
  const isToday = day.iso === toISODate(now);
  // Same-day bookings need ~30 min notice.
  const earliest = isToday ? now.getHours() * 60 + now.getMinutes() + 30 : 0;
  const slots: string[] = [];
  for (let t = start; t <= end; t += SLOT_MINUTES) {
    if (t < earliest) continue;
    slots.push(`${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`);
  }
  return slots;
}

const allServices = categories.flatMap((c) => c.services.map((s) => ({ ...s, category: c.label })));

type Errors = Partial<Record<"name" | "phone" | "service" | "date" | "time", string>>;

/**
 * The visitor's clock, read once on the client. On the server (static export)
 * this is `null`, so date-dependent UI only renders after hydration.
 */
let clientNow: Date | null = null;
const noopSubscribe = () => () => {};
const getClientNow = () => (clientNow ??= new Date());
const getServerNow = () => null;

export function BookingForm() {
  const params = useSearchParams();
  const preset = params.get("service") ?? "";

  const now = useSyncExternalStore(noopSubscribe, getClientNow, getServerNow);
  const [service, setService] = useState(
    allServices.some((s) => s.name === preset) ? preset : ""
  );
  const [pickedDate, setDate] = useState("");
  const [pickedTime, setTime] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [sent, setSent] = useState<string | null>(null);

  const days = useMemo(() => (now ? buildDays(now) : []), [now]);
  // Default to the first day that still has free slots.
  const date = pickedDate || (now ? days.find((d) => buildSlots(d, now).length > 0)?.iso ?? "" : "");
  const selectedDay = days.find((d) => d.iso === date);
  const slots = useMemo(() => (now ? buildSlots(selectedDay, now) : []), [selectedDay, now]);
  // A previously picked time is ignored if it doesn't exist on the new day.
  const time = slots.includes(pickedTime) ? pickedTime : "";
  const chosen = allServices.find((s) => s.name === service);

  function validate(): Errors {
    const e: Errors = {};
    if (name.trim().length < 2) e.name = "Please enter your name.";
    const digits = phone.replace(/\D/g, "").replace(/^(91|0)(?=\d{10}$)/, "");
    if (!/^[6-9]\d{9}$/.test(digits)) e.phone = "Enter a valid 10-digit mobile number.";
    if (!service) e.service = "Choose a service.";
    if (!date) e.date = "Pick a day.";
    if (!time) e.time = "Pick a time.";
    return e;
  }

  function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      const first = Object.keys(e)[0];
      document.getElementById(`field-${first}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    const prettyDate = new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
    const msg = [
      `Hello ${salon.name}! I'd like to book an appointment.`,
      ``,
      `• Service: ${service}${chosen ? ` (${chosen.from ? "from " : ""}${formatINR(chosen.price)})` : ""}`,
      `• Date: ${prettyDate}`,
      `• Time: ${to12h(time)}`,
      `• Name: ${name.trim()}`,
      `• Phone: ${phone.trim()}`,
      notes.trim() ? `• Notes: ${notes.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");
    const url = whatsappLink(msg);
    setSent(url);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  return (
    <div className="card relative overflow-hidden p-5 sm:p-8">
      <AnimatePresence mode="wait" initial={false}>
        {sent ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.5, ease }}
            className="flex flex-col items-center py-12 text-center"
            role="status"
          >
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.1 }}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-sand"
            >
              <CircleCheck className="h-8 w-8 text-gold" strokeWidth={1.5} />
            </motion.div>
            <h2 className="mt-6 text-3xl font-medium sm:text-4xl">Almost done!</h2>
            <p className="mt-3 max-w-sm leading-relaxed">
              Your request is ready in WhatsApp. Just press <strong className="text-ink">Send</strong>. We&apos;ll
              reply to confirm your slot.
            </p>
            <div className="mt-8 flex w-full max-w-sm flex-col gap-3">
              <a href={sent} target="_blank" rel="noopener noreferrer" className="btn-primary">
                <MessageCircle className="h-4 w-4" /> Open WhatsApp again
              </a>
              <a href={salon.phoneHref} className="btn-ghost">
                <Phone className="h-4 w-4" /> Or call {salon.phoneDisplay}
              </a>
              <button type="button" onClick={() => setSent(null)} className="mt-2 text-sm text-stone underline-offset-4 hover:underline">
                Edit booking
              </button>
            </div>
          </motion.div>
        ) : (
          <motion.form
            key="form"
            noValidate
            onSubmit={onSubmit}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.4, ease }}
            className="space-y-9"
            aria-label="Appointment booking form"
          >
            {/* 1. Service */}
            <fieldset id="field-service">
              <Legend step={1}>Choose a service</Legend>
              <div className="relative mt-4">
                <select
                  id="booking-service"
                  value={service}
                  onChange={(e) => setService(e.target.value)}
                  aria-invalid={!!errors.service}
                  aria-describedby={errors.service ? "err-service" : undefined}
                  className="field cursor-pointer appearance-none pr-10"
                >
                  <option value="" disabled>
                    Select a service…
                  </option>
                  {categories.map((c) => (
                    <optgroup key={c.id} label={c.label}>
                      {c.services.map((s) => (
                        <option key={`${c.id}-${s.name}`} value={s.name}>
                          {s.name} · {s.from ? "from " : ""}
                          {formatINR(s.price)}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
                <span aria-hidden className="pointer-events-none absolute top-1/2 right-4 -translate-y-1/2 text-stone">
                  ▾
                </span>
              </div>
              <AnimatePresence>
                {chosen && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-3 overflow-hidden text-sm"
                  >
                    {chosen.category} · {chosen.duration ?? chosen.note} ·{" "}
                    <span className="price">
                      {chosen.from ? "from " : ""}
                      {formatINR(chosen.price)}
                    </span>
                  </motion.p>
                )}
              </AnimatePresence>
              <FieldError id="err-service" msg={errors.service} />
            </fieldset>

            {/* 2. Day */}
            <fieldset id="field-date" className="min-w-0">
              <Legend step={2}>Pick a day</Legend>
              <p className="mt-1 text-xs text-stone/80">We&apos;re closed on Tuesdays.</p>
              <div className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:-mx-8 sm:px-8 [&::-webkit-scrollbar]:hidden">
                {days.length === 0 &&
                  Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="h-[5.25rem] w-[4.5rem] shrink-0 animate-pulse rounded-2xl bg-sand" />
                  ))}
                {days.map((d) => {
                  const active = d.iso === date;
                  const full = now ? buildSlots(d, now).length === 0 : false;
                  return (
                    <button
                      key={d.iso}
                      type="button"
                      disabled={full}
                      onClick={() => setDate(d.iso)}
                      aria-pressed={active}
                      aria-label={`${d.label}, ${d.dayNum} ${d.month}${full ? " (no slots left)" : ""}`}
                      className={`relative flex h-[5.25rem] w-[4.5rem] shrink-0 cursor-pointer flex-col items-center justify-center rounded-2xl border text-center transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                        active ? "border-espresso text-canvas" : "border-line bg-canvas/60 text-ink hover:border-ink/30"
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="day-pill"
                          className="absolute inset-0 rounded-2xl bg-espresso"
                          transition={{ type: "spring", stiffness: 380, damping: 32 }}
                        />
                      )}
                      <span className={`relative text-[0.65rem] font-semibold tracking-wide uppercase ${active ? "text-canvas/75" : "text-stone/80"}`}>
                        {d.label}
                      </span>
                      <span className="relative mt-0.5 font-display text-2xl leading-none tabular-nums">{d.dayNum}</span>
                      <span className={`relative mt-0.5 text-[0.7rem] ${active ? "text-canvas/75" : "text-stone/80"}`}>{d.month}</span>
                    </button>
                  );
                })}
              </div>
              <FieldError id="err-date" msg={errors.date} />
            </fieldset>

            {/* 3. Time */}
            <fieldset id="field-time">
              <Legend step={3}>Pick a time</Legend>
              <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {slots.map((s) => {
                  const active = s === time;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setTime(s)}
                      aria-pressed={active}
                      className={`min-h-11 cursor-pointer rounded-xl border text-sm font-medium tabular-nums transition-all duration-200 ${
                        active
                          ? "border-espresso bg-espresso text-canvas shadow-soft"
                          : "border-line bg-canvas/60 text-ink hover:border-ink/30"
                      }`}
                    >
                      {to12h(s)}
                    </button>
                  );
                })}
                {now && date && slots.length === 0 && (
                  <p className="col-span-full text-sm">No more slots on this day. Please pick another day.</p>
                )}
              </div>
              <FieldError id="err-time" msg={errors.time} />
            </fieldset>

            {/* 4. Details */}
            <fieldset>
              <Legend step={4}>Your details</Legend>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <div id="field-name">
                  <label htmlFor="booking-name" className="mb-1.5 block text-sm font-medium text-ink">
                    Name
                  </label>
                  <input
                    id="booking-name"
                    type="text"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    aria-invalid={!!errors.name}
                    aria-describedby={errors.name ? "err-name" : undefined}
                    placeholder="Your full name"
                    className="field"
                  />
                  <FieldError id="err-name" msg={errors.name} />
                </div>
                <div id="field-phone">
                  <label htmlFor="booking-phone" className="mb-1.5 block text-sm font-medium text-ink">
                    Mobile number
                  </label>
                  <input
                    id="booking-phone"
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    aria-invalid={!!errors.phone}
                    aria-describedby={errors.phone ? "err-phone" : undefined}
                    placeholder="10-digit mobile"
                    className="field tabular-nums"
                  />
                  <FieldError id="err-phone" msg={errors.phone} />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="booking-notes" className="mb-1.5 block text-sm font-medium text-ink">
                    Notes <span className="font-normal text-stone/70">(optional)</span>
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Two people, a kid's haircut too, or a reference style"
                    className="field resize-none"
                  />
                </div>
              </div>
            </fieldset>

            {/* Summary + submit */}
            <div className="flex flex-col gap-4 rounded-2xl bg-sand/70 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
              <p className="text-sm leading-relaxed">
                {service && selectedDay && time ? (
                  <>
                    <span className="font-semibold text-ink">{service}</span> · {selectedDay.label} {selectedDay.dayNum}{" "}
                    {selectedDay.month} at <span className="font-semibold text-ink tabular-nums">{to12h(time)}</span>
                  </>
                ) : (
                  "Choose a service, day and time to continue."
                )}
              </p>
              <button type="submit" id="booking-submit" className="btn-primary group shrink-0">
                <MessageCircle className="h-4 w-4" /> Confirm on WhatsApp
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}

function Legend({ step, children }: { step: number; children: React.ReactNode }) {
  return (
    <legend className="flex items-center gap-3">
      <span className="flex h-7 w-7 items-center justify-center rounded-full border border-gold/60 text-xs font-semibold text-gold tabular-nums">
        {step}
      </span>
      <span className="font-display text-2xl text-ink">{children}</span>
    </legend>
  );
}

function FieldError({ id, msg }: { id: string; msg?: string }) {
  return (
    <AnimatePresence>
      {msg && (
        <motion.p
          id={id}
          role="alert"
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          className="mt-2 text-sm text-red-800"
        >
          {msg}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
