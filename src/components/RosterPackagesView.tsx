"use client";

import { AlertTriangle, CheckCircle2, Plus } from "lucide-react";
import { formatInr } from "@/data/seed";
import type { RehabPackageRecord } from "@/types/kinetix";

interface RosterPackagesViewProps {
  packages: RehabPackageRecord[];
  onLogSession: (pkgId: string) => void;
}

export function RosterPackagesView({
  packages,
  onLogSession,
}: RosterPackagesViewProps) {
  const totalValue = packages.reduce((acc, p) => acc + p.totalValueInr, 0);
  const totalCompleted = packages.reduce((acc, p) => acc + p.completedSessions, 0);
  const totalSessions = packages.reduce((acc, p) => acc + p.totalSessions, 0);
  const remainingSessions = totalSessions - totalCompleted;
  const renewalCount = packages.filter(
    (p) => p.renewalStatus === "Auto-Renewal Trigger"
  ).length;
  const avgCompletion =
    totalSessions > 0 ? Math.round((totalCompleted / totalSessions) * 100) : 0;

  return (
    <div className="space-y-4">
      {/* Compact Summary Strip */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3.5">
          <p className="text-[11.5px] font-medium text-zinc-500">
            Active Package Value
          </p>
          <p className="mt-2 text-[22px] font-semibold tracking-tight text-zinc-950 tabular-nums">
            {formatInr(totalValue)}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            {packages.length} enrolled rehab protocols
          </p>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3.5">
          <p className="text-[11.5px] font-medium text-zinc-500">
            Avg. Protocol Completion
          </p>
          <p className="mt-2 text-[22px] font-semibold tracking-tight text-zinc-950 tabular-nums">
            {avgCompletion}%
          </p>
          <p className="mt-1 font-mono text-[11px] text-teal-700 tabular-nums">
            {totalCompleted} / {totalSessions} sessions delivered
          </p>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3.5">
          <p className="text-[11.5px] font-medium text-zinc-500">
            Auto-Renewal Triggers
          </p>
          <p className="mt-2 text-[22px] font-semibold tracking-tight text-zinc-950 tabular-nums">
            {renewalCount}
          </p>
          <p className="mt-1 text-[11px] font-medium text-amber-700">
            Patients at &ge;80% completion
          </p>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3.5">
          <p className="text-[11.5px] font-medium text-zinc-500">
            Sessions Remaining
          </p>
          <p className="mt-2 text-[22px] font-semibold tracking-tight text-zinc-950 tabular-nums">
            {remainingSessions}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            Scheduled revenue backlog
          </p>
        </div>
      </div>

      {/* Packages Table */}
      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-3">
          <div>
            <h2 className="text-[13px] font-semibold tracking-tight text-zinc-950">
              Active Rehab Packages &amp; Retention Triggers
            </h2>
            <p className="mt-0.5 text-[11.5px] text-zinc-500">
              Automated renewal notifications trigger via WhatsApp Cloud API once a patient reaches 80% session completion.
            </p>
          </div>
        </div>

        <div className="clinical-scroll overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b border-zinc-200 bg-[#FAFAFA] text-[10.5px] font-semibold uppercase tracking-[0.06em] text-zinc-500">
                <th className="px-4 py-2.5">Package &amp; Patient</th>
                <th className="px-3 py-2.5">Clinical Protocol</th>
                <th className="px-3 py-2.5">Utilization Progress</th>
                <th className="px-3 py-2.5">Package Value</th>
                <th className="px-3 py-2.5">Renewal Status</th>
                <th className="px-4 py-2.5 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-200/80 text-[12px]">
              {packages.map((pkg) => {
                const pct = Math.min(
                  100,
                  Math.round((pkg.completedSessions / pkg.totalSessions) * 100)
                );
                const remaining = pkg.totalSessions - pkg.completedSessions;
                const isRenewal = pkg.renewalStatus === "Auto-Renewal Trigger";
                const isCompleted = pkg.renewalStatus === "Completed";

                return (
                  <tr
                    key={pkg.id}
                    className="bg-white transition-colors hover:bg-zinc-50"
                  >
                    <td className="px-4 py-3.5 whitespace-nowrap">
                      <p className="font-semibold text-zinc-950">
                        {pkg.patientName}
                      </p>
                      <p className="mt-0.5 font-mono text-[10.5px] text-zinc-400 tabular-nums">
                        {pkg.id} &bull; {pkg.phone}
                      </p>
                    </td>

                    <td className="px-3 py-3.5">
                      <p className="font-medium text-zinc-900">
                        {pkg.protocolName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-zinc-500">
                        {pkg.clinicianName} &bull; {pkg.modality}
                      </p>
                    </td>

                    <td className="px-3 py-3.5 min-w-[200px]">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono font-medium text-zinc-800 tabular-nums">
                          {pkg.completedSessions} / {pkg.totalSessions} completed
                        </span>
                        <span className="font-mono text-zinc-500 tabular-nums">
                          {remaining} left
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isCompleted
                              ? "bg-emerald-600"
                              : isRenewal
                                ? "bg-amber-600"
                                : "bg-teal-700"
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </td>

                    <td className="px-3 py-3.5 font-mono font-semibold text-zinc-950 tabular-nums whitespace-nowrap">
                      {formatInr(pkg.totalValueInr)}
                    </td>

                    <td className="px-3 py-3.5 whitespace-nowrap">
                      {isCompleted ? (
                        <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[10.5px] font-medium text-emerald-700 ring-1 ring-emerald-200/80">
                          <CheckCircle2 className="h-3 w-3" strokeWidth={1.5} />
                          Completed
                        </span>
                      ) : isRenewal ? (
                        <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-[10.5px] font-semibold text-amber-800 ring-1 ring-amber-200/80">
                          <AlertTriangle className="h-3 w-3" strokeWidth={1.5} />
                          Auto-Renewal Trigger
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded bg-zinc-100 px-2 py-0.5 text-[10.5px] font-medium text-zinc-600">
                          On Track ({pct}%)
                        </span>
                      )}
                    </td>

                    <td className="px-4 py-3.5 text-right whitespace-nowrap">
                      <button
                        type="button"
                        disabled={isCompleted}
                        onClick={() => onLogSession(pkg.id)}
                        className="inline-flex h-7 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 text-[11px] font-medium text-zinc-700 transition-colors hover:border-teal-700 hover:bg-teal-50/50 hover:text-teal-800 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                      >
                        <Plus className="h-3 w-3" strokeWidth={1.5} />
                        Log Session
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
