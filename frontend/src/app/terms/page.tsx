import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms & Conditions | LandingMate",
  description:
    "Comprehensive Terms & Conditions governing the use of LandingMate's peer-to-peer airport cab-sharing coordination platform.",
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0284C7]">
          Legal Agreement
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#0B1F3A]">
          Terms &amp; Conditions
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Effective Date: December 12, 2026 • Last Updated: December 12, 2026
        </p>

        <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs leading-relaxed text-slate-700">
          <strong>Important Summary:</strong> LandingMate is strictly a
          peer-to-peer passenger discovery tool. We do <strong>not</strong>{" "}
          operate cabs, verify users or drivers, guarantee ride availability, or
          process payments. All travel, WhatsApp conversations, cab bookings, and
          fare splits are entered into independently at your own risk.
        </div>

        <div className="mt-8 space-y-7 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              1. Acceptance of Terms &amp; Electronic Record
            </h2>
            <p className="mt-2">
              These Terms &amp; Conditions (&ldquo;Terms&rdquo;) constitute a
              legally binding agreement between you (&ldquo;User&rdquo;,
              &ldquo;you&rdquo;) and the operators of{" "}
              <strong>LandingMate</strong> (&ldquo;LandingMate&rdquo;,
              &ldquo;we&rdquo;, &ldquo;us&rdquo;, &ldquo;our&rdquo;). By
              creating an account, posting an arrival, or using any part of the
              Platform, you acknowledge that you have read, understood, and
              agreed to be bound by these Terms, our{" "}
              <Link
                href="/privacy"
                className="font-semibold text-[#0284C7] hover:underline"
              >
                Privacy Policy
              </Link>
              , and our{" "}
              <Link
                href="/disclaimer"
                className="font-semibold text-[#0284C7] hover:underline"
              >
                Platform &amp; Safety Disclaimer
              </Link>
              .
            </p>
            <p className="mt-2">
              This document is an electronic record in terms of the Information
              Technology Act, 2000 (India) and the rules thereunder, generated
              by a computer system and does not require any physical or digital
              signatures.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              2. Platform Role — Strictly an Intermediary Bulletin Board
            </h2>
            <p className="mt-2">
              LandingMate provides a digital directory that helps arriving
              airport passengers discover other passengers landing around a
              similar time and travelling toward compatible destination areas so
              they may independently coordinate sharing a third-party cab (such
              as Uber, Ola, or an authorized airport taxi).
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Not a Transport Aggregator or Carrier:</strong>{" "}
                LandingMate is not a motor vehicle aggregator, taxi operator,
                dispatch service, or common carrier.
              </li>
              <li>
                <strong>No Booking or Payment Involvement:</strong> We do not
                book vehicles, set fares, collect commissions, or process
                fare-split payments.
              </li>
              <li>
                <strong>Intermediary Status:</strong> LandingMate acts solely as
                a passive intermediary enabling user-submitted travel listings
                and voluntary peer-to-peer contact.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              3. Eligibility &amp; Account Responsibilities
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                You must be at least <strong>18 years of age</strong> and
                legally competent to enter into a binding contract under the
                Indian Contract Act, 1872 (or applicable local law).
              </li>
              <li>
                You must provide truthful, accurate, and up-to-date account,
                WhatsApp contact, and travel information.
              </li>
              <li>
                You are solely responsible for maintaining the confidentiality
                of your login credentials and all activities under your account.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              4. Acceptable Use &amp; Prohibited Conduct
            </h2>
            <p className="mt-2">You agree NOT to:</p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                Post false, misleading, or spam flight/arrival requests.
              </li>
              <li>
                Use the Platform for commercial taxi solicitation, driver
                touting, marketing, or unsolicited messaging.
              </li>
              <li>
                Scrape, harvest, store, or redistribute other users&apos; names,
                travel details, or WhatsApp numbers/links.
              </li>
              <li>
                Harass, threaten, stalk, discriminate against, or engage in
                unlawful or unsafe behavior toward any co-traveller.
              </li>
              <li>
                Attempt to bypass rate limits, authentication controls, or
                security mechanisms of the Platform.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              5. Matchmaking, WhatsApp Handoff &amp; Fare Splitting
            </h2>
            <p className="mt-2">
              Matchmaking is performed automatically based on airport, arrival
              time window, passenger/luggage capacity, and destination corridor.
              We do not guarantee that a match will be found for any arrival.
            </p>
            <p className="mt-2">
              When you opt in to share your WhatsApp number, matched
              co-travellers may initiate a 1-to-1 WhatsApp conversation with you
              via a <code>wa.me</code> deep link. Any subsequent communication,
              pickup coordination, cab booking, and fare-splitting arrangement is
              strictly a private matter between you and your co-travellers.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              6. No Verification &amp; Assumption of Personal Risk
            </h2>
            <p className="mt-2">
              <strong>
                LandingMate does not perform identity verification, government ID
                checks, criminal background checks, or flight ticket
                verification on users.
              </strong>{" "}
              You acknowledge that sharing a cab with strangers carries inherent
              personal, financial, and safety risks, and you voluntarily assume
              all such risks. You are solely responsible for exercising caution,
              meeting in well-lit public airport zones, and verifying the cab and
              driver details independently.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              7. Disclaimer of Warranties
            </h2>
            <p className="mt-2">
              The Platform is provided on an &ldquo;AS IS&rdquo; and &ldquo;AS
              AVAILABLE&rdquo; basis without warranties of any kind, express or
              implied, including but not limited to merchantability, fitness for
              a particular purpose, accuracy of estimated flight arrival times,
              continuous availability, or non-infringement.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              8. Limitation of Liability
            </h2>
            <p className="mt-2">
              To the fullest extent permitted by applicable law, LandingMate,
              its founders, contributors, and affiliates shall not be liable for
              any direct, indirect, incidental, special, consequential, or
              exemplary damages—including personal injury, emotional distress,
              property loss, theft, missed flights, ride cancellations, or fare
              disputes—arising out of or related to your use of the Platform or
              any ride shared with another user. In no event shall
              LandingMate&apos;s total aggregate liability exceed INR 1,000 (or
              the total fees paid by you to LandingMate in the preceding 12
              months, whichever is lower).
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              9. Indemnification
            </h2>
            <p className="mt-2">
              You agree to indemnify, defend, and hold harmless LandingMate and
              its operators from and against any claims, liabilities, damages,
              losses, and expenses (including reasonable legal fees) arising out
              of your use of the Platform, your violation of these Terms, your
              interactions or shared rides with other users, or your violation
              of any third-party rights or applicable laws.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              10. Suspension, Termination &amp; Changes to Terms
            </h2>
            <p className="mt-2">
              We reserve the right to suspend or terminate any account at our
              sole discretion if we suspect misuse, safety concerns, or
              violation of these Terms. We may update these Terms from time to
              time; continued use of the Platform after updates constitutes
              acceptance of the revised Terms.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              11. Governing Law, Jurisdiction &amp; Grievance Officer
            </h2>
            <p className="mt-2">
              These Terms are governed by the laws of India. Any dispute arising
              out of or in connection with these Terms shall be subject to the
              exclusive jurisdiction of the competent courts in{" "}
              <strong>Hyderabad, Telangana, India</strong>.
            </p>
            <p className="mt-2">
              For complaints, safety reports, or legal notices, contact our
              Grievance Officer at{" "}
              <span className="font-semibold text-[#0B1F3A]">
                grievance@landingmate.in
              </span>
              .
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
