import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm font-bold text-[#0B1F3A]">
              LandingMate — Land together. Ride together.
            </p>
            <p className="mt-1 max-w-xl text-xs text-slate-600">
              LandingMate connects arriving passengers to coordinate shared
              Uber, Ola, or airport cabs. We do not operate taxis, guarantee cab
              availability, or assume liability for third-party rides.
            </p>
          </div>
          <nav
            aria-label="Footer"
            className="flex flex-wrap gap-4 text-xs font-medium text-slate-600"
          >
            <Link href="/terms" className="hover:text-[#0B1F3A]">
              Terms &amp; Conditions
            </Link>
            <Link href="/privacy" className="hover:text-[#0B1F3A]">
              Privacy Policy
            </Link>
            <Link href="/disclaimer" className="hover:text-[#0B1F3A]">
              Disclaimer
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
