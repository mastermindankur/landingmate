"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, PlaneLanding, User } from "lucide-react";
import { useAuth } from "@/components/AuthProvider";

export function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  async function handleLogout() {
    await logout();
    router.push("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-lg font-bold tracking-tight text-[#0B1F3A]"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0B1F3A] text-white">
            <PlaneLanding className="h-5 w-5" aria-hidden="true" />
          </span>
          <span>LandingMate</span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/ride/new"
            className="inline-flex min-h-11 items-center rounded-xl bg-[#F59E0B]/15 px-3 py-2 text-sm font-semibold text-[#0B1F3A] hover:bg-[#F59E0B]/25"
          >
            Post Arrival
          </Link>
          <Link
            href="/#how-it-works"
            className="hidden min-h-11 items-center px-3 text-sm font-medium text-slate-700 hover:text-[#0B1F3A] sm:inline-flex"
          >
            How it works
          </Link>

          {loading ? (
            <span className="min-h-11 px-3 py-2 text-xs text-slate-400">
              Loading...
            </span>
          ) : user ? (
            <>
              {user.role === "admin" && (
                <Link
                  href="/admin"
                  className="inline-flex min-h-11 items-center rounded-xl bg-sky-100 px-3 py-2 text-xs font-bold text-[#0284C7] hover:bg-sky-200"
                >
                  Admin
                </Link>
              )}
              <Link
                href="/profile"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-sm font-semibold text-[#0B1F3A] hover:bg-slate-100"
              >
                <User className="h-4 w-4 text-[#0284C7]" aria-hidden="true" />
                <span>{user.display_name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-[#0B1F3A]"
                aria-label="Log out"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Log out</span>
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex min-h-11 items-center rounded-xl px-3.5 py-2 text-sm font-semibold text-[#0B1F3A] hover:bg-slate-100"
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className="inline-flex min-h-11 items-center rounded-xl bg-[#0B1F3A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#16325B]"
              >
                Get started
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
