"use client";

import {
  Building2,
  ChevronRight,
  Home,
  Laptop,
  Video,
} from "lucide-react";
import type {
  CaseStatus,
  IntakeCase,
  QueueFilter,
  VisitModality,
} from "@/types/kinetix";

const FILTER_TABS: ReadonlyArray<QueueFilter> = [
  "All",
  "Clinic",
  "Home Visit",
  "Online",
  "Post-Op Priority",
];

interface LiveQueueViewProps {
  cases: IntakeCase[];
  activeFilter: QueueFilter;
  onFilterChange: (filter: QueueFilter) => void;
  onSelectCase: (intake: IntakeCase) => void;
  onStartOnlineSession: (intake: IntakeCase) => void;
}

function matchesQueueFilter(row: IntakeCase, filter: QueueFilter): boolean {
  if (filter === "All") return true;
  if (filter === "Clinic") return row.modality === "Hospital Clinic Visit";
  if (filter === "Home Visit") return row.modality === "Home Visit Dispatch";
  if (filter === "Online") return row.modality === "Online Tele-Rehab";
  if (filter === "Post-Op Priority") return row.priority === "Critical Post-Op";
  return true;
}

function ModalityTinyIcon({ modality }: { modality: VisitModality }) {
  if (modality === "Home Visit Dispatch") {
    return <Home className="h-3 w-3 shrink-0 text-zinc-500" strokeWidth={1.5} />;
  }
  if (modality === "Online Tele-Rehab") {
    return <Laptop className="h-3 w-3 shrink-0 text-zinc-500" strokeWidth={1.5} />;
  }
  return <Building2 className="h-3 w-3 shrink-0 text-zinc-500" strokeWidth={1.5} />;
}

function StatusPill({ status }: { status: CaseStatus }) {
  if (status === "Checked In") {
    return (
      <span className="inline-flex items-center rounded bg-emerald-50 px-1.5 py-0.5 text-[10.5px] font-medium text-emerald-700 ring-1 ring-emerald-200/80 whitespace-nowrap">
        Checked In
      </span>
    );
  }
  if (status === "Pending") {
    return (
      <span className="inline-flex items-center rounded bg-amber-50 px-1.5 py-0.5 text-[10.5px] font-medium text-amber-700 ring-1 ring-amber-200/80 whitespace-nowrap">
        Pending
      </span>
    );
  }
  return (
    <span className="inline-flex items-center rounded bg-teal-50 px-1.5 py-0.5 text-[10.5px] font-medium text-teal-800 ring-1 ring-teal-200/80 whitespace-nowrap">
      Confirmed
    </span>
  );
}

export function LiveQueueView({
  cases,
  activeFilter,
  onFilterChange,
  onSelectCase,
  onStartOnlineSession,
}: LiveQueueViewProps) {
  const filtered = cases.filter((row) => matchesQueueFilter(row, activeFilter));

  return (
    <section
      aria-label="Live Intake and Dispatch Queue"
      className="flex min-w-0 flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white"
    >
      {/* Header + Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-zinc-200 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <h2 className="text-[13px] font-semibold tracking-tight text-zinc-950">
            Live Intake &amp; Dispatch Queue
          </h2>
          <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-zinc-600 tabular-nums">
            {filtered.length}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1">
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab;
            const count = cases.filter((r) => matchesQueueFilter(r, tab)).length;
            const isPriority = tab === "Post-Op Priority";

            return (
              <button
                key={tab}
                type="button"
                onClick={() => onFilterChange(tab)}
                className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? isPriority
                      ? "border-rose-300 bg-rose-50 text-rose-800"
                      : "border-zinc-900 bg-zinc-900 text-white"
                    : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950"
                }`}
              >
                <span>{tab}</span>
                <span
                  className={`font-mono text-[10px] tabular-nums ${
                    isActive
                      ? isPriority
                        ? "text-rose-700"
                        : "text-zinc-300"
                      : "text-zinc-400"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Card List (zero cut, zero horizontal scroll) */}
      <div className="divide-y divide-zinc-200 md:hidden">
        {filtered.length === 0 ? (
          <p className="px-4 py-10 text-center text-[12.5px] text-zinc-500">
            No intake cases match the active filter and search query.
          </p>
        ) : (
          filtered.map((row) => {
            const isCritical = row.priority === "Critical Post-Op";
            return (
              <div
                key={`mob-${row.id}`}
                role="button"
                tabIndex={0}
                onClick={() => onSelectCase(row)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectCase(row);
                  }
                }}
                className={`space-y-2.5 px-3.5 py-3.5 text-[12px] transition-colors active:bg-zinc-50 cursor-pointer ${
                  row.isLiveNew ? "animate-clinical-flash" : "bg-white"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-mono text-[11px] font-semibold text-zinc-950 tabular-nums">
                      {row.id}
                    </span>
                    <span className="font-mono text-[10.5px] text-zinc-500 tabular-nums">
                      {row.timestamp}
                    </span>
                    {row.isLiveNew && (
                      <span className="rounded bg-teal-700 px-1 py-0.5 font-mono text-[8.5px] font-semibold uppercase text-white">
                        Live
                      </span>
                    )}
                  </div>
                  <StatusPill status={row.status} />
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[13.5px] font-semibold text-zinc-950">
                      {row.patientName}
                    </p>
                    {isCritical && (
                      <span className="inline-flex items-center gap-1 rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700 ring-1 ring-rose-200/80">
                        <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
                        Post-Op
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-zinc-600">
                    {row.conditionProtocol}
                  </p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-zinc-500">
                    <span className="inline-flex items-center gap-1">
                      <ModalityTinyIcon modality={row.modality} />
                      {row.zoneLabel}
                    </span>
                    <span className="text-zinc-300">&bull;</span>
                    <span className="font-mono tabular-nums">{row.slot}</span>
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-100 pt-2">
                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-700">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded border border-zinc-200 bg-zinc-100 font-mono text-[9px] font-semibold">
                      {row.clinicianInitials}
                    </span>
                    <span className="font-medium">{row.clinicianName}</span>
                    <span className="text-zinc-300">&bull;</span>
                    <span className="font-mono text-[10.5px] text-zinc-500 tabular-nums">
                      {row.packageLabel}
                    </span>
                  </div>

                  {row.modality === "Online Tele-Rehab" && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onStartOnlineSession(row);
                      }}
                      className="inline-flex items-center gap-1 rounded border border-teal-700/30 bg-teal-50 px-2 py-1 text-[10.5px] font-semibold text-teal-800 cursor-pointer"
                    >
                      <Video className="h-3 w-3" strokeWidth={1.75} />
                      Join Video
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Desktop High-density enterprise table */}
      <div className="clinical-scroll hidden overflow-x-auto md:block">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="border-b border-zinc-200 bg-[#FAFAFA] text-[9.5px] font-semibold uppercase tracking-[0.06em] text-zinc-500">
              <th className="px-3 py-2.5">Case &amp; Time</th>
              <th className="px-2.5 py-2.5">Patient &amp; Protocol</th>
              <th className="px-2.5 py-2.5">Modality &amp; Zone</th>
              <th className="px-2.5 py-2.5">Priority</th>
              <th className="px-2.5 py-2.5">Clinician</th>
              <th className="px-3 py-2.5 text-right">Package &amp; Status</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-zinc-200/80 text-[11.5px]">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-12 text-center text-[12.5px] text-zinc-500"
                >
                  No intake cases match the active filter and search query.
                </td>
              </tr>
            ) : (
              filtered.map((row) => {
                const isCritical = row.priority === "Critical Post-Op";
                return (
                  <tr
                    key={row.id}
                    tabIndex={0}
                    onClick={() => onSelectCase(row)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectCase(row);
                      }
                    }}
                    className={`group cursor-pointer transition-colors hover:bg-zinc-50 focus-visible:bg-teal-50/40 focus-visible:outline-none ${
                      row.isLiveNew ? "animate-clinical-flash" : "bg-white"
                    }`}
                  >
                    {/* Case ID & Timestamp */}
                    <td className="px-3 py-2.5 align-top whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[11px] font-semibold text-zinc-950 tabular-nums">
                          {row.id}
                        </span>
                        {row.isLiveNew && (
                          <span className="rounded bg-teal-700 px-1 py-0.5 font-mono text-[8.5px] font-semibold uppercase tracking-wide text-white">
                            Live
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 font-mono text-[10px] text-zinc-500 tabular-nums">
                        {row.timestamp}
                      </p>
                    </td>

                    {/* Patient & Care Protocol */}
                    <td className="px-2.5 py-2.5 align-top">
                      <p className="font-semibold text-zinc-950 group-hover:text-teal-800 whitespace-nowrap">
                        {row.patientName}
                      </p>
                      <p className="mt-0.5 text-[10.5px] leading-snug text-zinc-600">
                        {row.conditionProtocol}
                      </p>
                      <p className="mt-0.5 font-mono text-[10px] text-zinc-400 tabular-nums whitespace-nowrap">
                        {row.phone}
                      </p>
                    </td>

                    {/* Modality & Zone */}
                    <td className="px-2.5 py-2.5 align-top">
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium leading-snug text-zinc-800">
                        <ModalityTinyIcon modality={row.modality} />
                        {row.zoneLabel}
                      </span>
                      <p className="mt-0.5 font-mono text-[10px] text-zinc-500 tabular-nums whitespace-nowrap">
                        {row.slot}
                      </p>
                      {row.modality === "Online Tele-Rehab" && (
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onStartOnlineSession(row);
                          }}
                          className="mt-1 inline-flex items-center gap-1 rounded border border-teal-700/30 bg-teal-50/80 px-1.5 py-0.5 text-[10px] font-semibold text-teal-800 transition-colors hover:bg-teal-700 hover:text-white cursor-pointer"
                        >
                          <Video className="h-2.5 w-2.5" strokeWidth={1.75} />
                          Join Video
                        </button>
                      )}
                    </td>

                    {/* Priority & Triage */}
                    <td className="px-2.5 py-2.5 align-top whitespace-nowrap">
                      {isCritical ? (
                        <span className="inline-flex items-center gap-1 rounded bg-rose-50 px-1.5 py-0.5 text-[10px] font-semibold text-rose-700 ring-1 ring-rose-200/80">
                          <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
                          Critical Post-Op
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-600">
                          <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
                          Standard
                        </span>
                      )}
                    </td>

                    {/* Assigned Clinician */}
                    <td className="px-2.5 py-2.5 align-top whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded border border-zinc-200 bg-zinc-100 font-mono text-[9.5px] font-semibold text-zinc-700">
                          {row.clinicianInitials}
                        </span>
                        <div>
                          <p className="text-[11px] font-medium text-zinc-900">
                            {row.clinicianName}
                          </p>
                          <p className="text-[10px] text-zinc-500">
                            {row.clinicianRole}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Package & Status */}
                    <td className="px-3 py-2.5 text-right align-top whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <div className="text-right">
                          <StatusPill status={row.status} />
                          <p className="mt-1 font-mono text-[10px] text-zinc-500 tabular-nums">
                            {row.packageLabel}
                          </p>
                        </div>
                        <ChevronRight
                          className="h-3.5 w-3.5 text-zinc-300 transition-transform group-hover:translate-x-0.5 group-hover:text-teal-700"
                          strokeWidth={1.5}
                          aria-hidden="true"
                        />
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Footer note */}
      <div className="flex flex-col justify-between gap-1 border-t border-zinc-200 bg-[#FAFAFA] px-3.5 py-2.5 text-[10.5px] leading-relaxed text-zinc-500 sm:flex-row sm:items-center sm:px-4 sm:text-[11px]">
        <span>Tap any row to open the clinical dossier &amp; actions.</span>
        <span className="font-mono text-[10px] text-zinc-500 sm:text-[10.5px]">
          Routing: Post-Op -&gt; Sen &bull; Home -&gt; Das &bull; Neuro -&gt; Nair &bull; Spine -&gt; Mehta
        </span>
      </div>
    </section>
  );
}
