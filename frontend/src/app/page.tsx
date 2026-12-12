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
import { ApiStatusBadge } from "@/components/ApiStatusBadge";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      {/* Hero: Functional + Emotional + Social JTBD */}
      <section className="relative overflow-hidden bg-[#0B1F3A] px-4 py-14 text-white sm:px-6 sm:py-20">
        <div className="mx-auto grid max-w-6xl gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-sky-200 ring-1 ring-white/15">
              <PlaneLanding className="h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Pilot: Delhi (DEL) • Mumbai (BOM) • Hyderabad (HYD) • Bengaluru
                (BLR)
              </span>
            </div>

            <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white sm:text-5xl sm:leading-[1.12]">
              Don&apos;t pay full airport cab fare alone.
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              Someone landing around your time is already heading to your side
              of the city. Find your co-traveller in 30 seconds, connect on
              WhatsApp, and split an Uber, Ola, or airport cab—safer, faster,
              and half the cost.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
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

            <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-slate-300">
              <span>Zero platform fees</span>
              <span aria-hidden="true">•</span>
              <span>No app download</span>
              <span aria-hidden="true">•</span>
              <ApiStatusBadge />
            </div>
          </div>

          {/* Concrete Fare-Split & Peace-of-Mind Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur">
              <div className="flex items-center justify-between text-xs font-semibold text-sky-200">
                <span>EXAMPLE AIRPORT RIDE</span>
                <span>22:15 IST ARRIVAL</span>
              </div>
              <p className="mt-2 text-lg font-bold text-white">
                DEL → Gurgaon Cyber City
              </p>
              <p className="mt-1 text-xs text-slate-300">
                Typical airport Uber/Ola fare: ~₹1,000
              </p>

              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/10 p-3.5">
                  <p className="text-[11px] font-semibold uppercase text-slate-300">
                    Riding Solo
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-white">
                    ₹1,000
                  </p>
                  <p className="mt-0.5 text-[11px] text-slate-300">
                    Full fare, solo ride
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-500/20 p-3.5 ring-1 ring-emerald-400/40">
                  <p className="text-[11px] font-semibold uppercase text-emerald-200">
                    With 1 Co-Traveller
                  </p>
                  <p className="mt-1 text-xl font-extrabold text-emerald-300">
                    ₹500 each
                  </p>
                  <p className="mt-0.5 text-[11px] text-emerald-100">
                    50% saved + safer ride
                  </p>
                </div>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-slate-200">
                Share with 2 co-travellers and pay ~₹335 each. Meet at the
                arrival gate, book your own Uber/Ola, and go.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Jobs-to-be-Done: Functional, Emotional, Social */}
      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-wider text-[#0284C7]">
            Built for Real Airport Arrivals
          </p>
          <h2 className="mt-1 text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl">
            More than splitting a bill—every arrival feels lighter
          </h2>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-3">
          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-100 text-[#D97706]">
              <IndianRupee className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#0B1F3A]">
              Save 50–70% &amp; Skip Surge Shock
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Airport cabs routinely cost ₹800–₹1,600. Team up with 1–3
              passengers heading to your exact zone and cut your fare
              immediately—while keeping your commute fast.
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-100 text-[#0284C7]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#0B1F3A]">
              Peace of Mind at Late-Night Landings
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Landing at 23:30 or 02:00 IST in a huge city can feel draining.
              Knowing a fellow traveller is waiting at the arrival gate makes
              the ride home calmer and safer.
            </p>
          </article>

          <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
              <HeartHandshake className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 text-lg font-bold text-[#0B1F3A]">
              Turn a Solo Commute into Connection
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              Meet neighbours, fellow founders, or students heading to the same
              corridor. Connect directly on WhatsApp—no awkward middlemen, no
              new chat apps to learn.
            </p>
          </article>
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-t border-slate-200 bg-white px-4 py-14 sm:px-6"
      >
        <div className="mx-auto max-w-6xl">
          <div className="max-w-xl">
            <h2 className="text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl">
              From touchdown to shared cab in 30 seconds
            </h2>
            <p className="mt-2 text-sm text-slate-600 sm:text-base">
              Designed to be effortless even when you&apos;re walking out of
              baggage claim.
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            <article className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1F3A] text-white">
                <Clock className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#0B1F3A]">
                1. Enter Date, Flight &amp; Zone
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Pick your city (Delhi, Mumbai, Hyderabad, or Bengaluru), tap
                your zone and area, and enter your 24h IST arrival time.
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#0B1F3A] text-white">
                <Users className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#0B1F3A]">
                2. See Ranked Co-Travellers
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                We match by direction corridor, arrival window, wait tolerance,
                and 4-seat cab capacity—hiding your email and flight number.
              </p>
            </article>

            <article className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#16A34A] text-white">
                <MessageCircle className="h-5 w-5" aria-hidden="true" />
              </div>
              <h3 className="mt-4 text-base font-bold text-[#0B1F3A]">
                3. Message on WhatsApp &amp; Ride
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                Tap once to open WhatsApp with your travel details pre-filled.
                Once matched, tap &ldquo;Hide Me&rdquo; so you&apos;re done!
              </p>
            </article>
          </div>
        </div>
      </section>

      {/* Strong Social Hook & Privacy Banner */}
      <section className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
        <div className="grid gap-6 rounded-3xl bg-[#0B1F3A] p-8 text-white sm:grid-cols-12 sm:items-center sm:p-10">
          <div className="sm:col-span-8">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>Share Before You Fly</span>
            </div>
            <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
              Flying into Delhi, Mumbai, Hyderabad, or Bengaluru soon?
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-200">
              Post your arrival before takeoff so co-travellers on your flight
              bank can find you before you even land. Know someone flying this
              week? Share LandingMate with them—the more travellers post, the
              faster everyone saves.
            </p>
          </div>
          <div className="flex flex-col gap-3 sm:col-span-4 sm:items-end">
            <Link
              href="/ride/new"
              className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#F59E0B] px-6 py-3 text-sm font-bold text-[#0B1F3A] transition hover:bg-[#D97706] hover:text-white sm:w-auto"
            >
              <MapPin className="h-4 w-4" aria-hidden="true" />
              <span>Post Your Arrival</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
