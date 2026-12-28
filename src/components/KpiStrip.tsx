"use client";

import {
  Activity,
  IndianRupee,
  ShieldAlert,
  TrendingUp,
} from "lucide-react";
import { formatInr } from "@/data/seed";

interface KpiStripProps {
  bookingsToday: number;
  postOpCases: number;
  dailyRevenue: number;
}

function MiniSparkline({
  points,
  stroke,
}: {
  points: string;
  stroke: string;
}) {
  return (
    <svg
      width="56"
      height="22"
      viewBox="0 0 56 22"
      fill="none"
      className="shrink-0"
      aria-hidden="true"
    >
      <polyline
        points={points}
        fill="none"
        stroke={stroke}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function KpiStrip({
  bookingsToday,
  postOpCases,
  dailyRevenue,
}: KpiStripProps) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
      {/* 1. Active Bookings Today */}
      <div className="flex flex-col justify-between rounded-lg border border-zinc-200 bg-white px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11.5px] font-medium text-zinc-500">
            Active Bookings Today
          </span>
          <Activity
            className="h-3.5 w-3.5 text-zinc-400"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </div>
        <div className="mt-2.5 flex items-end justify-between gap-2">
          <div>
            <p className="text-[22px] font-semibold leading-none tracking-tight text-zinc-950 tabular-nums">
              {bookingsToday}
            </p>
            <p className="mt-1.5 text-[11px] font-medium text-emerald-700 tabular-nums">
              +14% vs avg
            </p>
          </div>
          <MiniSparkline
            points="2,17 12,15 22,12 32,14 42,8 54,4"
            stroke="#0F766E"
          />
        </div>
      </div>

      {/* 2. Post-Surgical Priority Cases */}
      <div className="flex flex-col justify-between rounded-lg border border-zinc-200 bg-white px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11.5px] font-medium text-zinc-500">
            Post-Surgical Priority Cases
          </span>
          <ShieldAlert
            className="h-3.5 w-3.5 text-rose-600"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </div>
        <div className="mt-2.5 flex items-end justify-between gap-2">
          <div>
            <p className="text-[22px] font-semibold leading-none tracking-tight text-zinc-950 tabular-nums">
              {postOpCases}
            </p>
            <p className="mt-1.5 inline-flex items-center gap-1 rounded bg-rose-50 px-1.5 py-0.5 text-[10.5px] font-medium text-rose-700 tabular-nums ring-1 ring-rose-200/70">
              SLA &lt; 2 min
            </p>
          </div>
          <MiniSparkline
            points="2,14 14,14 24,10 34,12 44,6 54,7"
            stroke="#BE123C"
          />
        </div>
      </div>

      {/* 3. Projected Daily Revenue */}
      <div className="flex flex-col justify-between rounded-lg border border-zinc-200 bg-white px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11.5px] font-medium text-zinc-500">
            Projected Daily Revenue
          </span>
          <IndianRupee
            className="h-3.5 w-3.5 text-zinc-400"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </div>
        <div className="mt-2.5 flex items-end justify-between gap-2">
          <div>
            <p className="text-[22px] font-semibold leading-none tracking-tight text-zinc-950 tabular-nums">
              {formatInr(dailyRevenue)}
            </p>
            <p className="mt-1.5 text-[11px] font-medium text-teal-700 tabular-nums">
              +₹3,500 per intake sync
            </p>
          </div>
          <MiniSparkline
            points="2,18 12,16 24,13 34,10 44,8 54,3"
            stroke="#0F766E"
          />
        </div>
      </div>

      {/* 4. No-Show Mitigation */}
      <div className="flex flex-col justify-between rounded-lg border border-zinc-200 bg-white px-4 py-3.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11.5px] font-medium text-zinc-500">
            No-Show Mitigation
          </span>
          <TrendingUp
            className="h-3.5 w-3.5 text-emerald-700"
            strokeWidth={1.5}
            aria-hidden="true"
          />
        </div>
        <div className="mt-2.5 flex items-end justify-between gap-2">
          <div>
            <p className="text-[22px] font-semibold leading-none tracking-tight text-zinc-950 tabular-nums">
              96.4%
            </p>
            <p className="mt-1.5 text-[11px] text-zinc-500">
              Attendance &bull; Automated Reminders Active
            </p>
          </div>
          <MiniSparkline
            points="2,15 14,12 24,11 36,7 46,6 54,4"
            stroke="#047857"
          />
        </div>
      </div>
    </div>
  );
}
