"use client";

import { useEffect, useState } from "react";
import {
  ArrowRight,
  Car,
  ChevronLeft,
  ChevronRight,
  Clock,
  IndianRupee,
  MapPin,
  MessageCircle,
  PlaneLanding,
  User,
  Users,
} from "lucide-react";

interface SlideMeta {
  id: string;
  step: string;
  badge: string;
  headline: string;
  takeaway: string;
}

const AUTO_SLIDE_MS = 4000;

const SLIDES: SlideMeta[] = [
  {
    id: "land",
    step: "STEP 1",
    badge: "DEL • BOM • HYD • BLR",
    headline: "Land at the Airport.",
    takeaway: "Enter your flight number & arrival time in 30 seconds.",
  },
  {
    id: "match",
    step: "STEP 2",
    badge: "SAME DIRECTION",
    headline: "Find fellow passengers going your way.",
    takeaway: "Matched with travellers heading to your area.",
  },
  {
    id: "save",
    step: "STEP 3",
    badge: "OLA • UBER • RAPIDO",
    headline: "Share and Save 50–70% on Ola, Uber & Rapido.",
    takeaway: "Connect on WhatsApp & split the fare.",
  },
];

function LandVisual() {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between rounded-xl bg-white/10 px-4 py-3 text-xs font-semibold text-white">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-sky-500/25 text-sky-300">
            <PlaneLanding className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm font-bold">Airport Arrival</p>
            <p className="text-[11px] font-normal text-slate-300">
              HYD • DEL • BOM • BLR
            </p>
          </div>
        </div>
        <ArrowRight className="h-4 w-4 text-amber-300" aria-hidden="true" />
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
          <PlaneLanding
            className="mx-auto h-4 w-4 text-sky-300"
            aria-hidden="true"
          />
          <p className="mt-1.5 text-xs font-bold text-white">6E 214</p>
          <p className="text-[10px] text-slate-400">Flight</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
          <Clock
            className="mx-auto h-4 w-4 text-amber-300"
            aria-hidden="true"
          />
          <p className="mt-1.5 text-xs font-bold text-white">22:15</p>
          <p className="text-[10px] text-slate-400">Arrival</p>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-3 text-center">
          <MapPin
            className="mx-auto h-4 w-4 text-emerald-300"
            aria-hidden="true"
          />
          <p className="mt-1.5 truncate text-xs font-bold text-white">
            Gachibowli
          </p>
          <p className="text-[10px] text-slate-400">Area</p>
        </div>
      </div>
    </div>
  );
}

function SameDirectionVisual() {
  return (
    <div className="space-y-2.5 rounded-xl border border-white/15 bg-[#08172B]/80 p-3.5">
      <div className="flex items-center justify-between text-[11px] font-semibold">
        <span className="inline-flex items-center gap-1.5 text-emerald-300">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          Heading to Gachibowli
        </span>
        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] text-emerald-200">
          Same Window
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 pt-1">
        {[
          {
            initials: "You",
            time: "22:15",
            area: "Gachibowli",
            ring: "border-[#F59E0B]/60 bg-[#F59E0B]/15",
            avatar: "bg-[#F59E0B] text-[#0B1F3A]",
          },
          {
            initials: "AN",
            time: "22:20",
            area: "Madhapur",
            ring: "border-emerald-400/50 bg-emerald-500/15",
            avatar: "bg-emerald-400 text-[#0B1F3A]",
          },
          {
            initials: "RK",
            time: "22:30",
            area: "Kondapur",
            ring: "border-sky-400/50 bg-sky-500/15",
            avatar: "bg-sky-400 text-[#0B1F3A]",
          },
        ].map((person) => (
          <div
            key={person.initials}
            className={`flex flex-col items-center rounded-xl border p-2.5 text-center ${person.ring}`}
          >
            <span
              className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold ${person.avatar}`}
            >
              {person.initials}
            </span>
            <p className="mt-1.5 text-[11px] font-bold text-white">
              {person.time}
            </p>
            <p className="truncate text-[10px] text-slate-300">{person.area}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

function SaveFareVisual() {
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-white/10 bg-white/5 p-3.5 text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
            Solo Cab
          </span>
          <div
            className="mt-2 flex items-center justify-center gap-1.5"
            aria-hidden="true"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white">
              <User className="h-3.5 w-3.5" />
            </span>
            {[0, 1, 2].map((seat) => (
              <span
                key={seat}
                className="flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-white/20 text-[10px] text-slate-500"
              >
                ·
              </span>
            ))}
          </div>
          <p className="mt-2 text-2xl font-extrabold text-slate-300 line-through decoration-rose-400 decoration-2">
            ₹1,000
          </p>
        </div>

        <div className="relative rounded-xl border border-emerald-400/50 bg-emerald-500/15 p-3.5 text-center">
          <span className="absolute -top-2.5 right-3 rounded-full bg-[#16A34A] px-2.5 py-0.5 text-[10px] font-extrabold text-white shadow">
            SAVE 67%
          </span>
          <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
            Shared Ride
          </span>
          <div
            className="mt-2 flex items-center justify-center gap-1.5"
            aria-hidden="true"
          >
            {[
              { label: "You", cls: "bg-[#F59E0B] text-[#0B1F3A]" },
              { label: "AN", cls: "bg-emerald-400 text-[#0B1F3A]" },
              { label: "RK", cls: "bg-sky-400 text-[#0B1F3A]" },
            ].map((p) => (
              <span
                key={p.label}
                className={`flex h-7 w-7 items-center justify-center rounded-full text-[10px] font-extrabold ${p.cls}`}
              >
                {p.label}
              </span>
            ))}
          </div>
          <p className="mt-2 text-2xl font-extrabold text-emerald-300">
            ₹335
            <span className="text-xs font-semibold text-emerald-100">/ea</span>
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-xl bg-white/10 px-3.5 py-2 text-[11px] font-semibold text-slate-100">
        <span className="inline-flex items-center gap-1.5">
          <Car className="h-3.5 w-3.5 text-amber-300" aria-hidden="true" />
          Ola • Uber • Rapido
        </span>
        <span className="inline-flex items-center gap-1 text-emerald-300">
          <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          1-Tap WhatsApp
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
  }, [index]);

  const slide = SLIDES[index];

  return (
    <div
      className="rounded-2xl border border-white/15 bg-white/10 p-5 sm:p-6 backdrop-blur"
      aria-roledescription="carousel"
      aria-label="How LandingMate works"
    >
      {/* Top step & badge */}
      <div className="flex items-center justify-between gap-2 text-xs font-bold">
        <span className="inline-flex items-center gap-1.5 text-amber-300">
          {slide.id === "land" && (
            <PlaneLanding className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {slide.id === "match" && (
            <Users className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
          )}
          {slide.id === "save" && (
            <IndianRupee className="h-3.5 w-3.5 text-emerald-300" aria-hidden="true" />
          )}
          <span>{slide.step}</span>
        </span>
        <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-sky-100">
          {slide.badge}
        </span>
      </div>

      {/* Headline */}
      <p className="mt-2 text-lg font-extrabold tracking-tight text-white sm:text-xl">
        {slide.headline}
      </p>

      {/* Visual Stage */}
      <div className="mt-3.5 flex min-h-[168px] items-center">
        <div className="w-full">
          {slide.id === "land" && <LandVisual />}
          {slide.id === "match" && <SameDirectionVisual />}
          {slide.id === "save" && <SaveFareVisual />}
        </div>
      </div>

      {/* 1-line takeaway */}
      <p className="mt-3 text-xs font-medium text-slate-200">
        {slide.takeaway}
      </p>

      {/* Controls */}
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
              aria-label={`Slide ${i + 1}: ${s.step}`}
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
