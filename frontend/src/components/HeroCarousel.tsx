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
}

const AUTO_SLIDE_MS = 4000;

const SLIDES: SlideMeta[] = [
  {
    id: "split-fare",
    eyebrow: "SPLIT THE CAB FARE",
    badge: "HYD → Gachibowli",
  },
  {
    id: "flight-entry",
    eyebrow: "ENTER FLIGHT & TIME",
    badge: "AUTO-MATCH",
  },
  {
    id: "split-and-go",
    eyebrow: "1-TAP WHATSAPP & GO",
    badge: "UBER • OLA • RAPIDO",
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
          <span>HYD</span>
        </div>

        <div className="mx-3 flex flex-1 items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-sky-400" />
          <div className="h-px flex-1 border-t border-dashed border-white/40" />
          <Car className="h-4 w-4 text-amber-300" aria-hidden="true" />
          <div className="h-px flex-1 border-t border-dashed border-white/40" />
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
        </div>

        <div className="flex items-center gap-2 font-semibold text-white">
          <span>Gachibowli</span>
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/25 text-emerald-300">
            <MapPin className="h-4 w-4" aria-hidden="true" />
          </span>
        </div>
      </div>

      {/* Solo vs Shared visual seat comparison */}
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-white/10 bg-white/5 p-4 text-center">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-300">
            Solo
          </p>
          <div
            className="mt-3 flex items-center justify-center gap-1.5"
            aria-hidden="true"
          >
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
          <p className="mt-3 text-2xl font-extrabold text-slate-300 line-through decoration-rose-400/80 decoration-2">
            ₹1,000
          </p>
        </div>

        <div className="relative rounded-xl border border-emerald-400/40 bg-emerald-500/15 p-4 text-center">
          <span className="absolute -top-2.5 right-3 rounded-full bg-[#16A34A] px-2 py-0.5 text-[10px] font-bold text-white shadow">
            -67%
          </span>
          <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-200">
            Shared
          </p>
          <div
            className="mt-3 flex items-center justify-center gap-1.5"
            aria-hidden="true"
          >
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
          <p className="mt-3 text-2xl font-extrabold text-emerald-300">
            ₹335
            <span className="text-xs font-semibold text-emerald-100">/ea</span>
          </p>
        </div>
      </div>
    </div>
  );
}

function FlightEntryVisual() {
  return (
    <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-xl border border-white/15 bg-[#08172B]/80 p-4">
      {/* Left: 3-icon input */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs text-white">
          <PlaneLanding className="h-4 w-4 shrink-0 text-sky-300" aria-hidden="true" />
          <span className="font-bold">6E 214</span>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs text-white">
          <Clock className="h-4 w-4 shrink-0 text-amber-300" aria-hidden="true" />
          <span className="font-bold">22:15</span>
        </div>
        <div className="flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs text-white">
          <MapPin className="h-4 w-4 shrink-0 text-emerald-300" aria-hidden="true" />
          <span className="truncate font-bold">Gachibowli</span>
        </div>
      </div>

      {/* Center Arrow */}
      <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F59E0B] text-[#0B1F3A] shadow">
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </span>

      {/* Right: Visual Matches */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2.5 rounded-xl border border-emerald-400/35 bg-emerald-500/15 p-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-400 text-xs font-bold text-[#0B1F3A]">
            AN
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">Ananya</p>
            <p className="truncate text-[11px] text-emerald-200">22:20</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 rounded-xl border border-sky-400/35 bg-sky-500/15 p-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sky-400 text-xs font-bold text-[#0B1F3A]">
            RK
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-bold text-white">Rohan</p>
            <p className="truncate text-[11px] text-sky-200">22:30</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function SplitAndGoVisual() {
  return (
    <div className="grid grid-cols-[1fr_auto_1.1fr_auto_1fr] items-center gap-2 py-3">
      {/* Step 1 */}
      <div className="flex flex-col items-center rounded-xl border border-white/15 bg-white/10 p-3 text-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F59E0B] text-xs font-bold text-[#0B1F3A]">
          AN
        </span>
        <span className="mt-2.5 inline-flex items-center gap-1 rounded-md bg-[#16A34A] px-2.5 py-1 text-[10px] font-bold text-white">
          <MessageCircle className="h-3 w-3" aria-hidden="true" />
          Tap
        </span>
      </div>

      <ArrowRight className="h-4 w-4 text-sky-300" aria-hidden="true" />

      {/* Step 2 */}
      <div className="flex flex-col items-center rounded-xl border border-emerald-400/40 bg-[#14532D]/90 p-3 text-center shadow">
        <MessageCircle className="h-7 w-7 text-emerald-300" aria-hidden="true" />
        <p className="mt-2 text-[11px] font-semibold text-emerald-50">
          &ldquo;Share cab?&rdquo;
        </p>
        <CheckCheck className="mt-1 h-3.5 w-3.5 text-sky-300" aria-hidden="true" />
      </div>

      <ArrowRight className="h-4 w-4 text-emerald-300" aria-hidden="true" />

      {/* Step 3 */}
      <div className="flex flex-col items-center rounded-xl border border-sky-400/30 bg-sky-500/15 p-3 text-center">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sky-400/25 text-sky-200">
          <Car className="h-5 w-5" aria-hidden="true" />
        </span>
        <span className="mt-2.5 text-[11px] font-bold text-emerald-300">
          50–70% off
        </span>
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
      <div className="mt-4 flex min-h-[196px] items-center">
        <div className="w-full">
          {slide.id === "split-fare" && <SplitFareVisual />}
          {slide.id === "flight-entry" && <FlightEntryVisual />}
          {slide.id === "split-and-go" && <SplitAndGoVisual />}
        </div>
      </div>

      {/* Carousel Controls */}
      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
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
