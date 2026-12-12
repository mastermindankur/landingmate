"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { MessageCircle, ShieldCheck, Trash2 } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";
import { deleteAccount, updateProfile, type UserProfile } from "@/lib/api";

function ProfileForm({
  user,
  onUpdated,
  onDeleted,
}: {
  user: UserProfile;
  onUpdated: (updated: UserProfile) => void;
  onDeleted: () => void;
}) {
  const [displayName, setDisplayName] = useState(user.display_name);
  const [firstName, setFirstName] = useState(user.first_name);
  const [lastName, setLastName] = useState(user.last_name ?? "");
  const [whatsappNumber, setWhatsappNumber] = useState(
    user.whatsapp_number ?? ""
  );
  const [shareWhatsapp, setShareWhatsapp] = useState(
    user.share_whatsapp_with_group
  );
  const [defaultLuggage, setDefaultLuggage] = useState(
    user.default_luggage_count
  );

  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setStatusMessage(null);
    setSaving(true);
    try {
      const updated = await updateProfile({
        display_name: displayName,
        first_name: firstName,
        last_name: lastName || null,
        whatsapp_number: whatsappNumber.trim() || null,
        share_whatsapp_with_group: shareWhatsapp,
        default_luggage_count: defaultLuggage,
      });
      onUpdated(updated);
      setStatusMessage("Profile saved successfully.");
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not update profile."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteAccount() {
    setError(null);
    try {
      await deleteAccount();
      onDeleted();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Could not delete account."
      );
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[#0B1F3A]">
            Your Profile &amp; Preferences
          </h1>
          <p className="mt-1 text-sm text-slate-600">{user.email}</p>
        </div>
        <span className="rounded-full bg-sky-100 px-3 py-1 text-xs font-semibold text-[#0284C7]">
          {user.role === "admin" ? "Admin" : "Traveller"}
        </span>
      </div>

      {statusMessage && (
        <div
          role="status"
          className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
        >
          {statusMessage}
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

      <form onSubmit={handleSave} className="mt-6 space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="prof-first"
              className="block text-sm font-semibold text-[#0B1F3A]"
            >
              First name
            </label>
            <input
              id="prof-first"
              type="text"
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="mt-1.5 block min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>

          <div>
            <label
              htmlFor="prof-last"
              className="block text-sm font-semibold text-[#0B1F3A]"
            >
              Last name
            </label>
            <input
              id="prof-last"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="mt-1.5 block min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="prof-display"
              className="block text-sm font-semibold text-[#0B1F3A]"
            >
              Public display name
            </label>
            <input
              id="prof-display"
              type="text"
              required
              aria-describedby="prof-display-hint"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="mt-1.5 block min-h-11 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900"
            />
            <p id="prof-display-hint" className="mt-1 text-xs text-slate-500">
              Shown to matched travellers instead of your full name.
            </p>
          </div>

          <div>
            <label
              htmlFor="prof-luggage"
              className="block text-sm font-semibold text-[#0B1F3A]"
            >
              Default luggage bags
            </label>
            <select
              id="prof-luggage"
              value={defaultLuggage}
              onChange={(e) => setDefaultLuggage(Number(e.target.value))}
              className="mt-1.5 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
            >
              {[0, 1, 2, 3, 4, 5, 6].map((n) => (
                <option key={n} value={n}>
                  {n} {n === 1 ? "bag" : "bags"}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[#0B1F3A]">
            <MessageCircle
              className="h-4 w-4 text-[#0284C7]"
              aria-hidden="true"
            />
            <span>WhatsApp Ride Coordination (Optional)</span>
          </div>

          <div className="mt-3">
            <label
              htmlFor="prof-whatsapp"
              className="block text-sm font-semibold text-[#0B1F3A]"
            >
              WhatsApp / Mobile number (with country code)
            </label>
            <input
              id="prof-whatsapp"
              type="tel"
              autoComplete="tel"
              aria-describedby="prof-whatsapp-hint"
              value={whatsappNumber}
              onChange={(e) => setWhatsappNumber(e.target.value)}
              placeholder="+919876543210"
              className="mt-1.5 block min-h-11 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400"
            />
            <p id="prof-whatsapp-hint" className="mt-1 text-xs text-slate-500">
              Never shown in public search results.
            </p>
          </div>

          <label className="mt-3 flex cursor-pointer items-start gap-2.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={shareWhatsapp}
              onChange={(e) => setShareWhatsapp(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#0284C7]"
            />
            <span>
              Share a one-tap WhatsApp connect link{" "}
              <strong>only with accepted members</strong> of my ride group.
            </span>
          </label>
        </div>

        <div className="flex items-center justify-between gap-4 pt-2">
          <div className="inline-flex items-center gap-1.5 text-xs text-slate-500">
            <ShieldCheck
              className="h-4 w-4 text-emerald-600"
              aria-hidden="true"
            />
            <span>Protected by HttpOnly session cookies</span>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="min-h-11 rounded-xl bg-[#0B1F3A] px-6 py-2.5 text-sm font-bold text-white transition hover:bg-[#16325B] disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save changes"}
          </button>
        </div>
      </form>

      <div className="mt-10 border-t border-slate-200 pt-6">
        <h2 className="text-sm font-bold text-red-700">Delete Account</h2>
        <p className="mt-1 text-xs text-slate-600">
          Permanently anonymizes your personal details and signs you out.
        </p>

        {!confirmDelete ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="mt-3 inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-red-200 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-50"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Delete my account</span>
          </button>
        ) : (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDeleteAccount}
              className="min-h-11 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-700"
            >
              Confirm permanent deletion
            </button>
            <button
              type="button"
              onClick={() => setConfirmDelete(false)}
              className="min-h-11 rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const { user, loading, setUser } = useAuth();

  if (loading) {
    return (
      <section className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <p className="text-sm text-slate-600">Loading your profile...</p>
      </section>
    );
  }

  if (!user) {
    return (
      <section className="mx-auto max-w-md px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-xs">
          <h1 className="text-xl font-bold text-[#0B1F3A]">Sign in required</h1>
          <p className="mt-2 text-sm text-slate-600">
            Please sign in to view and manage your LandingMate profile.
          </p>
          <div className="mt-6 flex justify-center gap-3">
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-sm font-semibold text-white"
            >
              Sign in
            </Link>
            <Link
              href="/register"
              className="inline-flex min-h-11 items-center rounded-xl border border-slate-300 px-5 py-2.5 text-sm font-semibold text-[#0B1F3A]"
            >
              Create account
            </Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <ProfileForm
        key={user.id}
        user={user}
        onUpdated={setUser}
        onDeleted={() => {
          setUser(null);
          router.push("/");
        }}
      />
    </section>
  );
}
