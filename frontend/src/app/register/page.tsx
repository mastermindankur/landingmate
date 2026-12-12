"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { MessageCircle } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { registerUser } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const { setUser } = useAuth();
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("+91");
  const [shareWhatsapp, setShareWhatsapp] = useState(true);
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try {
      const res = await registerUser({
        first_name: firstName,
        last_name: lastName || undefined,
        email,
        whatsapp_number: whatsappNumber,
        share_whatsapp_with_group: shareWhatsapp,
        accepted_terms: acceptedTerms,
        password,
      });
      setUser(res.user);
      router.push("/ride/new");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Unable to create account."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="mx-auto max-w-md px-4 py-12 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-[#0B1F3A]">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Connect with fellow passengers at the airport and split your Uber,
          Ola, or cab fare.
        </p>

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="reg-first-name"
                className="block text-sm font-semibold text-[#0B1F3A]"
              >
                First name
              </label>
              <input
                id="reg-first-name"
                type="text"
                required
                autoComplete="given-name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Aarav"
                className="mt-1.5 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
              />
            </div>

            <div>
              <label
                htmlFor="reg-last-name"
                className="block text-sm font-semibold text-[#0B1F3A]"
              >
                Last name{" "}
                <span className="font-normal text-slate-400">(optional)</span>
              </label>
              <input
                id="reg-last-name"
                type="text"
                autoComplete="family-name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Sharma"
                className="mt-1.5 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="reg-email"
              className="block text-sm font-semibold text-[#0B1F3A]"
            >
              Email address
            </label>
            <input
              id="reg-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
            <label
              htmlFor="reg-whatsapp"
              className="flex items-center gap-1.5 text-sm font-semibold text-[#0B1F3A]"
            >
              <MessageCircle
                className="h-4 w-4 text-[#0284C7]"
                aria-hidden="true"
              />
              <span>WhatsApp number (with country code)</span>
            </label>
            <input
              id="reg-whatsapp"
              type="tel"
              required
              autoComplete="tel"
              aria-describedby="reg-whatsapp-hint"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="+919876543210"
              className="mt-1.5 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
            />
            <p id="reg-whatsapp-hint" className="mt-1 text-xs text-slate-500">
              Hidden from public search. Only shared with accepted co-travellers
              in your ride group.
            </p>
            <label className="mt-2.5 flex cursor-pointer items-start gap-2 text-xs text-slate-700">
              <input
                type="checkbox"
                checked={shareWhatsapp}
                onChange={(e) => setShareWhatsapp(e.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0284C7]"
              />
              <span>
                Allow accepted group members to connect with me via WhatsApp
              </span>
            </label>
          </div>

          <div>
            <label
              htmlFor="reg-password"
              className="block text-sm font-semibold text-[#0B1F3A]"
            >
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              aria-describedby="reg-password-hint"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
            />
            <p id="reg-password-hint" className="mt-1 text-xs text-slate-500">
              Minimum 8 characters. Hashed securely with Argon2id.
            </p>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-700">
            <input
              type="checkbox"
              required
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-[#0284C7]"
            />
            <span>
              I agree to the{" "}
              <Link href="/terms" className="font-semibold text-[#0284C7] hover:underline">
                Terms &amp; Conditions
              </Link>
              ,{" "}
              <Link href="/privacy" className="font-semibold text-[#0284C7] hover:underline">
                Privacy Policy
              </Link>
              , and{" "}
              <Link href="/disclaimer" className="font-semibold text-[#0284C7] hover:underline">
                Disclaimer
              </Link>
              , and consent to my travel details being used for co-traveller
              matchmaking.
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="min-h-12 w-full rounded-xl bg-[#0B1F3A] px-4 py-3 text-sm font-bold text-white transition hover:bg-[#16325B] disabled:opacity-60"
          >
            {submitting ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[#0284C7] hover:underline"
          >
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
}
