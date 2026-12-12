"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Check,
  LogOut,
  MapPin,
  MessageCircle,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import {
  fetchGroupJoinRequests,
  fetchRideGroup,
  leaveRideGroup,
  respondToJoinRequest,
  type JoinRequestItem,
  type RideGroupDetail,
} from "@/lib/api";

function RideGroupContent() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [group, setGroup] = useState<RideGroupDetail | null>(null);
  const [joinRequests, setJoinRequests] = useState<JoinRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadGroup = useCallback(async () => {
    if (!id || !user) return;
    const detail = await fetchRideGroup(id);
    setGroup(detail);
    if (detail.is_host) {
      const reqs = await fetchGroupJoinRequests(id);
      setJoinRequests(reqs);
    }
  }, [id, user]);

  useEffect(() => {
    if (!user || !id) return;
    let active = true;
    fetchRideGroup(id)
      .then(async (detail) => {
        if (!active) return;
        setGroup(detail);
        if (detail.is_host) {
          const reqs = await fetchGroupJoinRequests(id);
          if (active) setJoinRequests(reqs);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err instanceof Error ? err.message : "Could not load group.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, user]);

  async function handleRespond(requestId: string, action: "accept" | "reject") {
    setError(null);
    try {
      await respondToJoinRequest(requestId, action);
      await loadGroup();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update join request."
      );
    }
  }

  async function handleLeave() {
    if (!id) return;
    await leaveRideGroup(id);
    router.push("/ride/new");
  }

  if (authLoading) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <p className="text-sm text-slate-600">Loading cab group...</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs">
          <h1 className="text-xl font-bold text-[#0B1F3A]">Sign in required</h1>
          <Link
            href="/login"
            className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-sm font-bold text-white"
          >
            Sign in
          </Link>
        </div>
      </section>
    );
  }

  if (loading) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <p className="text-sm text-slate-600">Loading cab group...</p>
      </section>
    );
  }

  if (!group) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800"
        >
          {error ?? "Ride group not found."}
        </div>
      </section>
    );
  }

  const pendingRequests = joinRequests.filter((r) => r.status === "pending");

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="space-y-6">
        <Link
          href="/ride/new"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0284C7] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to arrivals</span>
        </Link>

        {error && (
          <div
            role="alert"
            className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        {/* Group Header */}
        <div className="rounded-2xl bg-[#0B1F3A] p-6 text-white shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase text-sky-200">
              {group.status}
            </span>
            <span className="text-xs text-slate-300">
              {group.current_passengers}/{group.max_passengers} seats •{" "}
              {group.current_luggage}/{group.max_luggage} bags
            </span>
          </div>
          <h1 className="mt-3 text-2xl font-bold">
            {group.airport_iata} → {group.primary_locality_name}
          </h1>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-slate-200">
            <MapPin className="h-4 w-4 text-sky-300" aria-hidden="true" />
            <span>
              {group.cluster_name} • Pickup: {group.pickup_point}
            </span>
          </p>
        </div>

        {/* Non-member status */}
        {!group.is_member && (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-amber-950">
            {group.my_join_request_status === "pending"
              ? "Your join request is pending host approval. Once accepted, you'll see group members and their WhatsApp connect buttons here."
              : "Join this group from the Matches page to see members and connect on WhatsApp."}
          </div>
        )}

        {/* Accepted Members + One-Tap WhatsApp Connect */}
        {group.is_member && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-[#0284C7]" aria-hidden="true" />
                <h2 className="text-lg font-bold text-[#0B1F3A]">
                  Group Members ({group.members.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => void handleLeave()}
                className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{group.is_host ? "Cancel Group" : "Leave Group"}</span>
              </button>
            </div>

            <ul className="mt-4 space-y-3">
              {group.members.map((m) => (
                <li
                  key={m.user_id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
                >
                  <div>
                    <p className="text-sm font-bold text-[#0B1F3A]">
                      {m.display_name}{" "}
                      <span className="ml-1 rounded-full bg-sky-100 px-2 py-0.5 text-[11px] font-semibold text-[#0284C7]">
                        {m.role}
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {m.passenger_count} pax • {m.luggage_count} bags
                    </p>
                  </div>

                  {m.whatsapp_url ? (
                    <a
                      href={m.whatsapp_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[#16A34A] px-4 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#15803D]"
                    >
                      <MessageCircle className="h-4 w-4" aria-hidden="true" />
                      <span>Connect on WhatsApp</span>
                    </a>
                  ) : m.user_id === user.id ? (
                    <span className="text-xs font-medium text-slate-500">
                      You
                    </span>
                  ) : (
                    <span className="text-xs text-slate-500">
                      WhatsApp sharing off
                    </span>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Host Join Request Management */}
        {group.is_host && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              Incoming Join Requests ({pendingRequests.length})
            </h2>
            {pendingRequests.length === 0 ? (
              <p className="mt-2 text-xs text-slate-600">
                No pending requests right now.
              </p>
            ) : (
              <ul className="mt-4 space-y-3">
                {pendingRequests.map((jr) => (
                  <li
                    key={jr.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#0B1F3A]">
                        {jr.requester_display_name}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-600">
                        {jr.passenger_count} pax • {jr.luggage_count} bags
                        {jr.message ? ` • "${jr.message}"` : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleRespond(jr.id, "accept")}
                        className="inline-flex min-h-10 items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
                      >
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Accept</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => void handleRespond(jr.id, "reject")}
                        className="inline-flex min-h-10 items-center gap-1 rounded-xl border border-red-200 px-3.5 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        <X className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Reject</span>
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

export default function RideGroupPage() {
  return (
    <Suspense
      fallback={
        <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
          <p className="text-sm text-slate-600">Loading cab group...</p>
        </section>
      }
    >
      <RideGroupContent />
    </Suspense>
  );
}
