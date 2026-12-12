"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Luggage,
  MapPin,
  MessageCircle,
  RotateCcw,
  Sparkles,
  Users,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import {
  fetchMatches,
  markTravelRequestMatched,
  reopenTravelRequest,
  type MatchListResponse,
} from "@/lib/api";

function MatchesContent() {
  const { user, loading: authLoading } = useAuth();
  const searchParams = useSearchParams();
  const travelRequestId = searchParams.get("travel_request_id");
  const justPosted = searchParams.get("posted") === "1";

  const [data, setData] = useState<MatchListResponse | null>(null);
  const [loading, setLoading] = useState(Boolean(travelRequestId));
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadMatches = useCallback(async () => {
    if (!user || !travelRequestId) return;
    const res = await fetchMatches(travelRequestId);
    setData(res);
  }, [user, travelRequestId]);

  useEffect(() => {
    if (!user || !travelRequestId) return;
    let active = true;
    fetchMatches(travelRequestId)
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Could not load matches."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user, travelRequestId]);

  async function handleMarkMatched() {
    if (!travelRequestId) return;
    setUpdatingStatus(true);
    setError(null);
    try {
      await markTravelRequestMatched(travelRequestId);
      await loadMatches();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update status."
      );
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleReopen() {
    if (!travelRequestId) return;
    setUpdatingStatus(true);
    setError(null);
    try {
      await reopenTravelRequest(travelRequestId);
      await loadMatches();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not reopen request."
      );
    } finally {
      setUpdatingStatus(false);
    }
  }

  if (authLoading) {
    return <p className="text-sm text-slate-600">Loading...</p>;
  }

  if (!user) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs">
        <h1 className="text-xl font-bold text-[#0B1F3A]">Sign in required</h1>
        <p className="mt-2 text-sm text-slate-600">
          Please sign in to view matched co-travellers for your arrival.
        </p>
        <Link
          href="/login"
          className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-sm font-bold text-white"
        >
          Sign in
        </Link>
      </div>
    );
  }

  if (!travelRequestId) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs">
        <h1 className="text-xl font-bold text-[#0B1F3A]">
          Select an arrival first
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Post your flight date and destination area to find co-travellers.
        </p>
        <Link
          href="/ride/new"
          className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#F59E0B] px-5 py-2.5 text-sm font-bold text-[#0B1F3A]"
        >
          Post Arrival
        </Link>
      </div>
    );
  }

  if (loading) {
    return <p className="text-sm text-slate-600">Finding co-travellers...</p>;
  }

  if (error && !data) {
    return (
      <div
        role="alert"
        className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800"
      >
        {error}
      </div>
    );
  }

  if (!data) return null;

  const { request, matches } = data;
  const isMatched = request.status === "matched";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/ride/new"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284C7] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to arrivals</span>
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {/* Primary Focus: Compatible Co-Travellers */}
      {isMatched ? (
        <div
          role="status"
          className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-center text-emerald-950"
        >
          <CheckCircle2
            className="mx-auto h-8 w-8 text-emerald-600"
            aria-hidden="true"
          />
          <h1 className="mt-2 text-xl font-bold">
            You&apos;re marked as Matched!
          </h1>
          <p className="mt-1 text-xs text-emerald-900">
            Your arrival is now hidden from other passengers so you won&apos;t
            receive more requests. Need to find someone else? Click{" "}
            <strong>Re-open for Matching</strong> below.
          </p>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          {matches.length > 0 && (
            <div
              role="status"
              className="mb-5 flex items-center gap-3 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-emerald-950"
            >
              <Sparkles
                className="h-5 w-5 shrink-0 text-emerald-600"
                aria-hidden="true"
              />
              <p className="text-sm font-bold">
                {matches.length}{" "}
                {matches.length === 1
                  ? "Compatible Co-Traveller Found!"
                  : "Compatible Co-Travellers Found!"}{" "}
                <span className="font-normal text-emerald-900">
                  Tap Message on WhatsApp below to connect and share an
                  Uber/Ola.
                </span>
              </p>
            </div>
          )}

          {justPosted && matches.length === 0 && (
            <div
              role="status"
              className="mb-5 rounded-xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs leading-relaxed text-[#0B1F3A]"
            >
              <strong>Your arrival is posted!</strong> We&apos;re actively
              matching you with fellow passengers landing around{" "}
              {request.arrival_time.slice(0, 5)} IST and heading toward{" "}
              {request.locality_name} or nearby areas.
            </div>
          )}

          <h1 className="text-2xl font-bold tracking-tight text-[#0B1F3A]">
            Compatible Co-Travellers ({matches.length})
          </h1>
          <p className="mt-1 text-xs text-slate-600">
            Ranked by destination direction, arrival window, and 4-seat Uber/Ola
            capacity. Tap Message on WhatsApp to connect directly.
          </p>

          {matches.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
              <Users
                className="mx-auto h-8 w-8 text-slate-400"
                aria-hidden="true"
              />
              <p className="mt-3 text-sm font-bold text-[#0B1F3A]">
                No matches yet for this window
              </p>
              <p className="mt-1 text-xs text-slate-600">
                Your arrival is live—check back closer to landing as more
                passengers post their flights.
              </p>
            </div>
          ) : (
            <ul className="mt-5 space-y-4">
              {matches.map((m) => (
                <li
                  key={m.travel_request_id}
                  className="rounded-2xl border border-emerald-200 bg-emerald-50/30 p-5 shadow-xs"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-base font-bold text-[#0B1F3A]">
                          {m.display_name}
                        </h2>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          {m.compatibility_score}% Match
                        </span>
                      </div>

                      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <MapPin
                            className="h-3.5 w-3.5 text-[#0284C7]"
                            aria-hidden="true"
                          />
                          {m.locality_name} ({m.cluster_name})
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock
                            className="h-3.5 w-3.5 text-[#0284C7]"
                            aria-hidden="true"
                          />
                          Arrives {m.arrival_time.slice(0, 5)} IST (OK to wait{" "}
                          {m.max_wait_minutes} min)
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Users
                            className="h-3.5 w-3.5 text-[#0284C7]"
                            aria-hidden="true"
                          />
                          {m.passenger_count} pax
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Luggage
                            className="h-3.5 w-3.5 text-[#0284C7]"
                            aria-hidden="true"
                          />
                          {m.luggage_count} bags
                        </span>
                      </div>
                    </div>

                    {m.whatsapp_url ? (
                      <a
                        href={m.whatsapp_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-[#16A34A] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#15803D]"
                      >
                        <MessageCircle className="h-4 w-4" aria-hidden="true" />
                        <span>Message on WhatsApp</span>
                      </a>
                    ) : (
                      <span className="text-xs text-slate-500">
                        WhatsApp sharing off
                      </span>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {m.match_reasons.map((reason) => (
                      <span
                        key={reason}
                        className="rounded-full bg-white px-3 py-1 text-xs font-medium text-[#0B1F3A] ring-1 ring-slate-200"
                      >
                        {reason}
                      </span>
                    ))}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Compact Your Arrival Summary Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl bg-[#0B1F3A] p-5 text-white shadow-xs sm:flex-row sm:items-center">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-wider text-sky-300">
            Your Arrival {isMatched ? "• Matched" : ""}
          </p>
          <p className="mt-0.5 text-lg font-bold">
            {request.airport_iata} → {request.locality_name}
          </p>
          <p className="mt-0.5 text-xs text-slate-200">
            {request.arrival_date} at {request.arrival_time.slice(0, 5)} IST •{" "}
            {request.passenger_count} pax • {request.luggage_count} bags • OK to
            wait {request.max_wait_minutes} min
          </p>
        </div>

        {!isMatched ? (
          <button
            type="button"
            disabled={updatingStatus}
            onClick={() => void handleMarkMatched()}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-emerald-500 px-4 py-2.5 text-xs font-bold text-[#0B1F3A] transition hover:bg-emerald-400 disabled:opacity-60"
          >
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>
              {updatingStatus ? "Updating..." : "I Found a Match (Hide Me)"}
            </span>
          </button>
        ) : (
          <button
            type="button"
            disabled={updatingStatus}
            onClick={() => void handleReopen()}
            className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-white/20 disabled:opacity-60"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            <span>{updatingStatus ? "Updating..." : "Re-open for Matching"}</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default function MatchesPage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Suspense fallback={<p className="text-sm text-slate-600">Loading matches...</p>}>
        <MatchesContent />
      </Suspense>
    </section>
  );
}
