"use client";

import { useEffect } from "react";
import {
  Activity,
  Bell,
  CheckCheck,
  CheckCircle2,
  MapPin,
  MessageSquare,
  Phone,
  Stethoscope,
  UserCog,
  X,
} from "lucide-react";
import { formatInr } from "@/data/seed";
import type {
  Clinician,
  ClinicianId,
  IntakeCase,
} from "@/types/kinetix";

interface PatientDossierDrawerProps {
  activeCase: IntakeCase | null;
  clinicians: Clinician[];
  onClose: () => void;
  onMarkCheckedIn: (caseId: string) => void;
  onTriggerReminder: (intake: IntakeCase) => void;
  onReassignClinician: (caseId: string, nextClinicianId: ClinicianId) => void;
}

export function PatientDossierDrawer({
  activeCase,
  clinicians,
  onClose,
  onMarkCheckedIn,
  onTriggerReminder,
  onReassignClinician,
}: PatientDossierDrawerProps) {
  useEffect(() => {
    if (!activeCase) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEsc);
    return () => window.removeEventListener("keydown", handleEsc);
  }, [activeCase, onClose]);

  if (!activeCase) return null;

  const completionPct = Math.min(
    100,
    Math.round((activeCase.packageCompleted / activeCase.packageTotal) * 100)
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="clinical-dossier-heading"
    >
      <button
        type="button"
        aria-label="Close clinical dossier"
        onClick={onClose}
        className="fixed inset-0 bg-zinc-950/30 backdrop-blur-[1px] cursor-pointer"
      />

      <aside className="relative z-10 flex h-full w-full max-w-[500px] flex-col border-l border-zinc-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-zinc-200 px-5 py-4">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded bg-zinc-100 px-2 py-0.5 font-mono text-[11px] font-medium text-zinc-700 tabular-nums">
                {activeCase.id}
              </span>
              {activeCase.priority === "Critical Post-Op" ? (
                <span className="inline-flex items-center gap-1 rounded bg-rose-50 px-2 py-0.5 text-[10.5px] font-semibold text-rose-700 ring-1 ring-rose-200/80">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
                  Critical Post-Op
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 rounded bg-zinc-100 px-2 py-0.5 text-[10.5px] font-medium text-zinc-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-zinc-400" />
                  Standard
                </span>
              )}
              <span
                className={`rounded px-2 py-0.5 text-[10.5px] font-medium ${
                  activeCase.status === "Checked In"
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80"
                    : activeCase.status === "Pending"
                      ? "bg-amber-50 text-amber-700 ring-1 ring-amber-200/80"
                      : "bg-teal-50 text-teal-800 ring-1 ring-teal-200/80"
                }`}
              >
                {activeCase.status}
              </span>
            </div>

            <h2
              id="clinical-dossier-heading"
              className="mt-2 text-[17px] font-semibold tracking-tight text-zinc-950"
            >
              {activeCase.patientName}
            </h2>
            <p className="mt-0.5 flex flex-wrap items-center gap-2 text-[12px] text-zinc-500">
              <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                <Phone className="h-3 w-3 text-zinc-400" strokeWidth={1.5} />
                {activeCase.phone}
              </span>
              <span className="text-zinc-300">&bull;</span>
              <span>{activeCase.conditionProtocol}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800 cursor-pointer"
          >
            <X className="h-4.5 w-4.5" strokeWidth={1.5} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="clinical-scroll flex-1 space-y-5 overflow-y-auto px-5 py-4">
          {/* 1-Click Actions */}
          <div className="rounded-lg border border-zinc-200 bg-[#FAFAFA] p-3.5">
            <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
              Clinical Operations Actions
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onMarkCheckedIn(activeCase.id)}
                className={`inline-flex h-8 items-center gap-1.5 rounded-md px-3 text-[12px] font-medium transition-colors cursor-pointer ${
                  activeCase.status === "Checked In"
                    ? "bg-emerald-700 text-white"
                    : "bg-teal-700 text-white hover:bg-teal-800"
                }`}
              >
                <CheckCircle2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                Mark Checked In
              </button>

              <button
                type="button"
                onClick={() => onTriggerReminder(activeCase)}
                className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 text-[12px] font-medium text-zinc-800 transition-colors hover:border-amber-300 hover:bg-amber-50 hover:text-amber-900 cursor-pointer"
              >
                <Bell className="h-3.5 w-3.5 text-amber-700" strokeWidth={1.5} />
                Trigger 2h Reminder
              </button>
            </div>

            <div className="mt-3 border-t border-zinc-200 pt-3">
              <label
                htmlFor="reassign-clinician-select"
                className="mb-1.5 flex items-center gap-1.5 text-[11px] font-medium text-zinc-600"
              >
                <UserCog className="h-3.5 w-3.5 text-zinc-500" strokeWidth={1.5} />
                Reassign Clinician
              </label>
              <select
                id="reassign-clinician-select"
                value={activeCase.clinicianId}
                onChange={(e) =>
                  onReassignClinician(
                    activeCase.id,
                    e.target.value as ClinicianId
                  )
                }
                className="h-8 w-full rounded-md border border-zinc-200 bg-white px-2.5 text-[12px] font-medium text-zinc-900 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700 cursor-pointer"
              >
                {clinicians.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} — {c.role} ({c.bookedSlots}/{c.dailyCapacity} slots)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Clinical Intake Metrics */}
          <div className="rounded-lg border border-zinc-200 bg-white p-4">
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
              <Activity className="h-3.5 w-3.5 text-teal-700" strokeWidth={1.5} />
              Intake Vitals &amp; Summary
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-2.5 text-[12px]">
              <div className="rounded-md border border-zinc-100 bg-[#FAFAFA] p-2.5">
                <dt className="text-[10.5px] text-zinc-500">Pain Score</dt>
                <dd className="mt-0.5 font-mono font-medium text-zinc-950 tabular-nums">
                  {activeCase.painScore}
                </dd>
              </div>
              <div className="rounded-md border border-zinc-100 bg-[#FAFAFA] p-2.5">
                <dt className="text-[10.5px] text-zinc-500">Mobility Intake</dt>
                <dd className="mt-0.5 font-mono font-medium text-zinc-950 tabular-nums">
                  {activeCase.mobilityScore}
                </dd>
              </div>
              <div className="rounded-md border border-zinc-100 bg-[#FAFAFA] p-2.5">
                <dt className="text-[10.5px] text-zinc-500">Modality &amp; Zone</dt>
                <dd className="mt-0.5 inline-flex items-center gap-1 font-medium text-zinc-900">
                  <MapPin className="h-3 w-3 text-teal-700" strokeWidth={1.5} />
                  {activeCase.zoneLabel}
                </dd>
              </div>
              <div className="rounded-md border border-zinc-100 bg-[#FAFAFA] p-2.5">
                <dt className="text-[10.5px] text-zinc-500">Confirmed Slot</dt>
                <dd className="mt-0.5 font-mono font-medium text-zinc-950 tabular-nums">
                  {activeCase.slot}
                </dd>
              </div>
            </dl>

            <div className="mt-3 space-y-2 border-t border-zinc-100 pt-3 text-[12px]">
              <p className="flex items-start gap-2 text-zinc-600">
                <Stethoscope
                  className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400"
                  strokeWidth={1.5}
                />
                <span>
                  <strong className="font-medium text-zinc-900">Referring:</strong>{" "}
                  {activeCase.referringSurgeon}
                </span>
              </p>
              <p className="text-zinc-600 leading-relaxed">
                <strong className="font-medium text-zinc-900">Notes:</strong>{" "}
                {activeCase.clinicalNotes}
              </p>
              <p className="rounded bg-zinc-50 px-2.5 py-1.5 font-mono text-[10.5px] text-zinc-500">
                {activeCase.routingRule}
              </p>
            </div>
          </div>

          {/* Active Package Progress Bar */}
          <div className="rounded-lg border border-zinc-200 bg-white p-4">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
                Active Rehab Package
              </span>
              <span className="font-mono text-[11.5px] font-semibold text-zinc-950 tabular-nums">
                {formatInr(activeCase.packageValueInr)}
              </span>
            </div>

            <div className="mt-2.5 flex items-center justify-between text-[12px]">
              <span className="font-medium text-zinc-800">
                {activeCase.packageCompleted} / {activeCase.packageTotal} sessions completed
              </span>
              <span className="font-mono text-[11px] font-medium text-teal-700 tabular-nums">
                {completionPct}%
              </span>
            </div>

            <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  completionPct >= 80 ? "bg-amber-600" : "bg-teal-700"
                }`}
                style={{ width: `${completionPct}%` }}
              />
            </div>

            {completionPct >= 80 && (
              <p className="mt-2 text-[11px] font-medium text-amber-700">
                Auto-Renewal Trigger active (&ge;80% session utilization reached).
              </p>
            )}
          </div>

          {/* WhatsApp Transcript */}
          <div>
            <div className="mb-2 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
              <MessageSquare className="h-3.5 w-3.5 text-teal-700" strokeWidth={1.5} />
              WhatsApp Cloud API Transcript
            </div>

            <div className="space-y-2 rounded-lg border border-zinc-200 bg-[#FAFAFA] p-3">
              {activeCase.transcript.map((item) => {
                const isSystem = item.sender === "system";
                return (
                  <div
                    key={item.id}
                    className={`flex ${isSystem ? "justify-start" : "justify-end"}`}
                  >
                    <div
                      className={`max-w-[90%] rounded-md border px-2.5 py-1.5 text-[11.5px] leading-relaxed ${
                        isSystem
                          ? "border-zinc-200 bg-white text-zinc-800"
                          : "border-teal-700/20 bg-teal-50/80 text-zinc-950"
                      }`}
                    >
                      <p className="whitespace-pre-line">{item.text}</p>
                      <div className="mt-0.5 flex items-center justify-end gap-1 font-mono text-[9.5px] text-zinc-400 tabular-nums">
                        <span>{item.timestamp}</span>
                        {!isSystem && (
                          <CheckCheck
                            className="h-3 w-3 text-teal-700"
                            strokeWidth={1.5}
                          />
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
}
