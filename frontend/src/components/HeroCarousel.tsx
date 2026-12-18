"use client";

import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  IndianRupee,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";

interface Slide {
  eyebrow: string;
  badge: string;
  title: string;
  subtitle: string;
  leftLabel: string;
  leftValue: string;
  leftNote: string;
  rightLabel: string;
  rightValue: string;
  rightNote: string;
  footer: string;
  icon: "rupee" | "shield" | "whatsapp";
}

const SLIDES: Slide[] = [
  {
    eyebrow: "SAVE ON EVERY ARRIVAL",
    badge: "22:15 IST",
    title: "DEL → Gurgaon Cyber City",
    subtitle: "Typical airport Uber/Ola fare: ~₹1,000",
    leftLabel: "Riding Solo",
    leftValue: "₹1,000",
    leftNote: "Full fare, solo ride",
    rightLabel: "With 1 Co-Traveller",
    rightValue: "₹500 each",
    rightNote: "50% saved immediately",
    footer:
      "Share with 2 co-travellers and pay ~₹335 each. Meet at the arrival gate, book your own Uber/Ola, and go.",
    icon: "rupee",
  },
  {
    eyebrow: "SAFER LATE-NIGHT LANDINGS",
    badge: "23:45 IST",
    title: "BOM → Bandra / BKC",
    subtitle: "Peace of mind when landing late at night",
    leftLabel: "Stepping Out Alone",
    leftValue: "Solo",
    leftNote: "Long wait, late-night cab",
    rightLabel: "With LandingMate",
    rightValue: "2–3 Travellers",
    rightNote: "Same zone, calmer ride",
    footer:
      "Only travellers heading to your area within 12 km and your wait window are matched—never strangers going across town.",
    icon: "shield",
  },
  {
    eyebrow: "30-SECOND WHATSAPP HANDOFF",
    badge: "1-TAP CONNECT",
    title: "BLR → Whitefield • HYD → Gachibowli",
    subtitle: "No new chat app to install or learn",
    leftLabel: "Step 1",
    leftValue: "Post Arrival",
    leftNote: "Date, flight & zone",
    rightLabel: "Step 2",
    rightValue: "WhatsApp",
    rightNote: "Pre-filled message",
    footer:
      "Tap Message on WhatsApp to coordinate pickup at the gate—and click 'Hide Me' as soon as you've found your match.",
    icon: "whatsapp",
  },
];

export function HeroCarousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % SLIDES.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [paused]);

  const slide = SLIDES[index];

  return (
    <div
      className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      aria-roledescription="carousel"
      aria-label="How LandingMate helps arriving passengers"
    >
      <div className="flex items-center justify-between text-xs font-semibold text-sky-200">
        <span className="inline-flex items-center gap-1.5">
          {slide.icon === "rupee" && (
            <IndianRupee className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {slide.icon === "shield" && (
            <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {slide.icon === "whatsapp" && (
            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          <span>{slide.eyebrow}</span>
        </span>
        <span>{slide.badge}</span>
      </div>

      <p className="mt-2.5 text-lg font-bold text-white">{slide.title}</p>
      <p className="mt-1 text-xs text-slate-300">{slide.subtitle}</p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-xl bg-white/10 p-3.5">
          <p className="text-[11px] font-semibold uppercase text-slate-300">
            {slide.leftLabel}
          </p>
          <p className="mt-1 text-xl font-extrabold text-white">
            {slide.leftValue}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-300">
            {slide.leftNote}
          </p>
        </div>
        <div className="rounded-xl bg-emerald-500/20 p-3.5 ring-1 ring-emerald-400/40">
          <p className="text-[11px] font-semibold uppercase text-emerald-200">
            {slide.rightLabel}
          </p>
          <p className="mt-1 text-xl font-extrabold text-emerald-300">
            {slide.rightValue}
          </p>
          <p className="mt-0.5 text-[11px] text-emerald-100">
            {slide.rightNote}
          </p>
        </div>
      </div>

      <p className="mt-4 min-h-10 text-xs leading-relaxed text-slate-200">
        {slide.footer}
      </p>

      {/* Carousel Controls */}
      <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
        <div className="flex items-center gap-1.5" role="tablist" aria-label="Choose slide">
          {SLIDES.map((s, i) => (
            <button
              key={s.eyebrow}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`Slide ${i + 1}: ${s.eyebrow}`}
              onClick={() => setIndex(i)}
              className={`h-2 rounded-full transition-all ${
                i === index
                  ? "w-6 bg-[#F59E0B]"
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
