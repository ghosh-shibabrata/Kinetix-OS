"use client";

import { useEffect, useState } from "react";
import {
  Activity,
  Bell,
  CheckCheck,
  CheckCircle2,
  ClipboardList,
  FileCheck2,
  FileText,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Send,
  ShieldCheck,
  Stethoscope,
  TrendingDown,
  UserCog,
  Video,
  X,
} from "lucide-react";
import { formatInr } from "@/data/seed";
import type {
  Clinician,
  ClinicianId,
  IntakeCase,
  RecoveryPoint,
  SoapNoteEntry,
} from "@/types/kinetix";

type DrawerTab = "summary" | "soap" | "docs";

interface PatientDossierDrawerProps {
  activeCase: IntakeCase | null;
  clinicians: Clinician[];
  onClose: () => void;
  onMarkCheckedIn: (caseId: string) => void;
  onTriggerReminder: (intake: IntakeCase) => void;
  onSendExercisePlan: (intake: IntakeCase) => void;
  onStartOnlineSession: (intake: IntakeCase) => void;
  onReassignClinician: (caseId: string, nextClinicianId: ClinicianId) => void;
  onAddSoapNote: (
    caseId: string,
    note: Omit<SoapNoteEntry, "id" | "dateLabel" | "clinicianName">,
    point: Omit<RecoveryPoint, "sessionLabel" | "dateLabel">
  ) => void;
  onMarkConsentSigned: (caseId: string) => void;
  onPreviewDocument: (docTitle: string) => void;
}

function RecoveryChart({ points }: { points: RecoveryPoint[] }) {
  if (points.length === 0) {
    return (
      <p className="py-6 text-center text-[11.5px] text-zinc-500">
        Log the first session note to begin tracking pain and mobility recovery.
      </p>
    );
  }

  const width = 380;
  const height = 132;
  const padX = 28;
  const padY = 18;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  const xAt = (idx: number) =>
    points.length === 1
      ? width / 2
      : padX + (idx / (points.length - 1)) * innerW;

  // Pain VAS 0..10 (higher = top)
  const painY = (v: number) => padY + (1 - Math.min(10, Math.max(0, v)) / 10) * innerH;
  // ROM 0..160 deg
  const maxRom = Math.max(120, ...points.map((p) => p.romDeg + 15));
  const romY = (v: number) => padY + (1 - Math.min(maxRom, Math.max(0, v)) / maxRom) * innerH;

  const painPolyline = points
    .map((p, i) => `${xAt(i).toFixed(1)},${painY(p.painVas).toFixed(1)}`)
    .join(" ");
  const romPolyline = points
    .map((p, i) => `${xAt(i).toFixed(1)},${romY(p.romDeg).toFixed(1)}`)
    .join(" ");

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-3.5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-zinc-500">
          <TrendingDown className="h-3.5 w-3.5 text-teal-700" strokeWidth={1.5} />
          Recovery Trend
        </span>
        <div className="flex items-center gap-3 text-[10.5px] font-medium">
          <span className="inline-flex items-center gap-1 text-rose-700">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-600" />
            Pain (VAS)
          </span>
          <span className="inline-flex items-center gap-1 text-teal-700">
            <span className="h-1.5 w-1.5 rounded-full bg-teal-700" />
            Mobility (ROM)
          </span>
        </div>
      </div>

      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-32 w-full"
        role="img"
        aria-label="Patient pain and range of motion recovery chart"
      >
        {[0, 0.5, 1].map((t) => {
          const y = padY + t * innerH;
          return (
            <line
              key={t}
              x1={padX}
              y1={y}
              x2={width - padX}
              y2={y}
              stroke="#E4E4E7"
              strokeWidth="1"
              strokeDasharray="3 3"
            />
          );
        })}

        {points.length > 1 && (
          <>
            <polyline
              points={painPolyline}
              fill="none"
              stroke="#BE123C"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points={romPolyline}
              fill="none"
              stroke="#0F766E"
              strokeWidth="1.75"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        )}

        {points.map((p, i) => (
          <g key={`${p.sessionLabel}-${i}`}>
            <circle cx={xAt(i)} cy={painY(p.painVas)} r="3.2" fill="#BE123C" />
            <circle cx={xAt(i)} cy={romY(p.romDeg)} r="3.2" fill="#0F766E" />
            <text
              x={xAt(i)}
              y={height - 3}
              textAnchor="middle"
              className="fill-zinc-400 font-mono text-[9.5px]"
            >
              {p.sessionLabel}
            </text>
          </g>
        ))}
      </svg>

      <div className="mt-1 flex items-center justify-between border-t border-zinc-100 pt-2 text-[11px] text-zinc-600 tabular-nums">
        <span>
          Pain: <strong className="text-rose-700">{points[0].painVas}</strong>{" "}
          -&gt;{" "}
          <strong className="text-rose-700">
            {points[points.length - 1].painVas}/10
          </strong>
        </span>
        <span>
          ROM: <strong className="text-teal-700">{points[0].romDeg} deg</strong>{" "}
          -&gt;{" "}
          <strong className="text-teal-700">
            {points[points.length - 1].romDeg} deg
          </strong>
        </span>
      </div>
    </div>
  );
}

export function PatientDossierDrawer({
  activeCase,
  clinicians,
  onClose,
  onMarkCheckedIn,
  onTriggerReminder,
  onSendExercisePlan,
  onStartOnlineSession,
  onReassignClinician,
  onAddSoapNote,
  onMarkConsentSigned,
  onPreviewDocument,
}: PatientDossierDrawerProps) {
  const [drawerTab, setDrawerTab] = useState<DrawerTab>("summary");
  const [showSoapForm, setShowSoapForm] = useState(false);
  const [vasInput, setVasInput] = useState(4);
  const [romInput, setRomInput] = useState(90);
  const [subjective, setSubjective] = useState("");
  const [plan, setPlan] = useState("");

  useEffect(() => {
    if (!activeCase) return;
    setDrawerTab("summary");
    setShowSoapForm(false);
    const last = activeCase.recoveryTrend[activeCase.recoveryTrend.length - 1];
    if (last) {
      setVasInput(Math.max(1, last.painVas - 1));
      setRomInput(last.romDeg + 10);
    } else {
      setVasInput(4);
      setRomInput(85);
    }
    setSubjective("");
    setPlan("");
  }, [activeCase?.id]); // eslint-disable-line react-hooks/exhaustive-deps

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

  const handleSaveSoap = (e: React.FormEvent) => {
    e.preventDefault();
    onAddSoapNote(
      activeCase.id,
      {
        painVas: vasInput,
        romDeg: romInput,
        subjective:
          subjective.trim() ||
          "Patient reports improved comfort during daily mobility.",
        objective: `Measured active ROM at ${romInput} deg; pain reported ${vasInput}/10 (VAS).`,
        assessment: "Steady recovery progress; ready for next stage loading.",
        plan:
          plan.trim() ||
          "Continue prescribed home exercises and review progress next session.",
      },
      { painVas: vasInput, romDeg: romInput }
    );
    setSubjective("");
    setPlan("");
    setShowSoapForm(false);
  };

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

      <aside className="relative z-10 flex h-full w-full max-w-[520px] flex-col border-l border-zinc-200 bg-white shadow-xl">
        {/* Header */}
        <div className="border-b border-zinc-200 px-4 pt-3.5 sm:px-5 sm:pt-4">
          <div className="flex items-start justify-between gap-3">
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

          {/* Drawer Tabs */}
          <div className="mt-3 flex items-center gap-1 overflow-x-auto">
            {(
              [
                { id: "summary", label: "Summary" },
                {
                  id: "soap",
                  label: `Progress & SOAP (${activeCase.soapNotes.length})`,
                },
                {
                  id: "docs",
                  label: `Consent & Docs (${activeCase.documents.length})`,
                },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setDrawerTab(t.id)}
                className={`relative whitespace-nowrap px-2.5 pb-2.5 pt-1 text-[11.5px] font-medium transition-colors sm:px-3 sm:text-[12px] cursor-pointer ${
                  drawerTab === t.id
                    ? "text-teal-800"
                    : "text-zinc-500 hover:text-zinc-900"
                }`}
              >
                {t.label}
                {drawerTab === t.id && (
                  <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-t bg-teal-700" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="clinical-scroll flex-1 space-y-4 overflow-y-auto px-4 py-3.5 sm:px-5 sm:py-4">
          {drawerTab === "summary" && (
            <>
              {/* 1-Click Actions */}
              <div className="rounded-lg border border-zinc-200 bg-[#FAFAFA] p-3.5">
                <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
                  Quick Front Desk Actions
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {activeCase.modality === "Online Tele-Rehab" && (
                    <button
                      type="button"
                      onClick={() => onStartOnlineSession(activeCase)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-md bg-zinc-900 px-3 text-[12px] font-medium text-white transition-colors hover:bg-zinc-800 cursor-pointer"
                    >
                      <Video className="h-3.5 w-3.5" strokeWidth={1.5} />
                      Start Online Session
                    </button>
                  )}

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

                  <button
                    type="button"
                    onClick={() => onSendExercisePlan(activeCase)}
                    className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-300 bg-white px-3 text-[12px] font-medium text-zinc-800 transition-colors hover:border-teal-700/40 hover:bg-teal-50/50 hover:text-teal-900 cursor-pointer"
                  >
                    <Send className="h-3.5 w-3.5 text-teal-700" strokeWidth={1.5} />
                    {activeCase.hepSent
                      ? "Exercise Plan Sent"
                      : "Send Exercise Plan"}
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
                  Intake Summary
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
                  <p className="leading-relaxed text-zinc-600">
                    <strong className="font-medium text-zinc-900">Notes:</strong>{" "}
                    {activeCase.clinicalNotes}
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
              </div>

              {/* WhatsApp Transcript */}
              <div>
                <div className="mb-2 flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
                  <MessageSquare className="h-3.5 w-3.5 text-teal-700" strokeWidth={1.5} />
                  Patient WhatsApp Conversation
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
            </>
          )}

          {drawerTab === "soap" && (
            <div className="space-y-4">
              <RecoveryChart points={activeCase.recoveryTrend} />

              <div className="flex items-center justify-between">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
                  <ClipboardList className="h-3.5 w-3.5 text-teal-700" strokeWidth={1.5} />
                  Session SOAP Notes
                </p>
                <button
                  type="button"
                  onClick={() => setShowSoapForm((prev) => !prev)}
                  className="inline-flex h-7 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 text-[11px] font-medium text-zinc-800 hover:border-teal-700/40 hover:bg-teal-50/50 cursor-pointer"
                >
                  <Plus className="h-3 w-3 text-teal-700" strokeWidth={1.5} />
                  {showSoapForm ? "Cancel" : "Log Today's Note"}
                </button>
              </div>

              {showSoapForm && (
                <form
                  onSubmit={handleSaveSoap}
                  className="space-y-3 rounded-lg border border-teal-700/30 bg-teal-50/30 p-3.5"
                >
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label
                        htmlFor="soap-vas"
                        className="mb-1 flex justify-between text-[11px] font-medium text-zinc-700"
                      >
                        <span>Pain (VAS)</span>
                        <span className="font-mono font-semibold text-rose-700">
                          {vasInput}/10
                        </span>
                      </label>
                      <input
                        id="soap-vas"
                        type="range"
                        min={0}
                        max={10}
                        value={vasInput}
                        onChange={(e) => setVasInput(Number(e.target.value))}
                        className="w-full accent-teal-700"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="soap-rom"
                        className="mb-1 block text-[11px] font-medium text-zinc-700"
                      >
                        Mobility (ROM deg)
                      </label>
                      <input
                        id="soap-rom"
                        type="number"
                        min={0}
                        max={180}
                        value={romInput}
                        onChange={(e) => setRomInput(Number(e.target.value))}
                        className="h-8 w-full rounded-md border border-zinc-200 bg-white px-2.5 font-mono text-[12px] text-zinc-950 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="soap-sub"
                      className="mb-1 block text-[11px] font-medium text-zinc-700"
                    >
                      Patient Update (Subjective)
                    </label>
                    <input
                      id="soap-sub"
                      type="text"
                      value={subjective}
                      onChange={(e) => setSubjective(e.target.value)}
                      placeholder="e.g. Less stiffness in morning, walking comfortably"
                      className="h-8 w-full rounded-md border border-zinc-200 bg-white px-2.5 text-[12px] text-zinc-950 placeholder:text-zinc-400 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="soap-plan"
                      className="mb-1 block text-[11px] font-medium text-zinc-700"
                    >
                      Next Step (Plan)
                    </label>
                    <input
                      id="soap-plan"
                      type="text"
                      value={plan}
                      onChange={(e) => setPlan(e.target.value)}
                      placeholder="e.g. Progress strength drills and review in 3 days"
                      className="h-8 w-full rounded-md border border-zinc-200 bg-white px-2.5 text-[12px] text-zinc-950 placeholder:text-zinc-400 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
                    />
                  </div>

                  <button
                    type="submit"
                    className="h-8 w-full rounded-md bg-teal-700 text-[12px] font-medium text-white hover:bg-teal-800 cursor-pointer"
                  >
                    Save Note &amp; Update Chart
                  </button>
                </form>
              )}

              <div className="space-y-3">
                {activeCase.soapNotes.length === 0 ? (
                  <div className="rounded-lg border border-zinc-200 bg-[#FAFAFA] px-4 py-8 text-center text-[12px] text-zinc-500">
                    No session notes logged yet for this patient.
                  </div>
                ) : (
                  activeCase.soapNotes.map((note) => (
                    <div
                      key={note.id}
                      className="rounded-lg border border-zinc-200 bg-white p-3.5 text-[11.5px]"
                    >
                      <div className="flex items-center justify-between gap-2 border-b border-zinc-100 pb-2">
                        <span className="font-semibold text-zinc-950">
                          {note.dateLabel}
                        </span>
                        <span className="font-mono text-[10.5px] text-zinc-500 tabular-nums">
                          Pain {note.painVas}/10 &bull; ROM {note.romDeg} deg
                        </span>
                      </div>
                      <dl className="mt-2.5 space-y-1.5 text-zinc-600">
                        <div>
                          <dt className="inline font-semibold text-zinc-900">S: </dt>
                          <dd className="inline">{note.subjective}</dd>
                        </div>
                        <div>
                          <dt className="inline font-semibold text-zinc-900">O: </dt>
                          <dd className="inline">{note.objective}</dd>
                        </div>
                        <div>
                          <dt className="inline font-semibold text-zinc-900">A: </dt>
                          <dd className="inline">{note.assessment}</dd>
                        </div>
                        <div>
                          <dt className="inline font-semibold text-zinc-900">P: </dt>
                          <dd className="inline">{note.plan}</dd>
                        </div>
                      </dl>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {drawerTab === "docs" && (
            <div className="space-y-4">
              {/* Digital Consent Status */}
              <div className="rounded-lg border border-zinc-200 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck
                      className={`h-4 w-4 ${
                        activeCase.consent.signed
                          ? "text-emerald-700"
                          : "text-amber-700"
                      }`}
                      strokeWidth={1.5}
                    />
                    <div>
                      <p className="text-[12.5px] font-semibold text-zinc-950">
                        Digital Patient Consent
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        {activeCase.consent.signedAt}
                      </p>
                    </div>
                  </div>
                  {activeCase.consent.signed ? (
                    <span className="rounded bg-emerald-50 px-2 py-0.5 text-[10.5px] font-medium text-emerald-700 ring-1 ring-emerald-200/80">
                      Signed
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onMarkConsentSigned(activeCase.id)}
                      className="rounded-md bg-teal-700 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-teal-800 cursor-pointer"
                    >
                      Mark Signed
                    </button>
                  )}
                </div>

                <dl className="mt-3.5 space-y-2 border-t border-zinc-100 pt-3 text-[12px]">
                  <div className="flex justify-between gap-3">
                    <dt className="text-zinc-500">Primary Pain Area</dt>
                    <dd className="text-right font-medium text-zinc-900">
                      {activeCase.consent.primaryPainArea}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-zinc-500">Allergies</dt>
                    <dd className="text-right font-medium text-zinc-900">
                      {activeCase.consent.allergies}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="text-zinc-500">Surgical History</dt>
                    <dd className="text-right font-medium text-zinc-900">
                      {activeCase.consent.surgicalHistory}
                    </dd>
                  </div>
                </dl>
              </div>

              {/* Uploaded Medical Reports */}
              <div>
                <p className="mb-2 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
                  <FileCheck2 className="h-3.5 w-3.5 text-teal-700" strokeWidth={1.5} />
                  Pre-Visit Reports &amp; Scans
                </p>

                {activeCase.documents.length === 0 ? (
                  <div className="rounded-lg border border-zinc-200 bg-[#FAFAFA] px-4 py-8 text-center text-[12px] text-zinc-500">
                    No documents uploaded by the patient yet.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {activeCase.documents.map((doc) => (
                      <button
                        key={doc.id}
                        type="button"
                        onClick={() => onPreviewDocument(doc.title)}
                        className="flex w-full items-center justify-between gap-3 rounded-lg border border-zinc-200 bg-white px-3.5 py-2.5 text-left transition-colors hover:border-teal-700/40 hover:bg-zinc-50 cursor-pointer"
                      >
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-zinc-100 text-teal-700">
                            <FileText className="h-4 w-4" strokeWidth={1.5} />
                          </div>
                          <div className="min-w-0">
                            <p className="truncate text-[12px] font-medium text-zinc-950">
                              {doc.title}
                            </p>
                            <p className="text-[10.5px] text-zinc-500">
                              {doc.category} &bull; {doc.uploadedAt} &bull;{" "}
                              {doc.sizeLabel}
                            </p>
                          </div>
                        </div>
                        <span className="shrink-0 text-[11px] font-medium text-teal-700">
                          Open
                        </span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
