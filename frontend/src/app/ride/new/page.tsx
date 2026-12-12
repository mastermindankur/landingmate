"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Calendar,
  Clock,
  MapPin,
  PlaneLanding,
  Search,
  Sparkles,
  Trash2,
  Users,
} from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import {
  cancelTravelRequest,
  createTravelRequest,
  fetchAirlines,
  fetchAirportClusters,
  fetchAirports,
  fetchLocalities,
  fetchMyTravelRequests,
  lookupFlightArrival,
  type Airline,
  type Airport,
  type DestinationZone,
  type Locality,
  type TravelRequestItem,
} from "@/lib/api";

function todayIso(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function NewTravelRequestPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [airports, setAirports] = useState<Airport[]>([]);
  const [airlines, setAirlines] = useState<Airline[]>([]);
  const [zones, setZones] = useState<DestinationZone[]>([]);
  const [selectedZoneId, setSelectedZoneId] = useState<string>("");
  const [localities, setLocalities] = useState<Locality[]>([]);
  const [myRequests, setMyRequests] = useState<TravelRequestItem[]>([]);

  const [airportId, setAirportId] = useState("");
  const [arrivalDate, setArrivalDate] = useState("");
  const [airlineCode, setAirlineCode] = useState("6E");
  const [flightNumber, setFlightNumber] = useState("");
  const [arrivalTime, setArrivalTime] = useState("");
  const [flightHint, setFlightHint] = useState<string | null>(null);
  const [flightFound, setFlightFound] = useState(false);

  const [localitySearch, setLocalitySearch] = useState("");
  const [localityId, setLocalityId] = useState("");

  const [passengerCount, setPassengerCount] = useState(1);
  const [luggageCount, setLuggageCount] = useState(1);
  const [maxWaitMinutes, setMaxWaitMinutes] = useState(45);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([fetchAirports(), fetchAirlines()]).then(
      async ([airportList, airlineList]) => {
        if (!active) return;
        setArrivalDate(todayIso());
        setAirports(airportList);
        setAirlines(airlineList);
        if (airportList.length > 0) {
          setAirportId(airportList[0].id);
          const [zoneList, locs] = await Promise.all([
            fetchAirportClusters(airportList[0].id),
            fetchLocalities(airportList[0].id),
          ]);
          if (active) {
            setZones(zoneList);
            if (zoneList.length > 0) setSelectedZoneId(zoneList[0].id);
            setLocalities(locs);
          }
        }
      }
    );
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!user) return;
    let active = true;
    fetchMyTravelRequests()
      .then((items) => {
        if (active) setMyRequests(items);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [user]);

  const filteredLocalities = useMemo(() => {
    const q = localitySearch.trim().toLowerCase();
    if (q) {
      return localities.filter((l) => l.name.toLowerCase().includes(q));
    }
    if (selectedZoneId) {
      return localities.filter((l) => l.cluster_id === selectedZoneId);
    }
    return localities;
  }, [localities, localitySearch, selectedZoneId]);

  const activeMatchedRequests = useMemo(
    () => myRequests.filter((r) => r.status === "active" && r.match_count > 0),
    [myRequests]
  );

  async function handleAirportChange(newAirportId: string) {
    setAirportId(newAirportId);
    setLocalityId("");
    setLocalitySearch("");
    setSelectedZoneId("");
    setFlightHint(null);
    setFlightFound(false);
    const [zoneList, locs] = await Promise.all([
      fetchAirportClusters(newAirportId),
      fetchLocalities(newAirportId),
    ]);
    setZones(zoneList);
    if (zoneList.length > 0) setSelectedZoneId(zoneList[0].id);
    setLocalities(locs);
  }

  async function handleFlightBlur() {
    if (!airportId || !flightNumber.trim()) {
      setFlightHint(null);
      setFlightFound(false);
      return;
    }
    try {
      const res = await lookupFlightArrival({
        airport_id: airportId,
        airline_code: airlineCode,
        flight_number: flightNumber,
        arrival_date: arrivalDate,
      });
      setFlightFound(res.found);
      setFlightHint(res.message);
      if (res.found && res.scheduled_arrival_time) {
        setArrivalTime(res.scheduled_arrival_time.slice(0, 5));
      }
    } catch {
      setFlightHint(null);
      setFlightFound(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccessMsg(null);

    if (!localityId) {
      setError("Please select your destination location.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await createTravelRequest({
        airport_id: airportId,
        locality_id: localityId,
        arrival_date: arrivalDate,
        airline_code: airlineCode,
        flight_number: flightNumber.trim() || undefined,
        arrival_time: arrivalTime ? `${arrivalTime}:00` : undefined,
        passenger_count: passengerCount,
        luggage_count: luggageCount,
        max_wait_minutes: maxWaitMinutes,
      });
      setMyRequests((prev) => [created, ...prev]);
      router.push(`/matches?travel_request_id=${created.id}&posted=1`);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not save your arrival."
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCancel(id: string) {
    await cancelTravelRequest(id);
    setMyRequests((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: "cancelled" } : item
      )
    );
  }

  if (authLoading) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <p className="text-sm text-slate-600">Loading...</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs sm:p-8">
          <h1 className="text-2xl font-bold text-[#0B1F3A]">
            Quick sign-up to connect
          </h1>
          <p className="mt-2 text-sm text-slate-600">
            Create a free account with your WhatsApp number so matched
            co-travellers can connect with you at arrival.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <Link
              href="/register"
              className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-sm font-bold text-white"
            >
              Sign up (takes 20 sec)
            </Link>
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-[#0B1F3A]"
            >
              Sign in
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      {/* Match Alert Banner when dashboard detects compatible co-travellers */}
      {activeMatchedRequests.length > 0 && (
        <div
          role="status"
          className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-4 shadow-xs"
        >
          <div className="flex items-start gap-2.5">
            <Sparkles
              className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600"
              aria-hidden="true"
            />
            <div>
              <p className="text-sm font-bold text-emerald-950">
                Match Found! You have{" "}
                {activeMatchedRequests.reduce(
                  (sum, r) => sum + r.match_count,
                  0
                )}{" "}
                compatible co-traveller(s) waiting
              </p>
              <p className="text-xs text-emerald-900">
                Connect on WhatsApp now to share an Uber, Ola, or airport cab.
              </p>
            </div>
          </div>
          <Link
            href={`/matches?travel_request_id=${activeMatchedRequests[0].id}`}
            className="inline-flex min-h-10 items-center rounded-xl bg-[#16A34A] px-4 py-2 text-xs font-bold text-white shadow-xs hover:bg-[#15803D]"
          >
            See My Matches →
          </Link>
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <h1 className="text-2xl font-bold tracking-tight text-[#0B1F3A]">
          Where is your final destination?
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Add your arrival date, city, flight, and area so we can match you with
          fellow passengers heading your way.
        </p>

        {successMsg && (
          <div
            role="status"
            className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900"
          >
            {successMsg}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          {/* 1. Date & Destination City */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="ride-date"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#0B1F3A]"
              >
                <Calendar className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                <span>1. Date of arrival</span>
              </label>
              <input
                id="ride-date"
                type="date"
                required
                value={arrivalDate}
                onChange={(e) => setArrivalDate(e.target.value)}
                className="mt-1.5 block min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>

            <div>
              <label
                htmlFor="ride-city"
                className="flex items-center gap-1.5 text-sm font-semibold text-[#0B1F3A]"
              >
                <PlaneLanding className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                <span>2. Destination city (Airport)</span>
              </label>
              <select
                id="ride-city"
                value={airportId}
                onChange={(e) => void handleAirportChange(e.target.value)}
                className="mt-1.5 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
              >
                {airports.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.city} ({a.iata_code})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 2. Flight */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-1.5 text-sm font-semibold text-[#0B1F3A]">
              <Clock className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              <span>3. Flight details</span>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              <div>
                <label
                  htmlFor="ride-airline"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Airline
                </label>
                <select
                  id="ride-airline"
                  value={airlineCode}
                  onChange={(e) => setAirlineCode(e.target.value)}
                  className="mt-1 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                >
                  {airlines.map((a) => (
                    <option key={a.id} value={a.iata_code}>
                      {a.iata_code} — {a.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="ride-flight"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Flight number
                </label>
                <input
                  id="ride-flight"
                  type="text"
                  required
                  value={flightNumber}
                  onChange={(e) => setFlightNumber(e.target.value)}
                  onBlur={() => void handleFlightBlur()}
                  placeholder="e.g. 532"
                  className="mt-1 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
                />
              </div>

              <div>
                <label
                  htmlFor="ride-time"
                  className="block text-xs font-semibold text-slate-700"
                >
                  Arrival time (24h IST) {flightFound ? "• auto-filled" : ""}
                </label>
                <input
                  id="ride-time"
                  type="text"
                  inputMode="numeric"
                  pattern="^([01]\d|2[0-3]):[0-5]\d$"
                  maxLength={5}
                  required={!flightFound}
                  value={arrivalTime}
                  onChange={(e) => setArrivalTime(e.target.value)}
                  placeholder="14:30"
                  title="Enter 24-hour time in HH:MM format (e.g. 09:15, 14:30, 21:45)"
                  className="mt-1 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400"
                />
              </div>
            </div>

            {flightHint && (
              <p
                className={`mt-2 text-xs font-medium ${
                  flightFound ? "text-emerald-700" : "text-amber-700"
                }`}
              >
                {flightHint}
              </p>
            )}
          </div>

          {/* 3. Destination Zone -> Area */}
          <div className="space-y-3">
            <label
              htmlFor="ride-locality-search"
              className="flex items-center gap-1.5 text-sm font-semibold text-[#0B1F3A]"
            >
              <MapPin className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
              <span>4. Destination zone &amp; area</span>
            </label>

            {/* Zone / Region Selector */}
            <div>
              <p className="text-xs font-semibold text-slate-600">
                First, select your zone / direction:
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {zones.map((z) => (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => {
                      setSelectedZoneId(z.id);
                      setLocalityId("");
                      setLocalitySearch("");
                    }}
                    className={`min-h-10 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${
                      selectedZoneId === z.id && !localitySearch.trim()
                        ? "border-[#0284C7] bg-[#0284C7] text-white shadow-xs"
                        : "border-slate-200 bg-slate-50 text-[#0B1F3A] hover:bg-slate-100"
                    }`}
                  >
                    {z.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Area Search + Filtered Area Chips */}
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-3.5 left-3.5 h-4 w-4 text-slate-400"
                aria-hidden="true"
              />
              <input
                id="ride-locality-search"
                type="search"
                value={localitySearch}
                onChange={(e) => setLocalitySearch(e.target.value)}
                placeholder="Or search any area in this city..."
                className="min-h-11 w-full rounded-xl border border-slate-300 bg-white py-2.5 pr-4 pl-10 text-sm text-slate-900 placeholder:text-slate-400"
              />
            </div>

            <div>
              <p className="text-xs font-semibold text-slate-600">
                {localitySearch.trim()
                  ? "Matching areas across city:"
                  : "Now, select your exact area:"}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {filteredLocalities.map((loc) => (
                  <button
                    key={loc.id}
                    type="button"
                    onClick={() => {
                      setLocalityId(loc.id);
                      setSelectedZoneId(loc.cluster_id);
                    }}
                    className={`inline-flex min-h-10 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                      localityId === loc.id
                        ? "border-[#0B1F3A] bg-[#0B1F3A] text-white"
                        : loc.is_popular
                        ? "border-sky-200 bg-sky-50 text-[#0B1F3A] hover:bg-sky-100"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    <span>{loc.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Optional pre-filled seats/bags/wait */}
          <div className="grid grid-cols-3 gap-3 border-t border-slate-200 pt-4">
            <div>
              <label
                htmlFor="ride-pax"
                className="block text-xs font-semibold text-slate-600"
              >
                Passengers
              </label>
              <select
                id="ride-pax"
                value={passengerCount}
                onChange={(e) => setPassengerCount(Number(e.target.value))}
                className="mt-1 block min-h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
              >
                {[1, 2, 3, 4].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ride-bags"
                className="block text-xs font-semibold text-slate-600"
              >
                Bags
              </label>
              <select
                id="ride-bags"
                value={luggageCount}
                onChange={(e) => setLuggageCount(Number(e.target.value))}
                className="mt-1 block min-h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
              >
                {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="ride-wait"
                className="block text-xs font-semibold text-slate-600"
              >
                Wait up to
              </label>
              <select
                id="ride-wait"
                value={maxWaitMinutes}
                onChange={(e) => setMaxWaitMinutes(Number(e.target.value))}
                className="mt-1 block min-h-10 w-full rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-sm"
              >
                <option value={15}>15 min</option>
                <option value={30}>30 min</option>
                <option value={45}>45 min</option>
                <option value={60}>60 min</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <button
              type="submit"
              disabled={submitting}
              className="min-h-12 w-full rounded-xl bg-[#F59E0B] px-6 py-3 text-base font-bold text-[#0B1F3A] shadow-xs transition hover:bg-[#D97706] hover:text-white disabled:opacity-60"
            >
              {submitting ? "Posting arrival & finding matches..." : "Post Arrival & Find Co-Travellers"}
            </button>
            <p className="text-center text-xs text-slate-500">
              Next: We&apos;ll match you with fellow passengers heading your way
              around your arrival time so you can share an Uber, Ola, or cab.
            </p>
          </div>
        </form>
      </div>

      {/* User's Posted Arrivals */}
      {myRequests.length > 0 && (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center gap-2">
            <Users className="h-5 w-5 text-[#0284C7]" aria-hidden="true" />
            <h2 className="text-lg font-bold text-[#0B1F3A]">
              Your Posted Arrivals
            </h2>
          </div>

          <ul className="mt-4 space-y-3">
            {myRequests.map((req) => {
              const hasMatches = req.status === "active" && req.match_count > 0;
              return (
                <li
                  key={req.id}
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-xl border p-4 ${
                    hasMatches
                      ? "border-emerald-400 bg-emerald-50/70 ring-1 ring-emerald-300"
                      : "border-slate-200 bg-slate-50"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-[#0B1F3A]">
                        {req.airport_iata} → {req.locality_name}
                      </p>
                      {hasMatches && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                          <Sparkles className="h-3 w-3" aria-hidden="true" />
                          {req.match_count}{" "}
                          {req.match_count === 1 ? "Match" : "Matches"} Found
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {req.arrival_date} at {req.arrival_time.slice(0, 5)} IST
                      {req.airline_code && req.flight_number
                        ? ` • ${req.airline_code} ${req.flight_number}`
                        : ""}{" "}
                      • {req.passenger_count} pax • {req.luggage_count} bags • OK
                      to wait {req.max_wait_minutes} min
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        req.status === "active"
                          ? "bg-emerald-100 text-emerald-800"
                          : req.status === "matched"
                          ? "bg-sky-100 text-[#0284C7]"
                          : "bg-slate-200 text-slate-600"
                      }`}
                    >
                      {req.status}
                    </span>
                    {(req.status === "active" || req.status === "matched") && (
                      <Link
                        href={`/matches?travel_request_id=${req.id}`}
                        className={`inline-flex min-h-9 items-center rounded-lg px-3 py-1 text-xs font-bold text-white ${
                          hasMatches
                            ? "bg-[#16A34A] hover:bg-[#15803D]"
                            : "bg-[#0B1F3A] hover:bg-[#16325B]"
                        }`}
                      >
                        {req.status === "matched"
                          ? "View Status →"
                          : hasMatches
                          ? "See My Matches →"
                          : "Find Matches →"}
                      </Link>
                    )}
                    {req.status === "active" && (
                      <button
                        type="button"
                        onClick={() => void handleCancel(req.id)}
                        className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Cancel</span>
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}
