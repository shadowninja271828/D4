"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useSearchParams } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Clock,
  MessageCircle,
  Moon,
  Phone,
  Plus,
  Sparkles,
  Sun,
  Sunset,
  X,
} from "lucide-react";
import { categories, formatINR, hours, OFF_DAY_INDEX, salon, to12h, whatsappLink, type Service } from "@/data/salon";
import { ease } from "@/components/motion";
import { SELECTED_SERVICES_KEY } from "@/components/Services";

/* ── Types & Helpers ───────────────────────────────────────────────────── */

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
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function parseISODate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

function shortDateLabel(iso: string) {
  return parseISODate(iso).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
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

function buildQuickDates(now: Date): { label: string; iso: string }[] {
  const items: { label: string; iso: string }[] = [];
  const seen = new Set<string>();
  const add = (label: string, d: Date) => {
    const iso = toISODate(d);
    if (seen.has(iso) || buildSlotsForDate(iso, now).length === 0) return;
    seen.add(iso);
    items.push({ label, iso });
  };
  add("Today", new Date(now.getFullYear(), now.getMonth(), now.getDate()));
  add("Tomorrow", new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
  // Next open day if Today or Tomorrow was Tuesday/full, plus next Sunday
  for (let i = 2; i <= 7 && items.length < 3; i++) {
    const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + i);
    if (d.getDay() === 0 || d.getDay() === 6 || items.length < 2) {
      add(d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric" }), d);
    }
  }
  return items;
}

const allServices: ServiceItem[] = categories.flatMap((c) =>
  c.services.map((s) => ({ ...s, category: c.label, minutes: parseMinutes(s.duration) }))
);
const byName = new Map(allServices.map((s) => [s.name, s]));

const FILTER_TABS: { id: string; label: string; names: string[] }[] = [
  {
    id: "popular",
    label: "Popular",
    names: ["Haircut", "Haircut + beard combo", "Beard trim & shape", "Haircut & styling", "Hair spa", "Fruit facial"],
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
    label: "Beard",
    names: ["Beard trim & shape", "Clean shave", "Haircut + beard combo", "Head massage (oil)", "De-tan face pack"],
  },
  {
    id: "skin",
    label: "Skin",
    names: ["Clean-up", "Fruit facial", "Gold facial", "Bleach (face)", "Threading (eyebrows)", "Waxing (full arms)"],
  },
  {
    id: "bridal",
    label: "Bridal",
    names: ["Groom package", "Party makeup", "Bridal makeup", "Saree draping & hair-do"],
  },
];

const PERIODS: { id: PeriodId; label: string; icon: typeof Sun }[] = [
  { id: "morning", label: "Morning", icon: Sun },
  { id: "afternoon", label: "Afternoon", icon: Sunset },
  { id: "evening", label: "Evening", icon: Moon },
];

const STEPS: { id: StepId; label: string }[] = [
  { id: 1, label: "Services" },
  { id: 2, label: "Date & Time" },
  { id: 3, label: "Confirm" },
];

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

let clientNow: Date | null = null;
const noopSubscribe = () => () => {};
const getClientNow = () => (clientNow ??= new Date());
const getServerNow = () => null;

/* ── Component ─────────────────────────────────────────────────────────── */

export function BookingForm() {
  const params = useSearchParams();
  const initialSelected = useMemo(() => {
    const multi = params.get("services");
    if (multi) {
      const valid = multi
        .split(",")
        .map((s) => s.trim())
        .filter((s) => byName.has(s));
      if (valid.length > 0) return [...new Set(valid)];
    }
    const single = params.get("service") ?? "";
    if (byName.has(single)) return [single];
    if (typeof window !== "undefined") {
      try {
        const raw = window.sessionStorage.getItem(SELECTED_SERVICES_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed)) {
          const valid = parsed.filter((s): s is string => typeof s === "string" && byName.has(s));
          if (valid.length > 0) return [...new Set(valid)];
        }
      } catch {
        // ignore
      }
    }
    return [];
  }, [params]);

  const now = useSyncExternalStore(noopSubscribe, getClientNow, getServerNow);

  const [step, setStep] = useState<StepId>(initialSelected.length > 0 ? 2 : 1);
  const [activeFilter, setActiveFilter] = useState("popular");
  const [servicePage, setServicePage] = useState(0);
  const pagerRef = useRef<HTMLDivElement>(null);
  const [selectedNames, setSelectedNames] = useState<string[]>(initialSelected);
  const [monthOffset, setMonthOffset] = useState(0);
  const [pickedDate, setPickedDate] = useState("");
  const [pickedPeriod, setPickedPeriod] = useState<PeriodId | null>(null);
  const [pickedTime, setPickedTime] = useState("");
  const [name, setName] = useState("");
  const [showNotes, setShowNotes] = useState(false);
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [sentUrl, setSentUrl] = useState<string | null>(null);

  // Snap cleanly to top on mount so coming from a scrolled home page never lands at the bottom.
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, []);

  const todayISO = now ? toISODate(now) : "";
  const defaultDate = useMemo(() => (now ? findFirstAvailableISO(now) : ""), [now]);
  const date = pickedDate || defaultDate;
  const quickDates = useMemo(() => (now ? buildQuickDates(now) : []), [now]);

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

  const activePeriod: PeriodId =
    pickedPeriod && slotsByPeriod[pickedPeriod].length > 0 ? pickedPeriod : firstAvailablePeriod;

  const visibleSlots = slotsByPeriod[activePeriod];
  const time = allDaySlots.includes(pickedTime) ? pickedTime : "";

  const selectedServices = useMemo(
    () => selectedNames.map((n) => byName.get(n)).filter((s): s is ServiceItem => !!s),
    [selectedNames]
  );
  const totalPrice = useMemo(() => selectedServices.reduce((s, item) => s + item.price, 0), [selectedServices]);
  const hasFromPrice = useMemo(() => selectedServices.some((s) => s.from), [selectedServices]);
  const totalMinutes = useMemo(() => selectedServices.reduce((s, item) => s + item.minutes, 0), [selectedServices]);

  const filteredServices = useMemo(() => {
    const tab = FILTER_TABS.find((t) => t.id === activeFilter) ?? FILTER_TABS[0];
    return tab.names.map((n) => byName.get(n)).filter((s): s is ServiceItem => !!s);
  }, [activeFilter]);

  const servicePages = useMemo(() => {
    const size = 6;
    const chunks: ServiceItem[][] = [];
    for (let i = 0; i < filteredServices.length; i += size) {
      chunks.push(filteredServices.slice(i, i + size));
    }
    return chunks;
  }, [filteredServices]);

  function switchFilter(id: string) {
    setActiveFilter(id);
    setServicePage(0);
    pagerRef.current?.scrollTo({ left: 0, behavior: "instant" });
  }

  function goToServicePage(idx: number) {
    const clamped = Math.max(0, Math.min(servicePages.length - 1, idx));
    setServicePage(clamped);
    const el = pagerRef.current;
    if (el) {
      el.scrollTo({ left: clamped * el.clientWidth, behavior: "smooth" });
    }
  }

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
      cells.push({ iso, day, isToday, isTuesday, disabled: isPast || isTuesday || noSlots, noSlots });
    }
    return { monthLabel, cells };
  }, [now, monthOffset, todayISO]);

  function toggleService(serviceName: string) {
    setSelectedNames((prev) =>
      prev.includes(serviceName) ? prev.filter((n) => n !== serviceName) : [...prev, serviceName]
    );
    setErrorMsg(null);
  }

  function selectDate(iso: string) {
    setPickedDate(iso);
    setPickedPeriod(null);
    setPickedTime("");
    setErrorMsg(null);
    if (now) {
      const target = parseISODate(iso);
      const diff = (target.getFullYear() - now.getFullYear()) * 12 + (target.getMonth() - now.getMonth());
      if (diff >= 0 && diff <= MAX_MONTHS_AHEAD) setMonthOffset(diff);
    }
  }

  function goToStep(target: StepId) {
    setErrorMsg(null);
    if (target > 1 && selectedServices.length === 0) {
      setErrorMsg("Tap at least one service to continue.");
      setStep(1);
      return;
    }
    if (target > 2 && (!date || !time)) {
      setErrorMsg("Pick a time slot to continue.");
      setStep(2);
      return;
    }
    setStep(target);
  }

  function handlePrimaryAction() {
    setErrorMsg(null);
    if (step === 1) {
      if (selectedServices.length === 0) {
        setErrorMsg("Tap at least one service above.");
        return;
      }
      setStep(2);
      return;
    }
    if (step === 2) {
      if (!date || !time) {
        setErrorMsg("Pick a time slot to continue.");
        return;
      }
      setStep(3);
      return;
    }
    // Step 3: Submit to WhatsApp
    if (name.trim().length < 2) {
      setErrorMsg("Please enter your name so we can reserve your chair.");
      return;
    }

    const categoriesPicked = [...new Set(selectedServices.map((s) => s.category))];
    const forLine = categoriesPicked.join(", ");
    const serviceNames = selectedServices.map((s) => s.name).join(" + ");
    const priceText = `${hasFromPrice ? "from " : ""}${formatINR(totalPrice)}`;
    const durationText = totalMinutes > 0 ? ` • ~${formatDuration(totalMinutes).replace(/min$/, "mins")}` : "";

    const msg = [
      `Hi ${salon.name}! I'd like to book an appointment:`,
      `• Name: ${name.trim()}`,
      forLine ? `• For: ${forLine}` : "",
      `• Services: ${serviceNames} (${priceText}${durationText})`,
      `• Date: ${shortDateLabel(date)}`,
      `• Time: ${to12h(time)}`,
      notes.trim() ? `• Note: ${notes.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const url = whatsappLink(msg);
    setSentUrl(url);
    const isInAppBrowser = /FBAN|FBAV|Instagram|Line\/|MicroMessenger/i.test(navigator.userAgent);
    if (isInAppBrowser) {
      window.location.href = url;
    } else {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  }

  const dateSummary = date ? shortDateLabel(date) : "";
  const timeSummary = time ? to12h(time) : "";

  return (
    <div className="card overflow-hidden">
      <AnimatePresence mode="wait" initial={false}>
        {sentUrl ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35, ease }}
            className="flex flex-col items-center px-5 py-10 text-center sm:px-10 sm:py-12"
            role="status"
          >
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="flex h-14 w-14 items-center justify-center rounded-full bg-sand"
            >
              <CircleCheck className="h-7 w-7 text-gold" strokeWidth={1.6} />
            </motion.div>
            <h2 className="mt-4 text-3xl font-medium sm:text-4xl">Almost done!</h2>
            <p className="mt-2 max-w-sm text-sm leading-relaxed">
              Your booking message is ready in WhatsApp. Tap <strong className="text-ink">Send</strong> and
              we&apos;ll confirm your slot right away.
            </p>
            <div className="mt-5 w-full max-w-sm rounded-2xl border border-line bg-canvas/70 px-4 py-3 text-left text-xs text-ink sm:text-sm">
              <p className="font-semibold">
                {selectedServices.map((s) => s.name).join(" + ")}
              </p>
              <p className="mt-1 text-stone tabular-nums">
                {dateSummary} at <strong className="text-ink">{timeSummary}</strong> ·{" "}
                <strong className="text-ink">
                  {hasFromPrice ? "from " : ""}
                  {formatINR(totalPrice)}
                </strong>
              </p>
            </div>
            <div className="mt-6 flex w-full max-w-sm flex-col gap-2.5">
              <a href={sentUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
                <MessageCircle className="h-4 w-4" /> Open WhatsApp again
              </a>
              <a href={salon.phoneHref} className="btn-ghost">
                <Phone className="h-4 w-4" /> Or call {salon.phoneDisplay}
              </a>
              <button
                type="button"
                onClick={() => setSentUrl(null)}
                className="mt-1 cursor-pointer text-xs text-stone underline-offset-4 hover:underline"
              >
                Edit booking
              </button>
            </div>
          </motion.div>
        ) : (
          <form
            noValidate
            onSubmit={(e) => {
              e.preventDefault();
              handlePrimaryAction();
            }}
            aria-label="Appointment booking form"
          >
            {/* ── Visual 3-Step Progress Header ──────────────────────── */}
            <div className="border-b border-line bg-sand/50 px-4 py-3 sm:px-6 sm:py-3.5">
              <ol className="grid grid-cols-3 gap-2">
                {STEPS.map((s) => {
                  const isCurrent = step === s.id;
                  const isDone =
                    (s.id === 1 && selectedServices.length > 0 && step > 1) ||
                    (s.id === 2 && !!date && !!time && step > 2);
                  const canJump =
                    s.id === 1 ||
                    (s.id === 2 && selectedServices.length > 0) ||
                    (s.id === 3 && selectedServices.length > 0 && !!date && !!time);

                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        id={`step-tab-${s.id}`}
                        disabled={!canJump && !isCurrent}
                        onClick={() => goToStep(s.id)}
                        className={`flex w-full cursor-pointer items-center gap-2 rounded-2xl px-2.5 py-2 text-left transition-colors disabled:cursor-default ${
                          isCurrent
                            ? "bg-card shadow-xs"
                            : canJump
                              ? "hover:bg-card/60"
                              : "opacity-55"
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[0.7rem] font-semibold tabular-nums transition-colors ${
                            isDone
                              ? "bg-gold text-espresso"
                              : isCurrent
                                ? "bg-espresso text-canvas"
                                : "border border-line bg-canvas text-stone"
                          }`}
                        >
                          {isDone ? <Check className="h-3.5 w-3.5" strokeWidth={2.5} /> : s.id}
                        </span>
                        <span className="min-w-0 truncate text-xs font-semibold text-ink sm:text-[0.82rem]">
                          {s.label}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* ── Focused Active Step Body ───────────────────────────── */}
            <div className="p-4 sm:p-6">
              <AnimatePresence mode="wait" initial={false}>
                {/* STEP 1: Services */}
                {step === 1 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    transition={{ duration: 0.22, ease }}
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h2 className="font-display text-2xl font-medium text-ink sm:text-3xl">
                        What are you coming in for?
                      </h2>
                      <span className="shrink-0 text-[0.7rem] text-stone/80">Multi-select</span>
                    </div>

                    {/* Category pills */}
                    <div
                      role="tablist"
                      aria-label="Service categories"
                      className="-mx-4 mt-2 flex gap-1.5 overflow-x-auto px-4 py-1.5 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden"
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
                            onClick={() => switchFilter(tab.id)}
                            className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                              active
                                ? "border-espresso bg-espresso text-canvas"
                                : "border-line bg-canvas/70 text-stone hover:border-ink/25 hover:text-ink"
                            }`}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>

                    {/* Fixed-height swipeable 2x3 service pages (box never grows taller) */}
                    <div
                      ref={pagerRef}
                      onScroll={(e) => {
                        const el = e.currentTarget;
                        if (el.clientWidth > 0) {
                          const next = Math.round(el.scrollLeft / el.clientWidth);
                          if (next !== servicePage) setServicePage(next);
                        }
                      }}
                      className="mt-3 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
                    >
                      {servicePages.map((pageItems, pIdx) => (
                        <div
                          key={`${activeFilter}-p${pIdx}`}
                          className="grid w-full shrink-0 snap-center grid-cols-2 grid-rows-3 gap-2 sm:gap-2.5"
                        >
                          {pageItems.map((s) => {
                            const selected = selectedNames.includes(s.name);
                            return (
                              <button
                                key={s.name}
                                type="button"
                                aria-pressed={selected}
                                onClick={() => toggleService(s.name)}
                                className={`group relative flex h-[5.4rem] cursor-pointer flex-col justify-between rounded-2xl border p-3 text-left transition-all duration-150 sm:h-[5.75rem] sm:p-3.5 ${
                                  selected
                                    ? "border-espresso bg-espresso text-canvas shadow-soft"
                                    : "border-line bg-canvas/50 text-ink hover:border-ink/30 hover:bg-card"
                                }`}
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <p className="line-clamp-2 text-xs leading-snug font-semibold sm:text-sm">
                                    {s.name}
                                  </p>
                                  <span
                                    aria-hidden
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border transition-colors ${
                                      selected
                                        ? "border-gold bg-gold text-espresso"
                                        : "border-line bg-card text-transparent group-hover:border-ink/30"
                                    }`}
                                  >
                                    <Check className="h-3 w-3" strokeWidth={2.75} />
                                  </span>
                                </div>

                                <div className="mt-2 flex items-baseline justify-between gap-1.5">
                                  <span
                                    className={`truncate text-[0.68rem] ${
                                      selected ? "text-canvas/75" : "text-stone/80"
                                    }`}
                                  >
                                    {s.duration ?? s.note ?? ""}
                                  </span>
                                  <span className="shrink-0 text-sm font-semibold tabular-nums sm:text-base">
                                    {s.from ? "from " : ""}
                                    {formatINR(s.price)}
                                  </span>
                                </div>
                              </button>
                            );
                          })}
                        </div>
                      ))}
                    </div>

                    {/* Fixed-height pagination bar so switching tabs causes 0px vertical shift */}
                    <div className="mt-3 flex h-6 items-center justify-center gap-2.5">
                      {servicePages.length > 1 && (
                        <>
                          <button
                            type="button"
                            aria-label="Previous services page"
                            disabled={servicePage === 0}
                            onClick={() => goToServicePage(servicePage - 1)}
                            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-line bg-canvas text-ink transition-colors hover:border-ink/30 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <ChevronLeft className="h-3.5 w-3.5" />
                          </button>
                          <div className="flex items-center gap-1.5" role="tablist" aria-label="Service pages">
                            {servicePages.map((_, idx) => (
                              <button
                                key={idx}
                                id={`service-dot-${idx}`}
                                type="button"
                                role="tab"
                                aria-selected={servicePage === idx}
                                aria-label={`Page ${idx + 1} of ${servicePages.length}`}
                                onClick={() => goToServicePage(idx)}
                                className={`h-1.5 cursor-pointer rounded-full transition-all duration-200 ${
                                  servicePage === idx ? "w-5 bg-espresso" : "w-1.5 bg-line hover:bg-stone/50"
                                }`}
                              />
                            ))}
                          </div>
                          <button
                            type="button"
                            aria-label="Next services page"
                            disabled={servicePage === servicePages.length - 1}
                            onClick={() => goToServicePage(servicePage + 1)}
                            className="flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border border-line bg-canvas text-ink transition-colors hover:border-ink/30 disabled:cursor-not-allowed disabled:opacity-30"
                          >
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </>
                      )}
                    </div>

                    {/* Single-row horizontally scrollable selected chips strip */}
                    {selectedServices.length > 0 && (
                      <div className="mt-3 flex items-center gap-1.5 overflow-x-auto pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
                        {selectedServices.map((s) => (
                          <span
                            key={s.name}
                            className="inline-flex shrink-0 items-center gap-1 rounded-full border border-line bg-sand/70 py-1 pr-2 pl-2.5 text-[0.72rem] font-medium text-ink"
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
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gold/15 px-2.5 py-1 text-[0.72rem] font-semibold text-ink tabular-nums">
                            <Clock className="h-3 w-3 text-gold" aria-hidden /> ~{formatDuration(totalMinutes)}
                          </span>
                        )}
                      </div>
                    )}
                  </motion.div>
                )}

                {/* STEP 2: Date & Time */}
                {step === 2 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.22, ease }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h2 className="font-display text-2xl font-medium text-ink sm:text-3xl">
                        When works best?
                      </h2>
                      {/* 1-tap quick date shortcuts */}
                      <div className="flex flex-wrap gap-1.5">
                        {quickDates.map((q) => {
                          const active = date === q.iso;
                          return (
                            <button
                              key={q.iso}
                              type="button"
                              onClick={() => selectDate(q.iso)}
                              className={`cursor-pointer rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                                active
                                  ? "border-espresso bg-espresso text-canvas"
                                  : "border-line bg-canvas/70 text-stone hover:text-ink"
                              }`}
                            >
                              {q.label}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="mt-4 grid gap-4 md:grid-cols-12 md:gap-5">
                      {/* Mini Monthly Calendar */}
                      <div className="md:col-span-6">
                        <div className="rounded-2xl border border-line bg-canvas/50 p-3">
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
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-line bg-card text-ink disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                <ChevronLeft className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                aria-label="Next month"
                                disabled={monthOffset >= MAX_MONTHS_AHEAD}
                                onClick={() => setMonthOffset((m) => Math.min(MAX_MONTHS_AHEAD, m + 1))}
                                className="flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border border-line bg-card text-ink disabled:cursor-not-allowed disabled:opacity-35"
                              >
                                <ChevronRight className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="mt-2.5 grid grid-cols-7 gap-1 text-center">
                            {WEEKDAYS.map((w, idx) => (
                              <span
                                key={w}
                                className={`text-[0.64rem] font-semibold tracking-wide uppercase ${
                                  idx === OFF_DAY_INDEX ? "text-gold/80" : "text-stone/70"
                                }`}
                              >
                                {w}
                              </span>
                            ))}
                          </div>

                          <div className="mt-1 grid grid-cols-7 gap-1">
                            {!calendar &&
                              Array.from({ length: 28 }).map((_, i) => (
                                <div key={i} className="h-8 animate-pulse rounded-xl bg-sand" />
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
                                        ? "No slots left"
                                        : shortDateLabel(cell.iso)
                                  }
                                  aria-pressed={isSelected}
                                  onClick={() => selectDate(cell.iso)}
                                  className={`relative flex h-8.5 cursor-pointer flex-col items-center justify-center rounded-xl text-xs font-medium tabular-nums transition-colors ${
                                    isSelected
                                      ? "bg-espresso font-semibold text-canvas"
                                      : cell.disabled
                                        ? "cursor-not-allowed text-stone/35"
                                        : "text-ink hover:bg-card"
                                  } ${cell.isToday && !isSelected ? "ring-2 ring-gold" : ""}`}
                                >
                                  <span className={cell.isTuesday ? "line-through decoration-gold/60" : ""}>
                                    {cell.day}
                                  </span>
                                  {cell.isTuesday && (
                                    <span className="text-[0.48rem] leading-none font-medium text-gold/80">
                                      Closed
                                    </span>
                                  )}
                                </button>
                              );
                            })}
                          </div>

                          <div className="mt-2.5 flex items-center justify-between border-t border-line/70 pt-2 text-[0.65rem] text-stone/80">
                            <span className="inline-flex items-center gap-1.5">
                              <span className="h-2 w-2 rounded-full ring-2 ring-gold" /> Today
                            </span>
                            <span>Closed on Tuesdays</span>
                          </div>
                        </div>
                      </div>

                      {/* Segmented Time-of-Day Tabs + 3-col Slots */}
                      <div className="flex flex-col md:col-span-6">
                        <p className="text-xs font-semibold text-ink">
                          Available times · <span className="text-gold">{dateSummary}</span>
                        </p>

                        <div
                          role="tablist"
                          aria-label="Time of day"
                          className="mt-2 grid grid-cols-3 gap-1 rounded-2xl border border-line bg-canvas/70 p-1"
                        >
                          {PERIODS.map((p) => {
                            const Icon = p.icon;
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
                                className={`flex cursor-pointer flex-col items-center rounded-xl px-2 py-2 transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
                                  active
                                    ? "bg-espresso text-canvas"
                                    : "text-stone hover:bg-card/80 hover:text-ink"
                                }`}
                              >
                                <span className="inline-flex items-center gap-1 text-xs font-semibold">
                                  <Icon className="h-3 w-3 text-gold" aria-hidden />
                                  {p.label}
                                </span>
                                <span
                                  className={`mt-0.5 text-[0.62rem] tabular-nums ${
                                    active ? "text-canvas/75" : "text-stone/70"
                                  }`}
                                >
                                  {count === 0 ? "Full" : `${count} slots`}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        <div id="field-time" className="mt-2.5 grid grid-cols-3 gap-2">
                          {visibleSlots.map((s) => {
                            const active = s === time;
                            return (
                              <button
                                key={s}
                                type="button"
                                aria-pressed={active}
                                onClick={() => {
                                  setPickedTime(s);
                                  setErrorMsg(null);
                                }}
                                className={`min-h-10.5 cursor-pointer rounded-xl border text-xs font-semibold tabular-nums transition-colors ${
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
                              No slots left on this day. Pick another date.
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* STEP 3: Ticket Summary + Name */}
                {step === 3 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.22, ease }}
                    className="space-y-4"
                  >
                    <h2 className="font-display text-2xl font-medium text-ink sm:text-3xl">
                      Confirm your booking
                    </h2>

                    {/* Luxury boarding-pass style appointment summary */}
                    <div className="rounded-2xl border border-line bg-canvas/70 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="flex items-center gap-1.5 text-[0.68rem] font-semibold tracking-wider text-gold uppercase">
                            <Sparkles className="h-3 w-3" aria-hidden /> Selected services
                          </p>
                          <ul className="mt-1.5 space-y-1 text-sm text-ink">
                            {selectedServices.map((s) => (
                              <li key={s.name} className="flex items-baseline justify-between gap-4">
                                <span className="font-medium">{s.name}</span>
                                <span className="text-xs font-semibold text-stone tabular-nums">
                                  {s.from ? "from " : ""}
                                  {formatINR(s.price)}
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="shrink-0 cursor-pointer text-xs font-semibold text-gold hover:underline"
                        >
                          Edit
                        </button>
                      </div>

                      <div className="mt-3.5 flex items-center justify-between gap-3 border-t border-dashed border-line pt-3 text-xs sm:text-sm">
                        <div className="flex items-center gap-2 text-ink">
                          <CalendarDays className="h-4 w-4 text-gold" aria-hidden />
                          <span className="font-semibold tabular-nums">
                            {dateSummary} · {timeSummary}
                          </span>
                          {totalMinutes > 0 && (
                            <span className="text-xs text-stone tabular-nums">(~{formatDuration(totalMinutes)})</span>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="shrink-0 cursor-pointer text-xs font-semibold text-gold hover:underline"
                        >
                          Change
                        </button>
                      </div>
                    </div>

                    {/* Minimal Name input + collapsed optional note */}
                    <div id="field-name">
                      <label htmlFor="booking-name" className="mb-1.5 block text-xs font-semibold text-ink">
                        Your name
                      </label>
                      <input
                        id="booking-name"
                        type="text"
                        autoComplete="name"
                        autoFocus
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          setErrorMsg(null);
                        }}
                        placeholder="e.g. Rohan Das"
                        className="field"
                      />
                    </div>

                    <div>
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

                    <p className="flex items-start gap-2 rounded-xl border border-gold/25 bg-gold/[0.06] px-3 py-2 text-[0.72rem] leading-relaxed text-stone">
                      <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-gold" aria-hidden />
                      <span>
                        Slots are held for 10 minutes past your appointment time, after which walk-in guests
                        may be seated.
                      </span>
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Inline validation message */}
              {errorMsg && (
                <p id="booking-error" role="alert" className="mt-3 text-xs font-medium text-red-800">
                  {errorMsg}
                </p>
              )}
            </div>

            {/* ── Clear Single-Action Bottom Bar ─────────────────────── */}
            <div className="flex flex-col gap-3 border-t border-line bg-sand/40 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="flex items-center justify-between gap-3 sm:justify-start">
                {step > 1 && (
                  <button
                    type="button"
                    id="booking-back"
                    onClick={() => {
                      setErrorMsg(null);
                      setStep((s) => (s === 3 ? 2 : 1));
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 text-xs font-semibold text-stone hover:text-ink"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" /> Back
                  </button>
                )}

                <p className="text-xs text-stone sm:text-sm">
                  {selectedServices.length > 0 ? (
                    <>
                      <strong className="font-semibold text-ink">
                        {selectedServices.length} {selectedServices.length === 1 ? "service" : "services"}
                      </strong>{" "}
                      •{" "}
                      <strong className="font-semibold text-ink tabular-nums">
                        {hasFromPrice ? "from " : ""}
                        {formatINR(totalPrice)}
                      </strong>
                      {date && time && (
                        <span className="hidden sm:inline">
                          {" "}
                          • {dateSummary} at <strong className="text-ink tabular-nums">{timeSummary}</strong>
                        </span>
                      )}
                    </>
                  ) : (
                    "Tap any service to start"
                  )}
                </p>
              </div>

              <button type="submit" id="booking-submit" className="btn-primary group min-h-11! w-full px-5! sm:w-auto">
                {step === 1 && (
                  <>
                    Next: Date &amp; Time <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
                {step === 2 && (
                  <>
                    Next: Confirm <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
                {step === 3 && (
                  <>
                    <MessageCircle className="h-4 w-4" /> Confirm on WhatsApp
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </AnimatePresence>
    </div>
  );
}
