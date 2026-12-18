"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Ban, CheckCircle2, ShieldAlert, Users } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import {
  fetchAdminStats,
  fetchAdminTravelRequests,
  fetchAdminUsers,
  setAdminUserSuspension,
  type AdminStats,
  type AdminTravelRequestItem,
  type AdminUserItem,
} from "@/lib/api";

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const [tab, setTab] = useState<"users" | "arrivals">("users");
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [users, setUsers] = useState<AdminUserItem[]>([]);
  const [arrivals, setArrivals] = useState<AdminTravelRequestItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    const [s, u, a] = await Promise.all([
      fetchAdminStats(),
      fetchAdminUsers(),
      fetchAdminTravelRequests(),
    ]);
    setStats(s);
    setUsers(u);
    setArrivals(a);
  }, []);

  useEffect(() => {
    if (!user || user.role !== "admin") return;
    let active = true;
    Promise.all([
      fetchAdminStats(),
      fetchAdminUsers(),
      fetchAdminTravelRequests(),
    ])
      .then(([s, u, a]) => {
        if (!active) return;
        setStats(s);
        setUsers(u);
        setArrivals(a);
      })
      .catch((err) => {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Could not load admin data."
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [user]);

  async function handleToggleSuspend(target: AdminUserItem) {
    setError(null);
    try {
      await setAdminUserSuspension(target.id, !target.is_suspended);
      await loadData();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update user status."
      );
    }
  }

  if (authLoading) {
    return (
      <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <p className="text-sm text-slate-600">Loading...</p>
      </section>
    );
  }

  if (!user || user.role !== "admin") {
    return (
      <section className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs">
          <ShieldAlert
            className="mx-auto h-8 w-8 text-[#D97706]"
            aria-hidden="true"
          />
          <h1 className="mt-3 text-xl font-bold text-[#0B1F3A]">
            Admin access required
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Sign in with an administrator account to view platform metrics and
            user activity.
          </p>
          <Link
            href="/login"
            className="mt-5 inline-flex min-h-11 items-center rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-sm font-bold text-white"
          >
            Sign in
          </Link>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B1F3A] sm:text-3xl">
            LandingMate Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Live sign-ups, posted arrivals, and user moderation.
          </p>
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {error}
        </div>
      )}

      {loading || !stats ? (
        <p className="mt-8 text-sm text-slate-600">Loading metrics...</p>
      ) : (
        <div className="mt-6 space-y-8">
          {/* KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Signed Up Today (IST)
              </p>
              <p className="mt-2 text-3xl font-extrabold text-emerald-700">
                {stats.signed_up_today_ist}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Total Registered Users
              </p>
              <p className="mt-2 text-3xl font-extrabold text-[#0B1F3A]">
                {stats.total_users}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Active Arrivals
              </p>
              <p className="mt-2 text-3xl font-extrabold text-[#0284C7]">
                {stats.active_travel_requests}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Marked as Matched
              </p>
              <p className="mt-2 text-3xl font-extrabold text-[#D97706]">
                {stats.matched_travel_requests}
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 border-b border-slate-200 pb-3">
            <button
              type="button"
              onClick={() => setTab("users")}
              className={`min-h-10 rounded-xl px-4 py-2 text-sm font-bold ${
                tab === "users"
                  ? "bg-[#0B1F3A] text-white"
                  : "bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              Users ({users.length})
            </button>
            <button
              type="button"
              onClick={() => setTab("arrivals")}
              className={`min-h-10 rounded-xl px-4 py-2 text-sm font-bold ${
                tab === "arrivals"
                  ? "bg-[#0B1F3A] text-white"
                  : "bg-white text-slate-700 hover:bg-slate-100"
              }`}
            >
              Posted Arrivals ({arrivals.length})
            </button>
          </div>

          {tab === "users" ? (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Registered LandingMate users</caption>
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                  <tr>
                    <th scope="col" className="px-4 py-3">User</th>
                    <th scope="col" className="px-4 py-3">Email</th>
                    <th scope="col" className="px-4 py-3">Role</th>
                    <th scope="col" className="px-4 py-3">Status</th>
                    <th scope="col" className="px-4 py-3">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="px-4 py-3 font-semibold text-[#0B1F3A]">
                        {u.display_name}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{u.email}</td>
                      <td className="px-4 py-3 text-xs font-semibold">
                        {u.role}
                      </td>
                      <td className="px-4 py-3">
                        {u.is_suspended ? (
                          <span className="rounded-full bg-red-100 px-2.5 py-0.5 text-xs font-semibold text-red-800">
                            Suspended
                          </span>
                        ) : (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                            Active
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {u.id !== user.id && (
                          <button
                            type="button"
                            onClick={() => void handleToggleSuspend(u)}
                            className={`inline-flex min-h-9 items-center gap-1 rounded-lg px-3 py-1 text-xs font-semibold ${
                              u.is_suspended
                                ? "border border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                : "border border-red-200 text-red-700 hover:bg-red-50"
                            }`}
                          >
                            {u.is_suspended ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Unsuspend</span>
                              </>
                            ) : (
                              <>
                                <Ban className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Suspend</span>
                              </>
                            )}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
              <table className="w-full text-left text-sm">
                <caption className="sr-only">Recent posted arrivals</caption>
                <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-600">
                  <tr>
                    <th scope="col" className="px-4 py-3">Passenger</th>
                    <th scope="col" className="px-4 py-3">Route</th>
                    <th scope="col" className="px-4 py-3">Arrival (IST)</th>
                    <th scope="col" className="px-4 py-3">Pax / Bags</th>
                    <th scope="col" className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {arrivals.map((a) => (
                    <tr key={a.id}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1.5 font-semibold text-[#0B1F3A]">
                          <Users className="h-3.5 w-3.5 text-[#0284C7]" aria-hidden="true" />
                          <span>{a.user_display_name}</span>
                        </div>
                        <p className="text-xs text-slate-500">{a.user_email}</p>
                      </td>
                      <td className="px-4 py-3 font-medium text-[#0B1F3A]">
                        {a.airport_iata} → {a.locality_name}
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {a.arrival_date} {a.arrival_time.slice(0, 5)} IST
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {a.passenger_count} pax • {a.luggage_count} bags
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                          {a.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
