"use client";

import { CalendarClock, Clock, MapPin, Navigation } from "lucide-react";
import type { Clinician, ClinicianId } from "@/types/kinetix";

interface TherapistDispatchViewProps {
  clinicians: Clinician[];
  lastUpdatedClinicianId: ClinicianId | null;
  onNotifyOnTheWay: (clinician: Clinician) => void;
}

export function TherapistDispatchView({
  clinicians,
  lastUpdatedClinicianId,
  onNotifyOnTheWay,
}: TherapistDispatchViewProps) {
  const totalBooked = clinicians.reduce((acc, c) => acc + c.bookedSlots, 0);
  const totalCapacity = clinicians.reduce((acc, c) => acc + c.dailyCapacity, 0);
  const avgUtil =
    totalCapacity > 0 ? Math.round((totalBooked / totalCapacity) * 100) : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-3">
        <div>
          <h2 className="text-[13px] font-semibold tracking-tight text-zinc-950">
            Real-Time Clinician Schedule &amp; Zone Coverage
          </h2>
          <p className="mt-0.5 text-[11.5px] text-zinc-500">
            Slot utilization updates immediately after bookings or reassignments. Home-care visits include a 30-min travel buffer.
          </p>
        </div>

        <div className="text-right">
          <p className="text-[10.5px] font-medium uppercase tracking-wider text-zinc-400">
            Fleet Utilization
          </p>
          <p className="font-mono text-[15px] font-semibold text-zinc-950 tabular-nums">
            {avgUtil}% &bull; {totalBooked}/{totalCapacity} slots
          </p>
        </div>
      </div>

      {/* 2x2 Specialist Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {clinicians.map((clinician) => {
          const utilizationPct = Math.min(
            100,
            Math.round((clinician.bookedSlots / clinician.dailyCapacity) * 100)
          );
          const isJustUpdated = lastUpdatedClinicianId === clinician.id;
          const coversHomeVisits = clinician.modalities.includes(
            "Home Visit Dispatch"
          );

          return (
            <div
              key={clinician.id}
              className={`flex flex-col rounded-lg border bg-white p-4 transition-colors ${
                isJustUpdated
                  ? "border-teal-700/50 ring-1 ring-teal-700/20"
                  : "border-zinc-200 hover:border-zinc-300"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-zinc-200 bg-zinc-100 font-mono text-[12px] font-semibold text-zinc-900">
                    {clinician.initials}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[14px] font-semibold tracking-tight text-zinc-950">
                        {clinician.name}
                      </h3>
                      {isJustUpdated && (
                        <span className="rounded bg-teal-50 px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase text-teal-800 ring-1 ring-teal-200/80">
                          Updated Live
                        </span>
                      )}
                    </div>
                    <p className="text-[11.5px] font-medium text-teal-700">
                      {clinician.role}
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      {clinician.credentials}
                    </p>
                  </div>
                </div>

                <div className="text-right">
                  <p className="font-mono text-[18px] font-semibold leading-none text-zinc-950 tabular-nums">
                    {utilizationPct}%
                  </p>
                  <p className="mt-1 text-[10px] font-medium uppercase tracking-wider text-zinc-400">
                    Booked
                  </p>
                </div>
              </div>

              {/* Utilization Bar */}
              <div className="mt-4">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-zinc-500">
                    Daily Capacity ({clinician.bookedSlots} / {clinician.dailyCapacity} slots)
                  </span>
                  <span className="font-mono font-medium text-zinc-800 tabular-nums">
                    Active Caseload: {clinician.activeCaseload}
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      utilizationPct >= 88
                        ? "bg-rose-600"
                        : utilizationPct >= 70
                          ? "bg-teal-700"
                          : "bg-emerald-600"
                    }`}
                    style={{ width: `${utilizationPct}%` }}
                  />
                </div>
              </div>

              {/* Specialization tags */}
              <div className="mt-4">
                <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
                  Specializations
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {clinician.specializations.map((tag) => (
                    <span
                      key={tag}
                      className="rounded border border-zinc-200 bg-[#FAFAFA] px-2 py-0.5 text-[11px] font-medium text-zinc-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Zone Coverage */}
              <div className="mt-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
                  Wing / Home Visit Zone Coverage
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {clinician.zones.map((z) => (
                    <span
                      key={z}
                      className="inline-flex items-center gap-1 rounded bg-zinc-100 px-2 py-0.5 text-[11px] text-zinc-700"
                    >
                      <MapPin className="h-3 w-3 text-teal-700" strokeWidth={1.5} />
                      {z}
                    </span>
                  ))}
                </div>
              </div>

              {/* Footer Next Slot + Home Care Buffer / Notify */}
              <div className="mt-auto space-y-2 pt-4">
                <div className="flex items-center justify-between rounded-md border border-zinc-200/80 bg-[#FAFAFA] px-3 py-2 text-[11.5px]">
                  <span className="inline-flex items-center gap-1.5 text-zinc-500">
                    <CalendarClock
                      className="h-3.5 w-3.5 text-zinc-400"
                      strokeWidth={1.5}
                    />
                    Next Available Slot
                  </span>
                  <span className="font-mono font-semibold text-zinc-950 tabular-nums">
                    {clinician.nextAvailableSlot}
                  </span>
                </div>

                {coversHomeVisits && (
                  <div className="flex items-center justify-between gap-2 pt-0.5">
                    <span className="inline-flex items-center gap-1 text-[10.5px] text-zinc-500">
                      <Clock className="h-3 w-3 text-teal-700" strokeWidth={1.5} />
                      30-min travel buffer active
                    </span>
                    <button
                      type="button"
                      onClick={() => onNotifyOnTheWay(clinician)}
                      className="inline-flex h-7 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 text-[11px] font-medium text-zinc-700 transition-colors hover:border-teal-700/40 hover:bg-teal-50/50 hover:text-teal-900 cursor-pointer"
                    >
                      <Navigation className="h-3 w-3 text-teal-700" strokeWidth={1.5} />
                      Notify On the Way
                    </button>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
