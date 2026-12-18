import Link from "next/link";
import {
  ArrowRight,
  Clock,
  HeartHandshake,
  IndianRupee,
  MapPin,
  MessageCircle,
  PlaneLanding,
  ShieldCheck,
  Sparkles,
  Users,
} from "lucide-react";
import { HeroCarousel } from "@/components/HeroCarousel";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[#0B1F3A] px-4 py-12 text-white sm:px-6 sm:py-16">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-sky-200 ring-1 ring-white/15">
              <PlaneLanding className="h-3.5 w-3.5" aria-hidden="true" />
              <span>DEL • BOM • HYD • BLR</span>
            </div>

            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
              Don&apos;t pay full airport cab fare alone.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Enter your flight and arrival time. Match with travellers heading
              the same way and split an Uber, Ola, or Rapido.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Link
                href="/ride/new"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-6 py-3 text-base font-bold text-[#0B1F3A] shadow-sm transition hover:bg-[#D97706] hover:text-white"
              >
                <span>Find Your Co-Traveller</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-6 py-3 text-base font-semibold text-white transition hover:bg-white/20"
              >
                <span>Create Free Account</span>
              </Link>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-slate-300">
              <span>Zero fees</span>
              <span aria-hidden="true">•</span>
              <span>No app download</span>
              <span aria-hidden="true">•</span>
              <span>Direct WhatsApp</span>
            </div>
          </div>

          {/* Interactive 3-Slide Visual Carousel */}
          <div className="lg:col-span-5">
            <HeroCarousel />
          </div>
        </div>
      </section>

      {/* Value Props (Functional, Emotional, Social) */}
      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-4 sm:grid-cols-3">
          <article className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-[#D97706]">
              <IndianRupee className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0B1F3A]">
                Save 50–70% on Cabs
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Split ₹800–₹1,600 airport rides with 1–3 co-travellers.
              </p>
            </div>
          </article>

          <article className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-[#0284C7]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0B1F3A]">
                Safer Late Landings
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Meet a verified co-traveller at the gate instead of riding solo.
              </p>
            </div>
          </article>

          <article className="flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <HeartHandshake className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#0B1F3A]">
                1-Tap WhatsApp Connect
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                Message directly and hide your listing once matched.
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-t border-slate-200 bg-white px-4 py-12 sm:px-6"
      >
        <div className="mx-auto max-w-6xl">
          <h2 className="text-xl font-bold tracking-tight text-[#0B1F3A] sm:text-2xl">
            How it works in 30 seconds
          </h2>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <article className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1F3A] text-white">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0B1F3A]">
                  1. Enter Flight &amp; Zone
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  City, destination area &amp; IST arrival time.
                </p>
              </div>
            </article>

            <article className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#0B1F3A] text-white">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0B1F3A]">
                  2. See Ranked Matches
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Matched by same direction &amp; arrival window.
                </p>
              </div>
            </article>

            <article className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#16A34A] text-white">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#0B1F3A]">
                  3. WhatsApp &amp; Split Fare
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  Meet at the gate and share an Uber, Ola, or Rapido.
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Social Hook CTA */}
      <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
        <div className="flex flex-col justify-between gap-6 rounded-3xl bg-[#0B1F3A] p-7 text-white sm:flex-row sm:items-center sm:p-9">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Share Before You Fly</span>
            </div>
            <h2 className="mt-1.5 text-xl font-bold sm:text-2xl">
              Flying into Delhi, Mumbai, Hyderabad, or Bengaluru?
            </h2>
            <p className="mt-1 text-sm text-slate-200">
              Post before takeoff—and share LandingMate with friends flying this
              week.
            </p>
          </div>
          <Link
            href="/ride/new"
            className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-6 py-3 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#D97706] hover:text-white"
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            <span>Post Your Arrival</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
