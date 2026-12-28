"use client";

import {
  CheckCircle2,
  Clock,
  Send,
  TrendingUp,
  UserCheck,
} from "lucide-react";
import { REFERRAL_SOURCES, formatInr } from "@/data/seed";
import type { IntakeCase, WaitlistPatient } from "@/types/kinetix";

interface ClinicSummaryViewProps {
  cases: IntakeCase[];
  waitlist: WaitlistPatient[];
  onOfferWaitlistSlot: (patient: WaitlistPatient) => void;
}

export function ClinicSummaryView({
  cases,
  waitlist,
  onOfferWaitlistSlot,
}: ClinicSummaryViewProps) {
  const clinicCount = cases.filter(
    (c) => c.modality === "Hospital Clinic Visit"
  ).length;
  const homeCount = cases.filter(
    (c) => c.modality === "Home Visit Dispatch"
  ).length;
  const onlineCount = cases.filter(
    (c) => c.modality === "Online Tele-Rehab"
  ).length;
  const total = Math.max(1, cases.length);

  const channels = [
    {
      label: "Hospital Clinic Visit",
      count: clinicCount,
      pct: Math.round((clinicCount / total) * 100),
      barClass: "bg-teal-700",
    },
    {
      label: "Home Visit Dispatch",
      count: homeCount,
      pct: Math.round((homeCount / total) * 100),
      barClass: "bg-emerald-600",
    },
    {
      label: "Online Tele-Rehab",
      count: onlineCount,
      pct: Math.round((onlineCount / total) * 100),
      barClass: "bg-zinc-600",
    },
  ];

  return (
    <div className="space-y-4">
      {/* 4 Calm Executive Owner Metrics */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3.5">
          <p className="text-[11.5px] font-medium text-zinc-500">
            Revenue Saved (Reminders)
          </p>
          <p className="mt-2 text-[22px] font-semibold tracking-tight text-zinc-950 tabular-nums">
            ₹84,000
          </p>
          <p className="mt-1 text-[11px] text-emerald-700">
            This month from fewer no-shows
          </p>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3.5">
          <p className="text-[11.5px] font-medium text-zinc-500">
            Package Renewal Rate
          </p>
          <p className="mt-2 text-[22px] font-semibold tracking-tight text-zinc-950 tabular-nums">
            68%
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            Auto-alerts sent at 80% progress
          </p>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3.5">
          <p className="text-[11.5px] font-medium text-zinc-500">
            Avg. Attendance Rate
          </p>
          <p className="mt-2 text-[22px] font-semibold tracking-tight text-zinc-950 tabular-nums">
            96.4%
          </p>
          <p className="mt-1 text-[11px] text-emerald-700">
            Up from 78% before reminders
          </p>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3.5">
          <p className="text-[11.5px] font-medium text-zinc-500">
            Waitlist Ready to Fill
          </p>
          <p className="mt-2 text-[22px] font-semibold tracking-tight text-zinc-950 tabular-nums">
            {waitlist.filter((w) => !w.offered).length}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            1-click slot offer on cancellation
          </p>
        </div>
      </div>

      {/* Balanced 2-Column Executive Layout */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Bookings by Visit Type */}
        <section className="rounded-lg border border-zinc-200 bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[13px] font-semibold tracking-tight text-zinc-950">
                Bookings by Visit Type
              </h2>
              <p className="mt-0.5 text-[11.5px] text-zinc-500">
                Live breakdown across your active schedule
              </p>
            </div>
            <TrendingUp className="h-4 w-4 text-teal-700" strokeWidth={1.5} />
          </div>

          <div className="mt-5 space-y-4">
            {channels.map((ch) => (
              <div key={ch.label}>
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-medium text-zinc-800">{ch.label}</span>
                  <span className="font-mono text-[11.5px] font-medium text-zinc-600 tabular-nums">
                    {ch.count} ({ch.pct}%)
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${ch.barClass}`}
                    style={{ width: `${ch.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Top Referral Sources */}
        <section className="rounded-lg border border-zinc-200 bg-white p-5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-[13px] font-semibold tracking-tight text-zinc-950">
                Top Referral Sources
              </h2>
              <p className="mt-0.5 text-[11.5px] text-zinc-500">
                Monthly patient volume and package revenue by source
              </p>
            </div>
            <UserCheck className="h-4 w-4 text-teal-700" strokeWidth={1.5} />
          </div>

          <div className="mt-4 divide-y divide-zinc-100">
            {REFERRAL_SOURCES.map((src) => (
              <div
                key={src.doctor}
                className="flex items-center justify-between gap-3 py-2.5 text-[12px]"
              >
                <div>
                  <p className="font-semibold text-zinc-900">{src.doctor}</p>
                  <p className="text-[11px] text-zinc-500">{src.department}</p>
                </div>
                <div className="text-right">
                  <p className="font-mono font-semibold text-zinc-950 tabular-nums">
                    {formatInr(src.revenueInr)}
                  </p>
                  <p className="text-[10.5px] text-zinc-500 tabular-nums">
                    {src.patients} patients
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Waitlist Auto-Fill Recovery Strip */}
      <section className="rounded-lg border border-zinc-200 bg-white p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[13px] font-semibold tracking-tight text-zinc-950">
              Cancelled Slot Recovery &amp; Waitlist
            </h2>
            <p className="mt-0.5 text-[11.5px] text-zinc-500">
              When a patient reschedules, offer the opened slot to the next waiting patient on WhatsApp in one click.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {waitlist.map((patient) => (
            <div
              key={patient.id}
              className="flex flex-col items-start justify-between gap-3 rounded-md border border-zinc-200 bg-[#FAFAFA] px-3.5 py-3 sm:flex-row sm:items-center sm:px-4"
            >
              <div className="min-w-0">
                <p className="text-[12.5px] font-semibold text-zinc-950">
                  {patient.patientName}
                  <span className="ml-2 font-mono text-[10.5px] font-normal text-zinc-400">
                    {patient.phone}
                  </span>
                </p>
                <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-600">
                  <Clock className="h-3 w-3 shrink-0 text-zinc-400" strokeWidth={1.5} />
                  <span>
                    {patient.condition} &bull; {patient.preferredMode} &bull;{" "}
                    {patient.preferredWindow}
                  </span>
                </p>
              </div>

              {patient.offered ? (
                <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2.5 py-1 text-[11px] font-medium text-emerald-700 ring-1 ring-emerald-200/80">
                  <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Slot Offered
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => onOfferWaitlistSlot(patient)}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-teal-700 px-3 text-[11.5px] font-medium text-white hover:bg-teal-800 cursor-pointer"
                >
                  <Send className="h-3.5 w-3.5" strokeWidth={1.5} />
                  Offer Freed Slot
                </button>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
