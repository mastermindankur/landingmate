import type { Metadata } from "next";
import { ShieldAlert } from "lucide-react";

export const metadata: Metadata = {
  title: "Platform & Safety Disclaimer | LandingMate",
  description:
    "Important legal disclaimer and passenger safety guidelines for LandingMate.",
};

export default function DisclaimerPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#D97706]">
          <ShieldAlert className="h-4 w-4" aria-hidden="true" />
          <span>Important Legal &amp; Safety Notice</span>
        </div>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#0B1F3A]">
          Platform &amp; Safety Disclaimer
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Last Updated: December 12, 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              1. No Affiliation with Cab Operators or Airports
            </h2>
            <p className="mt-2">
              <strong>LandingMate</strong> is an independent passenger discovery
              platform. We are not affiliated with, endorsed by, sponsored by,
              or partnered with Uber, Ola, Rapido, GMR Hyderabad International
              Airport Limited (RGIA / HYD), or any airline or taxi operator. All
              trademarks belong to their respective owners.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              2. No Transportation, Dispatch, or Guarantee of Service
            </h2>
            <p className="mt-2">
              LandingMate does not provide transportation services, does not
              dispatch vehicles, and does not guarantee that a co-traveller or a
              cab will be available at your arrival time. Any cab ride you take
              is booked independently through third-party operators or airport
              counters.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              3. No Background Checks or Identity Verification
            </h2>
            <p className="mt-2">
              LandingMate does not verify the identity, government ID, flight
              booking, or background of any user. You are connecting with fellow
              members of the public entirely at your own discretion and risk.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              4. Third-Party Services (WhatsApp, Uber, Ola)
            </h2>
            <p className="mt-2">
              When you tap <strong>Message on WhatsApp</strong> or book a cab
              via an external app, you leave LandingMate and interact with
              third-party platforms governed by their own terms and privacy
              policies. LandingMate has no control over, and accepts no
              responsibility for, external communications or rides.
            </p>
          </section>

          <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-amber-950">
            <h2 className="text-base font-bold">
              5. Recommended Passenger Safety Checklist
            </h2>
            <ul className="mt-2.5 list-disc space-y-1.5 pl-5 text-xs leading-relaxed">
              <li>
                <strong>Meet in Public Zones:</strong> Always meet matched
                co-travellers inside well-lit, CCTV-monitored terminal arrival
                halls or official airport cab pickup pillars.
              </li>
              <li>
                <strong>Use Trackable Official Cabs:</strong> Book via official
                apps (Uber, Ola) or authorized airport prepaid taxi counters, and
                verify the vehicle number plate and driver OTP before boarding.
              </li>
              <li>
                <strong>Share Your Live Trip:</strong> Share your live ride
                tracking link with a trusted family member or friend.
              </li>
              <li>
                <strong>Agree on Fare Split Upfront:</strong> Confirm drop-off
                order and fare-split expectations with your co-traveller before
                starting the trip.
              </li>
              <li>
                <strong>Trust Your Instincts:</strong> If anything feels
                uncomfortable, decline the shared ride, mark yourself as
                re-opened or cancel, and take an independent cab.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </article>
  );
}
