"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  Car,
  CheckCheck,
  ChevronLeft,
  ChevronRight,
  Clock,
  IndianRupee,
  Lock,
  MapPin,
  MessageCircle,
  PlaneLanding,
  Sparkles,
  User,
} from "lucide-react";

interface SlideMeta {
  id: string;
  eyebrow: string;
  badge: string;
  footer: string;
}

const AUTO_SLIDE_MS = 4000;

const SLIDES: SlideMeta[] = [
  {
    id: "split-fare",
    eyebrow: "SAME AIRPORT, SAME DIRECTION",
    badge: "HYD → Gachibowli",
    footer:
      "Most passengers head toward common destinations. Share an Uber, Ola, or Rapido instead of paying solo.",
  },
  {
    id: "flight-entry",
    eyebrow: "ENTER FLIGHT & ARRIVAL TIME",
    badge: "EXTREMELY SIMPLE",
    footer:
      "Just enter your flight number, arrival time, and destination to see fellow travellers heading the same way.",
  },
  {
    id: "split-and-go",
    eyebrow: "CONNECT & SPLIT THE FARE",
    badge: "UBER • OLA • RAPIDO",
    footer:
      "Connect on WhatsApp at the arrival gate, share your cab, and split the fare effortlessly.",
  },
];

function SplitFareVisual() {
  return (
    <div className="space-y-3">
      {/* Route bar */}
      <div className="flex items-center justify-between rounded-xl bg-white/10 px-3.5 py-2.5 text-xs">
        <div className="flex items-center gap-2 font-semibold text-white">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sky-500/25 text-sky-300">
            <PlaneLanding className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <p className="leading-tight">HYD Airport</p>
            <p className="text-[10px] font-normal text-slate-300">22:15 IST</p>
          </div>
        </div>

        <div className="mx-2 flex flex-1 items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
          <div className="h-px flex-1 border-t border-dashed border-sky-300/60" />
          <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-medium text-slate-200">
            Common route
          </span>
          <div className="h-px flex-1 border-t border-dashed border-emerald-300/60" />
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        </div>

        <div className="flex items-center gap-2 text-right font-semibold text-white">
          <div>
            <p className="leading-tight">Gachibowli</p>
            <p className="text-[10px] font-normal text-slate-300">Cab ~₹1,000</p>
          </div>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/25 text-emerald-300">
            <MapPin className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </div>

      {/* Solo vs Shared visual seat comparison */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-white/10 bg-white/5 p-3.5">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-300">
              Riding Solo
            </span>
            <span className="rounded bg-white/10 px-1.5 py-0.5 text-[10px] text-slate-300">
              1/4 seats
            </span>
          </div>

          <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-200/20 text-white">
              <User className="h-3.5 w-3.5" />
            </span>
            {[0, 1, 2].map((empty) => (
              <span
                key={empty}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-white/20 text-[10px] text-slate-400"
              >
                ·
              </span>
            ))}
          </div>

          <p className="mt-3 text-xl font-extrabold text-slate-200 line-through decoration-rose-400/80 decoration-2">
            ₹1,000
          </p>
          <p className="text-[11px] text-slate-400">Rising solo cab fare</p>
        </div>

        <div className="relative rounded-xl border border-emerald-400/40 bg-emerald-500/15 p-3.5">
          <span className="absolute -top-2.5 right-3 rounded-full bg-[#16A34A] px-2 py-0.5 text-[10px] font-bold text-white shadow">
            SAVE 67%
          </span>
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wide text-emerald-200">
              Shared Cab
            </span>
            <span className="rounded bg-emerald-400/20 px-1.5 py-0.5 text-[10px] font-semibold text-emerald-200">
              3/4 seats
            </span>
          </div>

          <div className="mt-3 flex items-center gap-1.5" aria-hidden="true">
            {[
              { initials: "You", bg: "bg-[#F59E0B] text-[#0B1F3A]" },
              { initials: "AK", bg: "bg-emerald-400 text-[#0B1F3A]" },
              { initials: "PS", bg: "bg-sky-400 text-[#0B1F3A]" },
            ].map((seat) => (
              <span
                key={seat.initials}
                className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-bold ${seat.bg}`}
              >
                {seat.initials}
              </span>
            ))}
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-emerald-300/40 text-[10px] text-emerald-200">
              +1
            </span>
          </div>

          <p className="mt-3 text-xl font-extrabold text-emerald-300">
            ₹335 <span className="text-xs font-semibold text-emerald-100">/ person</span>
          </p>
          <p className="text-[11px] text-emerald-100">Uber, Ola or Rapido</p>
        </div>
      </div>
    </div>
  );
}

function FlightEntryVisual() {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2.5 rounded-xl border border-white/15 bg-[#08172B]/80 p-3.5">
      {/* Left: Simple 3-field Input Card */}
      <div className="space-y-2 rounded-xl border border-white/10 bg-white/10 p-3">
        <p className="text-[10px] font-bold uppercase tracking-wider text-sky-200">
          Your Details
        </p>
        <div className="flex items-center gap-2 rounded-lg bg-[#0B1F3A]/80 px-2.5 py-1.5 text-[11px] text-white">
          <PlaneLanding className="h-3.5 w-3.5 shrink-0 text-sky-300" aria-hidden="true" />
          <span className="font-semibold">6E 214</span>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-[#0B1F3A]/80 px-2.5 py-1.5 text-[11px] text-white">
          <Clock className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-hidden="true" />
          <span className="font-semibold">22:15 IST</span>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-[#0B1F3A]/80 px-2.5 py-1.5 text-[11px] text-white">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-emerald-300" aria-hidden="true" />
          <span className="truncate font-semibold">Gachibowli</span>
        </div>
      </div>

      {/* Center Arrow */}
      <div className="flex flex-col items-center gap-1">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F59E0B] text-[#0B1F3A] shadow">
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </span>
        <span className="text-[9px] font-bold uppercase tracking-wide text-amber-300">
          Match
        </span>
      </div>

      {/* Right: Instant Co-Traveller Matches */}
      <div className="space-y-2 rounded-xl border border-emerald-400/35 bg-emerald-500/10 p-3">
        <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
          Same Direction
        </p>

        <div className="flex items-center gap-2 rounded-lg bg-white/10 p-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-400 text-[10px] font-bold text-[#0B1F3A]">
            AN
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-bold text-white">Ananya</p>
            <p className="truncate text-[10px] text-emerald-200">22:20 • Madhapur</p>
          </div>
        </div>

        <div className="flex items-center gap-2 rounded-lg bg-white/10 p-2">
          <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-sky-400 text-[10px] font-bold text-[#0B1F3A]">
            RK
          </span>
          <div className="min-w-0">
            <p className="truncate text-[11px] font-bold text-white">Rohan</p>
            <p className="truncate text-[10px] text-sky-200">22:30 • Kondapur</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SplitAndGoVisual() {
  return (
    <div className="space-y-3">
      {/* 3-Step Visual Flow */}
      <div className="grid grid-cols-[1fr_auto_1.2fr_auto_1fr] items-center gap-1.5">
        {/* Step 1: Tap Match */}
        <div className="flex flex-col items-center rounded-xl border border-white/15 bg-white/10 p-2.5 text-center">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F59E0B] text-xs font-bold text-[#0B1F3A]">
            AN
          </span>
          <p className="mt-1.5 text-[11px] font-bold text-white">Fellow</p>
          <span className="mt-1.5 inline-flex items-center gap-1 rounded-md bg-[#16A34A] px-2 py-1 text-[10px] font-bold text-white">
            <MessageCircle className="h-3 w-3" aria-hidden="true" />
            Connect
          </span>
        </div>

        <ArrowRight className="h-4 w-4 text-sky-300" aria-hidden="true" />

        {/* Step 2: Pre-filled WhatsApp Bubble */}
        <div className="rounded-xl border border-emerald-400/40 bg-[#14532D]/90 p-2.5 shadow">
          <div className="flex items-center gap-1 text-[10px] font-semibold text-emerald-200">
            <MessageCircle className="h-3 w-3" aria-hidden="true" />
            WhatsApp
          </div>
          <p className="mt-1 text-[10px] leading-snug text-emerald-50">
            &ldquo;Landing HYD 22:15 → Gachibowli. Share an Uber or Ola?&rdquo;
          </p>
          <div className="mt-1 flex justify-end text-sky-300">
            <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
        </div>

        <ArrowRight className="h-4 w-4 text-emerald-300" aria-hidden="true" />

        {/* Step 3: Split Cab Fare */}
        <div className="flex flex-col items-center rounded-xl border border-sky-400/30 bg-sky-500/15 p-2.5 text-center">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sky-400/25 text-sky-200">
            <Car className="h-5 w-5" aria-hidden="true" />
          </span>
          <p className="mt-1.5 text-[11px] font-bold text-white">Split Fare</p>
          <span className="mt-1 text-[10px] text-emerald-300">50–70% off</span>
        </div>
      </div>

      {/* Bottom Ride Options + Privacy Strip */}
      <div className="grid grid-cols-2 gap-2.5 text-[11px]">
        <div className="flex items-center gap-2 rounded-xl bg-white/10 px-3 py-2 text-slate-200">
          <Car className="h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />
          <span>Uber • Ola • Rapido</span>
        </div>
        <div className="flex items-center gap-2 rounded-xl bg-amber-500/15 px-3 py-2 text-amber-200 ring-1 ring-amber-400/30">
          <Lock className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <span>Hide Me in 1 click</span>
        </div>
      </div>
    </div>
  );
}

export function HeroCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, AUTO_SLIDE_MS);
    return () => clearInterval(timer);
  }, []);

  const slide = SLIDES[index];

  return (
    <div
      className="rounded-2xl border border-white/15 bg-white/10 p-5 sm:p-6 backdrop-blur"
      aria-roledescription="carousel"
      aria-label="How LandingMate helps arriving passengers"
    >
      {/* Top eyebrow & route badge */}
      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-sky-200">
        <span className="inline-flex items-center gap-1.5">
          {slide.id === "split-fare" && (
            <IndianRupee className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
          )}
          {slide.id === "flight-entry" && (
            <Sparkles className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
          )}
          {slide.id === "split-and-go" && (
            <MessageCircle className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
          )}
          <span>{slide.eyebrow}</span>
        </span>
        <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] text-white">
          {slide.badge}
        </span>
      </div>

      {/* Visual Stage */}
      <div className="mt-4 min-h-[214px]">
        {slide.id === "split-fare" && <SplitFareVisual />}
        {slide.id === "flight-entry" && <FlightEntryVisual />}
        {slide.id === "split-and-go" && <SplitAndGoVisual />}
      </div>

      {/* Concise caption */}
      <p className="mt-3 min-h-9 text-xs leading-relaxed text-slate-200">
        {slide.footer}
      </p>

      {/* Carousel Controls */}
      <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
        <div
          className="flex items-center gap-1.5"
          role="tablist"
          aria-label="Choose slide"
        >
          {SLIDES.map((s, i) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Slide ${i + 1}: ${s.eyebrow}`}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all ${
                i === index
                  ? "w-7 bg-[#F59E0B]"
                  : "w-2 bg-white/35 hover:bg-white/60"
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() =>
              setIndex((prev) => (prev - 1 + SLIDES.length) % SLIDES.length)
            }
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Next slide"
            onClick={() => setIndex((prev) => (prev + 1) % SLIDES.length)}
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20"
          >
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
