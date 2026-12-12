"use client";

import { useEffect, useState } from "react";
import { fetchHealthStatus, type HealthStatus } from "@/lib/api";

export function ApiStatusBadge() {
  const [health, setHealth] = useState<HealthStatus | null>(null);

  useEffect(() => {
    let active = true;
    fetchHealthStatus().then((data) => {
      if (active) setHealth(data);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`h-2 w-2 rounded-full ${
          health?.status === "ok" ? "bg-emerald-400" : "bg-amber-400"
        }`}
        aria-hidden="true"
      />
      {health?.status === "ok"
        ? `API Online (${health.database})`
        : "Local API Standby"}
    </span>
  );
}
