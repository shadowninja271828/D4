"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import {
  ArrowRight,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock,
  MessageCircle,
  Phone,
  Plus,
  Sparkles,
  X,
} from "lucide-react";
import { categories, formatINR, hours, OFF_DAY_INDEX, salon, to12h, whatsappLink, type Service } from "@/data/salon";
import { ease } from "@/components/motion";

/* ── Helpers ───────────────────────────────────────────────────────────── */

type ServiceItem = Service & { category: string; minutes: number };
type StepId = 1 | 2 | 3;
type PeriodId = "morning" | "afternoon" | "evening";

const SLOT_MINUTES = 30;
const LAST_SLOT_BUFFER = 30;
const MAX_MONTHS_AHEAD = 2;

function parseMinutes(duration?: string): number {
  if (!duration) return 0;
  const hr = duration.match(/(\d+)\s*hr/i);
  const min = duration.match(/(\d+)\s*min/i);
  return (hr ? Number(hr[1]) * 60 : 0) + (min ? Number(min[1]) : 0);
}

function formatDuration(totalMins: number): string {
  if (totalMins <= 0) return "";
  const h = Math.floor(totalMins / 60);
  const m = totalMins % 60;
  if (h && m) return `${h} hr ${m} min`;
  if (h) return `${h} hr`;
  return `${m} min`;
}

function toISODate(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function parseISODate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function shortDateLabel(iso: string) {
  const d = parseISODate(iso);
  return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
}

function buildSlotsForDate(iso: string, now: Date): string[] {
  const d = parseISODate(iso);
  const h = hours[d.getDay()];
  if (!h.open || !h.close) return [];
  const [oh, om] = h.open.split(":").map(Number);
  const [ch, cm] = h.close.split(":").map(Number);
  const start = oh * 60 + om;
  const end = ch * 60 + cm - LAST_SLOT_BUFFER;
  const isToday = iso === toISODate(now);
  const earliest = isToday ? now.getHours() * 60 + now.getMinutes() + 30 : 0;
  const out: string[] = [];
  for (let t = start; t <= end; t += SLOT_MINUTES) {
    if (t < earliest) continue;
    out.push(`${String(Math.floor(t / 60)).padStart(2, "0")}:${String(t % 60).padStart(2, "0")}`);
  }
  return out;
}

function getPeriod(slot: string): PeriodId {
  const hour = Number(slot.split(":")[0]);
  if (hour < 12) return "morning";
  if (hour < 17) return "afternoon";
  return "evening";
}

function findFirstAvailableISO(now: Date): string {
  for (let i = 0; i < 21; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    const iso = toISODate(d);
    if (buildSlotsForDate(iso, now).length > 0) return iso;
  }
  return toISODate(now);
}

const allServices: ServiceItem[] = categories.flatMap((c) =>
  c.services.map((s) => ({ ...s, category: c.label, minutes: parseMinutes(s.duration) }))
);
const byName = new Map(allServices.map((s) => [s.name, s]));

const FILTER_TABS: { id: string; label: string; names: string[] }[] = [
  {
    id: "popular",
    label: "Popular",
    names: [
      "Haircut",
      "Haircut + beard combo",
      "Beard trim & shape",
      "Haircut & styling",
      "Hair spa",
      "Fruit facial",
    ],
  },
  {
    id: "hair",
    label: "Hair",
    names: [
      "Haircut",
      "Kids haircut (under 10)",
      "Haircut & styling",
      "Blow-dry",
      "Hair spa",
      "Hair colour / black",
      "Global hair colour",
      "Highlights",
      "Keratin / smoothening",
    ],
  },
  {
    id: "beard",
    label: "Beard & Grooming",
    names: [
      "Beard trim & shape",
      "Clean shave",
      "Haircut + beard combo",
      "Head massage (oil)",
      "De-tan face pack",
    ],
  },
  {
    id: "skin",
    label: "Skin & Facial",
    names: [
      "Clean-up",
      "Fruit facial",
      "Gold facial",
      "Bleach (face)",
      "Threading (eyebrows)",
      "Waxing (full arms)",
      "De-tan face pack",
    ],
  },
  {
    id: "bridal",
    label: "Bridal / Packages",
    names: ["Groom package", "Party makeup", "Bridal makeup", "Saree draping & hair-do"],
  },
];

const PERIODS: { id: PeriodId; label: string; range: string }[] = [
  { id: "morning", label: "Morning", range: "9:00 – 11:30" },
  { id: "afternoon", label: "Afternoon", range: "12:00 – 4:30" },
  { id: "evening", label: "Evening", range: "5:00 – 8:30" },
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

/** Client-only clock (null during static export prerender). */
let clientNow: Date | null = null;
const noopSubscribe = () => () => {};
const getClientNow = () => (clientNow ??= new Date());
const getServerNow = () => null;

type Errors = Partial<Record<"services" | "date" | "time" | "name", string>>;

/* ── Component ─────────────────────────────────────────────────────────── */

export function BookingForm() {
  const params = useSearchParams();
  const preset = params.get("service") ?? "";
  const hasPreset = byName.has(preset);

  const now = useSyncExternalStore(noopSubscribe, getClientNow, getServerNow);

  const [openStep, setOpenStep] = useState<StepId>(hasPreset ? 2 : 1);
  const [activeFilter, setActiveFilter] = useState("popular");
  const [selectedNames, setSelectedNames] = useState<string[]>(() => (hasPreset ? [preset] : []));
  const [monthOffset, setMonthOffset] = useState(0);
  const [pickedDate, setPickedDate] = useState("");
  const [pickedPeriod, setPickedPeriod] = useState<PeriodId | null>(null);
  const [pickedTime, setPickedTime] = useState("");
  const [name, setName] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [sentUrl, setSentUrl] = useState<string | null>(null);

  // Ensure navigating to /book from a scrolled home page always starts cleanly at the top.
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  const todayISO = now ? toISODate(now) : "";
  const defaultDate = useMemo(() => (now ? findFirstAvailableISO(now) : ""), [now]);
  const date = pickedDate || defaultDate;

  const allDaySlots = useMemo(() => (now && date ? buildSlotsForDate(date, now) : []), [now, date]);

  const slotsByPeriod = useMemo(() => {
    const grouped: Record<PeriodId, string[]> = { morning: [], afternoon: [], evening: [] };
    for (const s of allDaySlots) grouped[getPeriod(s)].push(s);
    return grouped;
  }, [allDaySlots]);

  const firstAvailablePeriod: PeriodId =
    slotsByPeriod.morning.length > 0
      ? "morning"
      : slotsByPeriod.afternoon.length > 0
        ? "afternoon"
        : "evening";

  // Keep user's chosen period if it has slots on the selected date; otherwise auto-default.
  const activePeriod: PeriodId =
    pickedPeriod && slotsByPeriod[pickedPeriod].length > 0 ? pickedPeriod : firstAvailablePeriod;

  const visibleSlots = slotsByPeriod[activePeriod];
  const time = allDaySlots.includes(pickedTime) ? pickedTime : "";

  const selectedServices = useMemo(
    () => selectedNames.map((n) => byName.get(n)).filter((s): s is ServiceItem => !!s),
    [selectedNames]
  );

  const totalPrice = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.price, 0),
    [selectedServices]
  );
  const hasFromPrice = useMemo(() => selectedServices.some((s) => s.from), [selectedServices]);
  const totalMinutes = useMemo(
    () => selectedServices.reduce((sum, s) => sum + s.minutes, 0),
    [selectedServices]
  );

  const filteredServices = useMemo(() => {
    const tab = FILTER_TABS.find((t) => t.id === activeFilter) ?? FILTER_TABS[0];
    return tab.names.map((n) => byName.get(n)).filter((s): s is ServiceItem => !!s);
  }, [activeFilter]);

  /* Calendar cells for currently viewed month */
  const calendar = useMemo(() => {
    if (!now) return null;
    const view = new Date(now.getFullYear(), now.getMonth() + monthOffset, 1);
    const year = view.getFullYear();
    const month = view.getMonth();
    const firstWeekday = view.getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const monthLabel = view.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();

    const cells: (null | {
      iso: string;
      day: number;
      isToday: boolean;
      isTuesday: boolean;
      disabled: boolean;
      noSlots: boolean;
    })[] = [];

    for (let i = 0; i < firstWeekday; i++) cells.push(null);
    for (let day = 1; day <= daysInMonth; day++) {
      const d = new Date(year, month, day);
      const iso = toISODate(d);
      const isPast = d.getTime() < todayStart;
      const isTuesday = d.getDay() === OFF_DAY_INDEX;
      const isToday = iso === todayISO;
      const noSlots = !isPast && !isTuesday && buildSlotsForDate(iso, now).length === 0;
      cells.push({
        iso,
        day,
        isToday,
        isTuesday,
        disabled: isPast || isTuesday || noSlots,
        noSlots,
      });
    }
    return { monthLabel, cells };
  }, [now, monthOffset, todayISO]);

  function toggleService(serviceName: string) {
    setSelectedNames((prev) =>
      prev.includes(serviceName) ? prev.filter((n) => n !== serviceName) : [...prev, serviceName]
    );
    setErrors((e) => ({ ...e, services: undefined }));
  }

  function handleSelectDate(iso: string) {
    setPickedDate(iso);
    setPickedPeriod(null);
    setPickedTime("");
    setErrors((e) => ({ ...e, date: undefined, time: undefined }));
  }

  function handleSelectTime(slot: string) {
    setPickedTime(slot);
    setErrors((e) => ({ ...e, time: undefined }));
    setOpenStep(3);
  }

  function validate(): Errors {
    const e: Errors = {};
    if (selectedServices.length === 0) e.services = "Select at least one service.";
    if (!date) e.date = "Pick a date.";
    if (!time) e.time = "Pick a time slot.";
    if (name.trim().length < 2) e.name = "Please enter your name.";
    return e;
  }

  function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) {
      if (e.services) setOpenStep(1);
      else if (e.date || e.time) setOpenStep(2);
      else if (e.name) setOpenStep(3);
      return;
    }

    const d = parseISODate(date);
    const prettyDate = d.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });

    const serviceLines = selectedServices.map(
      (s) => `  - ${s.name} (${s.from ? "from " : ""}${formatINR(s.price)})`
    );
    const durationPart = totalMinutes > 0 ? ` · ~${formatDuration(totalMinutes)}` : "";

    const msg = [
      `Hello ${salon.name}! I'd like to book an appointment.`,
      ``,
      `Name: ${name.trim()}`,
      `Services:`,
      ...serviceLines,
      `Estimated Total: ${hasFromPrice ? "from " : ""}${formatINR(totalPrice)}${durationPart}`,
      `Date: ${prettyDate}`,
      `Time: ${to12h(time)}`,
      notes.trim() ? `Notes: ${notes.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const url = whatsappLink(msg);
    setSentUrl(url);
    window.open(url, "_blank", "noopener,noreferrer");
  }

  const serviceSummary =
    selectedServices.length === 0
      ? "Choose services"
      : selectedServices.length === 1
        ? selectedServices[0].name
        : `${selectedServices[0].name} +${selectedServices.length - 1}`;

  const dateSummary = date ? shortDateLabel(date) : "Pick a day";
  const timeSummary = time ? to12h(time) : "";

  return (
    <div className="card relative overflow-visible">
      <AnimatePresence mode="wait" initial={false}>
        {sentUrl ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease }}
            className="flex flex-col items-center px-6 py-12 text-center sm:px-10"
            role="status"
          >
            <motion.div
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 18, delay: 0.08 }}
              className="flex h-16 w-16 items-center justify-center rounded-full bg-sand"
            >
              <CircleCheck className="h-8 w-8 text-gold" strokeWidth={1.5} />
            </motion.div>
            <h2 className="mt-5 text-3xl font-medium sm:text-4xl">Almost done!</h2>
            <p className="mt-2.5 max-w-sm text-sm leading-relaxed sm:text-[0.95rem]">
              Your booking message is ready in WhatsApp. Just tap <strong className="text-ink">Send</strong>{" "}
              and we&apos;ll confirm your chair right away.
            </p>
            <div className="mt-5 rounded-2xl border border-line bg-canvas/70 px-4 py-3 text-xs text-ink sm:text-sm">
              <span className="font-semibold">{serviceSummary}</span> ·{" "}
              <span className="tabular-nums">
                {hasFromPrice ? "from " : ""}
                {formatINR(totalPrice)}
              </span>{" "}
              · {dateSummary} at <span className="tabular-nums">{timeSummary}</span>
            </div>
            <div className="mt-7 flex w-full max-w-sm flex-col gap-2.5">
              <a href={sentUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
                <MessageCircle className="h-4 w-4" /> Open WhatsApp again
              </a>
              <a href={salon.phoneHref} className="btn-ghost">
                <Phone className="h-4 w-4" /> Or call {salon.phoneDisplay}
              </a>
              <button
                type="button"
                onClick={() => setSentUrl(null)}
                className="mt-1 cursor-pointer text-sm text-stone underline-offset-4 hover:underline"
              >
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
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease }}
            aria-label="Appointment booking form"
          >
            {/* Live Summary Header */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1.5 rounded-t-3xl border-b border-line bg-sand/60 px-4 py-3 text-xs sm:px-6">
              <button
                type="button"
                onClick={() => setOpenStep(1)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 transition-colors ${
                  selectedServices.length > 0
                    ? "bg-card font-semibold text-ink shadow-xs"
                    : "text-stone hover:text-ink"
                }`}
              >
                <Sparkles className="h-3 w-3 text-gold" aria-hidden />
                <span>{serviceSummary}</span>
                {totalPrice > 0 && (
                  <span className="text-gold tabular-nums">
                    · {hasFromPrice ? "from " : ""}
                    {formatINR(totalPrice)}
                  </span>
                )}
              </button>
              <span className="text-stone/40" aria-hidden>
                •
              </span>
              <button
                type="button"
                onClick={() => setOpenStep(2)}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full px-2.5 py-1 transition-colors ${
                  date && time
                    ? "bg-card font-semibold text-ink shadow-xs"
                    : "text-stone hover:text-ink"
                }`}
              >
                <CalendarDays className="h-3 w-3 text-gold" aria-hidden />
                <span className="tabular-nums">
                  {dateSummary}
                  {timeSummary ? ` · ${timeSummary}` : ""}
                </span>
              </button>
              {name.trim() && (
                <>
                  <span className="text-stone/40" aria-hidden>
                    •
                  </span>
                  <button
                    type="button"
                    onClick={() => setOpenStep(3)}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-card px-2.5 py-1 font-semibold text-ink shadow-xs"
                  >
                    {name.trim()}
                  </button>
                </>
              )}
            </div>

            {/* ── STEP 1: Visual Service Quick-Pick Chips ─────────────── */}
            <div className="border-b border-line">
              <StepHeader
                step={1}
                title="Choose services"
                done={selectedServices.length > 0}
                open={openStep === 1}
                summary={
                  selectedServices.length > 0
                    ? `${selectedServices.length} selected · ${hasFromPrice ? "from " : ""}${formatINR(totalPrice)}${totalMinutes ? ` · ~${formatDuration(totalMinutes)}` : ""}`
                    : "Tap one or more"
                }
                onToggle={() => setOpenStep(openStep === 1 ? 2 : 1)}
              />

              <AnimatePresence initial={false}>
                {openStep === 1 && (
                  <motion.div
                    key="step-1-body"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-5 sm:px-6 sm:pb-6">
                      {/* Category filter pills */}
                      <LayoutGroup id="booking-filter-tabs">
                        <div
                          role="tablist"
                          aria-label="Service categories"
                          className="-mx-4 flex gap-1.5 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0 [&::-webkit-scrollbar]:hidden"
                        >
                          {FILTER_TABS.map((tab) => {
                            const active = tab.id === activeFilter;
                            return (
                              <button
                                key={tab.id}
                                id={`filter-${tab.id}`}
                                type="button"
                                role="tab"
                                aria-selected={active}
                                onClick={() => setActiveFilter(tab.id)}
                                className={`relative shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                  active
                                    ? "border-espresso text-canvas"
                                    : "border-line bg-canvas/70 text-stone hover:text-ink"
                                }`}
                              >
                                {active && (
                                  <motion.span
                                    layoutId="booking-filter-pill"
                                    className="absolute inset-0 rounded-full bg-espresso"
                                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                                  />
                                )}
                                <span className="relative">{tab.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </LayoutGroup>

                      {/* Service quick-pick cards */}
                      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {filteredServices.map((s) => {
                          const selected = selectedNames.includes(s.name);
                          return (
                            <button
                              key={s.name}
                              type="button"
                              aria-pressed={selected}
                              onClick={() => toggleService(s.name)}
                              className={`group flex cursor-pointer items-center justify-between gap-3 rounded-2xl border px-3.5 py-3 text-left transition-all duration-200 ${
                                selected
                                  ? "border-espresso bg-espresso text-canvas shadow-soft"
                                  : "border-line bg-canvas/50 text-ink hover:border-ink/30 hover:bg-card"
                              }`}
                            >
                              <div className="min-w-0">
                                <p className="truncate text-sm font-semibold">{s.name}</p>
                                <p
                                  className={`mt-0.5 flex items-center gap-1 text-xs ${
                                    selected ? "text-canvas/75" : "text-stone/80"
                                  }`}
                                >
                                  {s.duration ? (
                                    <>
                                      <Clock className="h-3 w-3 shrink-0" aria-hidden />
                                      <span>{s.duration}</span>
                                    </>
                                  ) : (
                                    <span className="truncate">{s.note}</span>
                                  )}
                                </p>
                              </div>
                              <div className="flex shrink-0 items-center gap-2">
                                <span
                                  className={`text-sm font-semibold tabular-nums ${
                                    selected ? "text-canvas" : "text-ink"
                                  }`}
                                >
                                  {s.from ? "from " : ""}
                                  {formatINR(s.price)}
                                </span>
                                <span
                                  aria-hidden
                                  className={`flex h-5 w-5 items-center justify-center rounded-full border transition-colors ${
                                    selected
                                      ? "border-gold bg-gold text-espresso"
                                      : "border-line bg-card text-transparent group-hover:border-ink/30"
                                  }`}
                                >
                                  <Check className="h-3 w-3" strokeWidth={2.5} />
                                </span>
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Multi-select tray + Continue */}
                      <AnimatePresence>
                        {selectedServices.length > 0 && (
                          <motion.div
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -4 }}
                            className="mt-4 flex flex-col gap-3 rounded-2xl border border-line bg-sand/60 p-3 sm:flex-row sm:items-center sm:justify-between"
                          >
                            <div className="flex flex-wrap items-center gap-1.5">
                              {selectedServices.map((s) => (
                                <span
                                  key={s.name}
                                  className="inline-flex items-center gap-1 rounded-full border border-line bg-card py-1 pr-2 pl-2.5 text-xs font-medium text-ink"
                                >
                                  {s.name}
                                  <button
                                    type="button"
                                    aria-label={`Remove ${s.name}`}
                                    onClick={() => toggleService(s.name)}
                                    className="cursor-pointer rounded-full p-0.5 text-stone hover:text-ink"
                                  >
                                    <X className="h-3 w-3" />
                                  </button>
                                </span>
                              ))}
                              {totalMinutes > 0 && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-gold/15 px-2.5 py-1 text-xs font-semibold text-ink tabular-nums">
                                  <Clock className="h-3 w-3 text-gold" aria-hidden /> ~{formatDuration(totalMinutes)}
                                </span>
                              )}
                            </div>
                            <button
                              type="button"
                              id="step1-continue"
                              onClick={() => setOpenStep(2)}
                              className="inline-flex min-h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-full bg-espresso px-4 text-xs font-semibold text-canvas transition-colors hover:bg-ink"
                            >
                              Pick date &amp; time <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                          </motion.div>
                        )}
                      </AnimatePresence>

                      <FieldError id="err-services" msg={errors.services} />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* ── STEP 2: Mini Monthly Calendar + Segmented Time Slots ── */}
            <div className="border-b border-line">
              <StepHeader
                step={2}
                title="Date & time"
                done={!!date && !!time}
                open={openStep === 2}
                highlight={selectedServices.length > 0 && (!date || !time)}
                summary={
                  date && time
                    ? `${dateSummary} · ${timeSummary}`
                    : date
                      ? `${dateSummary} · Pick a time`
                      : "Select date & slot"
                }
                onToggle={() => setOpenStep(openStep === 2 ? 3 : 2)}
              />

              <AnimatePresence initial={false}>
                {openStep === 2 && (
                  <motion.div
                    key="step-2-body"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease }}
                    className="overflow-hidden"
                  >
                    <div className="grid gap-5 px-4 pb-5 sm:px-6 sm:pb-6 md:grid-cols-12 md:gap-6">
                      {/* Mini Monthly Calendar */}
                      <div className="md:col-span-6">
                        <div className="rounded-2xl border border-line bg-canvas/50 p-3.5">
                          <div className="flex items-center justify-between">
                            <p className="font-display text-lg font-semibold text-ink">
                              {calendar?.monthLabel ?? "Loading…"}
                            </p>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                aria-label="Previous month"
                                disabled={monthOffset <= 0}
                                onClick={() => setMonthOffset((m) => Math.max(0, m - 1))}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-line bg-card text-ink transition-colors hover:border-ink/30 disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                <ChevronLeft className="h-4 w-4" />
                              </button>
                              <button
                                type="button"
                                aria-label="Next month"
                                disabled={monthOffset >= MAX_MONTHS_AHEAD}
                                onClick={() => setMonthOffset((m) => Math.min(MAX_MONTHS_AHEAD, m + 1))}
                                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border border-line bg-card text-ink transition-colors hover:border-ink/30 disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                <ChevronRight className="h-4 w-4" />
                              </button>
                            </div>
                          </div>

                          {/* Weekday header */}
                          <div className="mt-3 grid grid-cols-7 gap-1 text-center">
                            {WEEKDAYS.map((w, idx) => (
                              <span
                                key={w}
                                className={`text-[0.68rem] font-semibold tracking-wide uppercase ${
                                  idx === OFF_DAY_INDEX ? "text-gold/80" : "text-stone/70"
                                }`}
                              >
                                {w}
                              </span>
                            ))}
                          </div>

                          {/* Day grid */}
                          <div className="mt-1.5 grid grid-cols-7 gap-1">
                            {!calendar &&
                              Array.from({ length: 28 }).map((_, i) => (
                                <div key={i} className="h-9 animate-pulse rounded-xl bg-sand" />
                              ))}
                            {calendar?.cells.map((cell, idx) => {
                              if (!cell) return <span key={`empty-${idx}`} />;
                              const isSelected = cell.iso === date;
                              return (
                                <button
                                  key={cell.iso}
                                  type="button"
                                  disabled={cell.disabled}
                                  title={
                                    cell.isTuesday
                                      ? "Closed on Tuesdays"
                                      : cell.noSlots
                                        ? "No slots left today"
                                        : shortDateLabel(cell.iso)
                                  }
                                  aria-pressed={isSelected}
                                  aria-label={`${shortDateLabel(cell.iso)}${cell.isTuesday ? " (Closed)" : ""}`}
                                  onClick={() => handleSelectDate(cell.iso)}
                                  className={`relative flex h-9 cursor-pointer flex-col items-center justify-center rounded-xl text-xs font-medium tabular-nums transition-all ${
                                    isSelected
                                      ? "bg-espresso font-semibold text-canvas shadow-xs"
                                      : cell.disabled
                                        ? "cursor-not-allowed text-stone/35"
                                        : "text-ink hover:bg-card hover:shadow-xs"
                                  } ${cell.isToday && !isSelected ? "ring-2 ring-gold" : ""}`}
                                >
                                  <span className={cell.isTuesday ? "line-through decoration-gold/60" : ""}>
                                    {cell.day}
                                  </span>
                                  {cell.isTuesday && (
                                    <span className="text-[0.52rem] leading-none font-medium text-gold/80">
                                      Closed
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          <div className="mt-3 flex items-center justify-between border-t border-line/70 pt-2.5 text-[0.68rem] text-stone/80">
                            <span className="inline-flex items-center gap-1.5">
                              <span className="h-2.5 w-2.5 rounded-full ring-2 ring-gold" /> Today
                            </span>
                            <span>Closed on Tuesdays</span>
                          </div>
                        </div>
                        <FieldError id="err-date" msg={errors.date} />
                      </div>

                      {/* Segmented Time-of-Day Tabs + 3-col Slots */}
                      <div className="flex flex-col md:col-span-6">
                        <div className="flex items-center justify-between">
                          <p className="text-xs font-semibold tracking-wide text-stone uppercase">
                            Time slots · <span className="text-ink">{dateSummary}</span>
                          </p>
                        </div>

                        {/* 3 segmented tabs */}
                        <div
                          role="tablist"
                          aria-label="Time of day"
                          className="mt-2.5 grid grid-cols-3 gap-1 rounded-2xl border border-line bg-canvas/70 p-1"
                        >
                          {PERIODS.map((p) => {
                            const count = slotsByPeriod[p.id].length;
                            const active = activePeriod === p.id;
                            return (
                              <button
                                key={p.id}
                                id={`period-${p.id}`}
                                type="button"
                                role="tab"
                                disabled={count === 0}
                                aria-selected={active}
                                onClick={() => setPickedPeriod(p.id)}
                                className={`cursor-pointer rounded-xl px-2 py-2 text-center transition-all disabled:cursor-not-allowed disabled:opacity-40 ${
                                  active
                                    ? "bg-espresso text-canvas shadow-xs"
                                    : "text-stone hover:bg-card/80 hover:text-ink"
                                }`}
                              >
                                <span className="block text-xs font-semibold">{p.label}</span>
                                <span
                                  className={`mt-0.5 block text-[0.65rem] tabular-nums ${
                                    active ? "text-canvas/75" : "text-stone/70"
                                  }`}
                                >
                                  {count === 0 ? "Full" : `${count} slots`}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* 3-column slot grid (6–9 slots max) */}
                        <div id="field-time" className="mt-3 grid grid-cols-3 gap-2">
                          {visibleSlots.map((s) => {
                            const active = s === time;
                            return (
                              <button
                                key={s}
                                type="button"
                                aria-pressed={active}
                                onClick={() => handleSelectTime(s)}
                                className={`min-h-11 cursor-pointer rounded-xl border text-xs font-semibold tabular-nums transition-all sm:text-[0.82rem] ${
                                  active
                                    ? "border-espresso bg-espresso text-canvas shadow-soft"
                                    : "border-line bg-canvas/60 text-ink hover:border-ink/30 hover:bg-card"
                                }`}
                              >
                                {to12h(s)}
                              </button>
                            );
                          })}
                          {now && date && visibleSlots.length === 0 && (
                            <p className="col-span-3 rounded-xl border border-line bg-canvas/50 p-4 text-center text-xs text-stone">
                              No slots left on this day. Please pick another date.
                            </p>
                          )}
                        </div>
                        <FieldError id="err-time" msg={errors.time} />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* ── STEP 3: Minimal Details ─────────────────────────────── */}
            <div>
              <StepHeader
                step={3}
                title="Your name"
                done={name.trim().length >= 2}
                open={openStep === 3}
                highlight={selectedServices.length > 0 && !!date && !!time && name.trim().length < 2}
                summary={name.trim() ? name.trim() : "Confirm via your WhatsApp"}
                onToggle={() => setOpenStep(openStep === 3 ? 1 : 3)}
              />

              <AnimatePresence initial={false}>
                {openStep === 3 && (
                  <motion.div
                    key="step-3-body"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease }}
                    className="overflow-hidden"
                  >
                    <div className="px-4 pb-5 sm:px-6 sm:pb-6">
                      <div id="field-name">
                        <label htmlFor="booking-name" className="mb-1.5 block text-xs font-semibold text-ink">
                          Your name
                        </label>
                        <input
                          id="booking-name"
                          type="text"
                          autoComplete="name"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            setErrors((err) => ({ ...err, name: undefined }));
                          }}
                          aria-invalid={!!errors.name}
                          aria-describedby={errors.name ? "err-name" : undefined}
                          placeholder="e.g. Rohan Das"
                          className="field"
                        />
                        <FieldError id="err-name" msg={errors.name} />
                      </div>

                      {/* Collapsed optional note toggle */}
                      <div className="mt-3">
                        {!showNotes ? (
                          <button
                            type="button"
                            id="toggle-notes"
                            onClick={() => setShowNotes(true)}
                            className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-stone transition-colors hover:text-ink"
                          >
                            <Plus className="h-3.5 w-3.5 text-gold" /> Add a note (e.g., reference style, 2 people)
                          </button>
                        ) : (
                          <div>
                            <div className="mb-1.5 flex items-center justify-between">
                              <label htmlFor="booking-notes" className="text-xs font-semibold text-ink">
                                Note <span className="font-normal text-stone/70">(optional)</span>
                              </label>
                              <button
                                type="button"
                                onClick={() => {
                                  setShowNotes(false);
                                  setNotes("");
                                }}
                                className="cursor-pointer text-xs text-stone hover:text-ink"
                              >
                                Remove
                              </button>
                            </div>
                            <textarea
                              id="booking-notes"
                              rows={2}
                              value={notes}
                              onChange={(e) => setNotes(e.target.value)}
                              placeholder="e.g. Reference style, 2 people, or kid's haircut too"
                              className="field resize-none py-2.5 text-sm"
                            />
                          </div>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* ── Sticky Bottom Action Bar ────────────────────────────── */}
            <div className="sticky bottom-0 z-20 flex flex-col gap-3 rounded-b-3xl border-t border-line bg-card/95 px-4 py-3.5 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="min-w-0 text-xs leading-snug sm:text-sm">
                {selectedServices.length > 0 ? (
                  <p className="truncate text-stone">
                    <strong className="font-semibold text-ink">
                      {selectedServices.length} {selectedServices.length === 1 ? "service" : "services"}
                    </strong>{" "}
                    •{" "}
                    <strong className="font-semibold text-ink tabular-nums">
                      {hasFromPrice ? "from " : ""}
                      {formatINR(totalPrice)}
                    </strong>
                    {date && time ? (
                      <>
                        {" "}
                        • <span className="text-ink tabular-nums">{dateSummary}</span> at{" "}
                        <span className="font-semibold text-ink tabular-nums">{timeSummary}</span>
                      </>
                    ) : (
                      <> • Pick a time</>
                    )}
                  </p>
                ) : (
                  <p className="text-stone">Select a service, date &amp; time to confirm.</p>
                )}
              </div>
              <button type="submit" id="booking-submit" className="btn-primary group min-h-11! shrink-0 px-5!">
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

/* ── Subcomponents ─────────────────────────────────────────────────────── */

function StepHeader({
  step,
  title,
  summary,
  done,
  open,
  highlight,
  onToggle,
}: {
  step: StepId;
  title: string;
  summary: string;
  done: boolean;
  open: boolean;
  highlight?: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      id={`step-header-${step}`}
      aria-expanded={open}
      onClick={onToggle}
      className={`flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-4 text-left transition-colors sm:px-6 ${
        highlight && !open ? "bg-gold/[0.06]" : "hover:bg-canvas/40"
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <span
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-semibold tabular-nums transition-colors ${
            done
              ? "border-espresso bg-espresso text-canvas"
              : open || highlight
                ? "border-gold bg-gold/10 text-gold"
                : "border-line text-stone"
          }`}
        >
          {done ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : step}
        </span>
        <div className="min-w-0">
          <p className="font-display text-xl leading-tight font-medium text-ink sm:text-2xl">{title}</p>
          {!open && <p className="mt-0.5 truncate text-xs text-stone">{summary}</p>}
        </div>
      </div>
      <ChevronDown
        className={`h-4 w-4 shrink-0 text-stone transition-transform duration-300 ${open ? "rotate-180" : ""}`}
        aria-hidden
      />
    </button>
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
          className="mt-2 text-xs font-medium text-red-800"
        >
          {msg}
        </motion.p>
      )}
    </AnimatePresence>
  );
}
