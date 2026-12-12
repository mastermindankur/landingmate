import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | LandingMate",
  description:
    "Comprehensive Privacy Policy detailing how LandingMate collects, uses, shares, protects, and deletes personal data.",
};

export default function PrivacyPage() {
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-wider text-[#0284C7]">
          Data Protection &amp; Privacy
        </p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-[#0B1F3A]">
          Privacy Policy
        </h1>
        <p className="mt-2 text-xs text-slate-500">
          Effective Date: December 12, 2026 • Last Updated: December 12, 2026
        </p>

        <div className="mt-6 rounded-xl border border-sky-200 bg-sky-50 p-4 text-xs leading-relaxed text-[#0B1F3A]">
          <strong>Our Privacy Commitment:</strong> We collect only the minimum
          data needed to match you with fellow airport passengers heading in the
          same direction. We never sell your personal data, and you can hide or
          delete your data at any time.
        </div>

        <div className="mt-8 space-y-7 text-sm leading-relaxed text-slate-700">
          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              1. Scope &amp; Data Fiduciary
            </h2>
            <p className="mt-2">
              This Privacy Policy describes how <strong>LandingMate</strong>{" "}
              (&ldquo;we&rdquo;, &ldquo;our&rdquo;, &ldquo;us&rdquo;) collects,
              processes, stores, and protects personal data when you use our web
              application, in accordance with applicable Indian data protection
              principles, including the Digital Personal Data Protection Act,
              2023 (DPDPA) and the Information Technology Act, 2000.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              2. Personal Data We Collect
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Identity &amp; Account Data:</strong> First name,
                optional last name, public display name, email address, and
                password (stored exclusively as an Argon2id cryptographic hash).
              </li>
              <li>
                <strong>Contact Data:</strong> WhatsApp / mobile phone number in
                E.164 format and your explicit opt-in preference for sharing a
                WhatsApp connect link with matched travellers.
              </li>
              <li>
                <strong>Travel &amp; Arrival Data:</strong> Arrival airport,
                travel date, optional airline/flight number, arrival time (IST),
                destination area, passenger count, luggage count, and acceptable
                waiting window.
              </li>
              <li>
                <strong>Technical &amp; Security Data:</strong> Essential{" "}
                <code>HttpOnly</code> authentication cookies and temporary IP
                rate-limiting counters used strictly to protect the Platform
                against abuse and unauthorized access. We do not use third-party
                advertising trackers.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              3. Purpose Limitation &amp; Consent
            </h2>
            <p className="mt-2">
              We process your personal data strictly on the basis of your
              explicit consent at sign-up and only for the following purposes:
            </p>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                Computing compatible co-traveller matches based on airport,
                arrival window, capacity, and destination corridor.
              </li>
              <li>
                Enabling one-tap 1-to-1 WhatsApp connection between matched
                passengers when you opt in.
              </li>
              <li>
                Authenticating your account, preventing fraud/spam, and
                enforcing platform safety.
              </li>
            </ul>
            <p className="mt-2">
              We do <strong>not</strong> sell, rent, or trade your personal data
              or phone number to third-party marketers or data brokers.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              4. What Other Users Can &amp; Cannot See
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Visible to Matched Co-Travellers:</strong> Your display
                name, arrival date &amp; time (IST), destination area/corridor,
                passenger/bag counts, wait window, and—only if you have opted
                in—a pre-filled <strong>Message on WhatsApp</strong> link.
              </li>
              <li>
                <strong>Never Exposed Publicly:</strong> Your email address,
                password hash, last name, and flight number are never returned in
                matching results.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              5. Data Retention &amp; Instant Opt-Out
            </h2>
            <p className="mt-2">
              Your arrival listing remains visible to potential matches only while
              its status is <code>active</code>. You may click{" "}
              <strong>&ldquo;I Found a Match (Hide Me)&rdquo;</strong> or{" "}
              <strong>Cancel</strong> at any time to immediately remove your
              arrival from matching results. When you delete your account from
              your Profile page, your personal identifiers (name, email,
              WhatsApp number) are permanently anonymized.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              6. Security Safeguards
            </h2>
            <p className="mt-2">
              We implement industry-standard technical safeguards including
              Argon2id password hashing, <code>HttpOnly</code> and{" "}
              <code>SameSite</code> session cookies, strict input validation,
              parameterized database queries, and endpoint rate limiting.
              However, no internet transmission is 100% immune from risk, and
              you share information on WhatsApp or in person at your discretion.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              7. Your Rights as a Data Principal
            </h2>
            <ul className="mt-2 list-disc space-y-1.5 pl-5">
              <li>
                <strong>Access &amp; Correction:</strong> View and update your
                profile details and WhatsApp opt-in preference at any time via
                the Profile page.
              </li>
              <li>
                <strong>Withdrawal of Consent &amp; Erasure:</strong> Disable
                WhatsApp sharing, hide/cancel active arrivals, or permanently
                delete your account.
              </li>
              <li>
                <strong>Grievance Redressal:</strong> Contact our Data Grievance
                Officer at{" "}
                <span className="font-semibold text-[#0B1F3A]">
                  grievance@landingmate.in
                </span>{" "}
                for any privacy concern or deletion request.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              8. Children&apos;s Privacy
            </h2>
            <p className="mt-2">
              LandingMate is strictly intended for individuals aged 18 and older.
              We do not knowingly collect personal data from minors.
            </p>
          </section>
        </div>
      </div>
    </article>
  );
}
