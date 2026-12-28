"use client";

import { useState } from "react";
import {
  Activity,
  ArrowLeft,
  ArrowRight,
  Building2,
  CalendarClock,
  CheckCircle2,
  Globe,
  Home,
  Laptop,
  MapPin,
  MessageSquare,
  RotateCcw,
  ShieldAlert,
  UserPlus,
} from "lucide-react";
import {
  WhatsAppPanel,
  type CompletedIntakePayload,
} from "@/components/WhatsAppPanel";
import {
  AVAILABLE_SLOTS,
  CATEGORY_OPTIONS,
  LOCALITY_ZONES,
  MODALITY_OPTIONS,
  SAMPLE_PATIENT,
  buildSeedTranscript,
  formatShort24h,
  resolveClinicianRouting,
} from "@/data/seed";
import type {
  ClinicalCategory,
  LocalityZone,
  VisitModality,
} from "@/types/kinetix";

type BookingMode = "whatsapp" | "web";

interface PatientExperienceViewProps {
  resetKey: number;
  peekNextCaseId: () => string;
  onIntakeComplete: (payload: CompletedIntakePayload) => void;
  onViewInDashboard: () => void;
}

function ModeIcon({ modality }: { modality: VisitModality }) {
  if (modality === "Home Visit Dispatch") {
    return <Home className="h-4 w-4 shrink-0" strokeWidth={1.5} />;
  }
  if (modality === "Online Tele-Rehab") {
    return <Laptop className="h-4 w-4 shrink-0" strokeWidth={1.5} />;
  }
  return <Building2 className="h-4 w-4 shrink-0" strokeWidth={1.5} />;
}

export function PatientExperienceView({
  resetKey,
  peekNextCaseId,
  onIntakeComplete,
  onViewInDashboard,
}: PatientExperienceViewProps) {
  const [bookingMode, setBookingMode] = useState<BookingMode>("whatsapp");
  const [lastCompleted, setLastCompleted] = useState<{
    caseId: string;
    patientName: string;
    clinicianName: string;
    slot: string;
  } | null>(null);

  // Direct Web Booking 3-step form state
  const [webStep, setWebStep] = useState<1 | 2 | 3>(1);
  const [modality, setModality] = useState<VisitModality | null>(null);
  const [category, setCategory] = useState<ClinicalCategory | null>(null);
  const [isPriority, setIsPriority] = useState(false);
  const [zone, setZone] = useState<LocalityZone | undefined>(undefined);
  const [slot, setSlot] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [formError, setFormError] = useState<string | null>(null);
  const [webConfirmed, setWebConfirmed] = useState<{
    caseId: string;
    clinicianName: string;
    clinicianRole: string;
  } | null>(null);

  const handleUnifiedComplete = (payload: CompletedIntakePayload) => {
    const routing = resolveClinicianRouting(payload.modality, payload.category);
    setLastCompleted({
      caseId: payload.caseId,
      patientName: payload.patientName,
      clinicianName: routing.clinicianName,
      slot: payload.slot,
    });
    onIntakeComplete(payload);
  };

  const resetWebBooking = () => {
    setWebStep(1);
    setModality(null);
    setCategory(null);
    setIsPriority(false);
    setZone(undefined);
    setSlot(null);
    setName("");
    setPhone("");
    setFormError(null);
    setWebConfirmed(null);
  };

  const canProceedToStep3 =
    Boolean(category) &&
    Boolean(slot) &&
    (modality !== "Home Visit Dispatch" || Boolean(zone));

  const handleWebConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modality || !category || !slot) return;

    const cleanName = name.trim();
    const cleanPhone = phone.trim();

    if (cleanName.length < 2) {
      setFormError("Please enter your full name.");
      return;
    }
    if (cleanPhone.replace(/\D/g, "").length < 8) {
      setFormError("Please enter a valid contact number.");
      return;
    }

    setFormError(null);
    const caseId = peekNextCaseId();
    const routing = resolveClinicianRouting(modality, category);
    const transcript = buildSeedTranscript({
      caseId,
      patientName: cleanName,
      modality,
      category,
      zone,
      slot,
      clinicianName: routing.clinicianName,
      clinicianRole: routing.clinicianRole,
      isPriority,
      timeShort: formatShort24h(),
    });

    handleUnifiedComplete({
      caseId,
      patientName: cleanName,
      phone: cleanPhone,
      modality,
      category,
      isPriority,
      zone,
      slot,
      transcript,
    });

    setWebConfirmed({
      caseId,
      clinicianName: routing.clinicianName,
      clinicianRole: routing.clinicianRole,
    });
  };

  return (
    <div className="space-y-4">
      {/* Intro & Mode Toggle Bar */}
      <div className="flex flex-col justify-between gap-3 rounded-lg border border-zinc-200 bg-white px-4 py-3.5 sm:px-5 sm:py-4 md:flex-row md:items-center">
        <div>
          <h2 className="text-[15px] font-semibold tracking-tight text-zinc-950">
            Patient Experience Preview
          </h2>
          <p className="mt-0.5 text-[12px] text-zinc-500">
            See exactly how patients book with Kinetix Physio &amp; Rehab. Every booking syncs live to your clinic desk.
          </p>
        </div>

        {/* Clean Toggle Switch */}
        <div
          role="tablist"
          aria-label="Booking channel mode"
          className="flex w-full rounded-md border border-zinc-200 bg-[#FAFAFA] p-1 md:w-auto md:shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={bookingMode === "whatsapp"}
            onClick={() => setBookingMode("whatsapp")}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded px-2 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap sm:px-3 sm:text-[12px] md:flex-initial cursor-pointer ${
              bookingMode === "whatsapp"
                ? "bg-white text-zinc-950 shadow-xs ring-1 ring-zinc-200"
                : "text-zinc-500 hover:text-zinc-900"
            }`}
          >
            <MessageSquare className="h-3.5 w-3.5 shrink-0 text-teal-700" strokeWidth={1.5} />
            <span className="sm:hidden">WhatsApp Chat</span>
            <span className="hidden sm:inline">WhatsApp Booking Chat</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={bookingMode === "web"}
            onClick={() => setBookingMode("web")}
            className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded px-2 py-1.5 text-[11px] font-medium transition-colors whitespace-nowrap sm:px-3 sm:text-[12px] md:flex-initial cursor-pointer ${
              bookingMode === "web"
                ? "bg-white text-zinc-950 shadow-xs ring-1 ring-zinc-200"
                : "text-zinc-500 hover:text-zinc-900"
            }`}
          >
            <Globe className="h-3.5 w-3.5 shrink-0 text-teal-700" strokeWidth={1.5} />
            <span className="sm:hidden">Web Booking</span>
            <span className="hidden sm:inline">Direct Web Booking</span>
          </button>
        </div>
      </div>

      {/* Live Sync Banner when a booking finishes */}
      {lastCompleted && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-emerald-200 bg-emerald-50/70 px-5 py-3">
          <div className="flex items-start gap-2.5">
            <CheckCircle2
              className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700"
              strokeWidth={1.5}
            />
            <div className="text-[12px]">
              <p className="font-semibold text-zinc-950">
                Booking {lastCompleted.caseId} added to your clinic schedule
              </p>
              <p className="text-zinc-600">
                {lastCompleted.patientName} assigned to {lastCompleted.clinicianName} ({lastCompleted.slot}). WhatsApp reminders scheduled automatically.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onViewInDashboard}
            className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-teal-700 px-3.5 text-[12px] font-medium text-white transition-colors hover:bg-teal-800 cursor-pointer"
          >
            View in Clinic Dashboard
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>
      )}

      {/* Content Grid */}
      <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[minmax(0,1fr)_320px]">
        {/* Primary Preview Canvas */}
        <div>
          {bookingMode === "whatsapp" ? (
            <div className="mx-auto max-w-[460px]">
              <WhatsAppPanel
                resetKey={resetKey}
                peekNextCaseId={peekNextCaseId}
                onIntakeComplete={handleUnifiedComplete}
              />
            </div>
          ) : (
            <div className="mx-auto max-w-[680px] overflow-hidden rounded-lg border border-zinc-200 bg-white">
              {/* Minimal Clinic Booking Header */}
              <div className="border-b border-zinc-200 px-4 py-3.5 sm:px-6 sm:py-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-teal-700">
                      Kinetix Physio &amp; Rehab
                    </p>
                    <h3 className="mt-0.5 text-[16px] font-semibold tracking-tight text-zinc-950">
                      Direct Patient Appointment Booking
                    </h3>
                  </div>

                  {!webConfirmed && (
                    <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10.5px] text-zinc-500 sm:text-[11px]">
                      <span
                        className={`rounded px-2 py-0.5 ${
                          webStep === 1
                            ? "bg-zinc-900 text-white"
                            : "bg-zinc-100 text-zinc-600"
                        }`}
                      >
                        1. Visit
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 ${
                          webStep === 2
                            ? "bg-zinc-900 text-white"
                            : "bg-zinc-100 text-zinc-600"
                        }`}
                      >
                        2. Care &amp; Slot
                      </span>
                      <span
                        className={`rounded px-2 py-0.5 ${
                          webStep === 3
                            ? "bg-zinc-900 text-white"
                            : "bg-zinc-100 text-zinc-600"
                        }`}
                      >
                        3. Confirm
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 sm:p-6">
                {webConfirmed ? (
                  <div className="space-y-4">
                    <div className="flex items-start gap-3 rounded-lg border border-emerald-200 bg-emerald-50/60 p-4">
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-emerald-700"
                        strokeWidth={1.5}
                      />
                      <div>
                        <h4 className="text-[15px] font-semibold text-zinc-950">
                          Appointment Confirmed ({webConfirmed.caseId})
                        </h4>
                        <p className="mt-1 text-[12.5px] text-zinc-600">
                          Assigned to{" "}
                          <strong className="font-semibold text-zinc-900">
                            {webConfirmed.clinicianName}
                          </strong>{" "}
                          ({webConfirmed.clinicianRole}) for{" "}
                          <strong className="font-mono font-semibold text-zinc-900">
                            {slot}
                          </strong>
                          . Confirmation and reminders have been queued on WhatsApp.
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={onViewInDashboard}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md bg-teal-700 px-4 text-[12.5px] font-medium text-white transition-colors hover:bg-teal-800 cursor-pointer"
                      >
                        View in Clinic Dashboard
                        <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                      <button
                        type="button"
                        onClick={resetWebBooking}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-4 text-[12.5px] font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                      >
                        <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                        Book Another Visit
                      </button>
                    </div>
                  </div>
                ) : webStep === 1 ? (
                  <div>
                    <p className="text-[13px] font-semibold text-zinc-950">
                      Step 1: Choose Visit Type
                    </p>
                    <p className="mt-0.5 text-[12px] text-zinc-500">
                      Select where you would like to complete your physiotherapy session.
                    </p>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
                      {MODALITY_OPTIONS.map((opt) => {
                        const selected = modality === opt.value;
                        return (
                          <button
                            key={opt.value}
                            type="button"
                            onClick={() => {
                              setModality(opt.value);
                              if (opt.value !== "Home Visit Dispatch") {
                                setZone(undefined);
                              }
                            }}
                            className={`flex flex-col items-start rounded-lg border p-4 text-left transition-colors cursor-pointer ${
                              selected
                                ? "border-teal-700 bg-teal-50/50 ring-1 ring-teal-700"
                                : "border-zinc-200 bg-white hover:border-zinc-300 hover:bg-zinc-50"
                            }`}
                          >
                            <div className="flex h-8 w-8 items-center justify-center rounded-md border border-zinc-200 bg-white text-teal-700">
                              <ModeIcon modality={opt.value} />
                            </div>
                            <p className="mt-3 text-[13px] font-semibold text-zinc-950">
                              {opt.shortLabel}
                            </p>
                            <p className="mt-0.5 text-[11.5px] text-zinc-500">
                              {opt.hint}
                            </p>
                          </button>
                        );
                      })}
                    </div>

                    <div className="mt-6 flex justify-end">
                      <button
                        type="button"
                        disabled={!modality}
                        onClick={() => setWebStep(2)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md bg-teal-700 px-4 text-[12.5px] font-medium text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                      >
                        Continue to Condition &amp; Slot
                        <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                ) : webStep === 2 ? (
                  <div className="space-y-5">
                    <div>
                      <p className="text-[13px] font-semibold text-zinc-950">
                        Step 2: Pick Condition &amp; Slot
                      </p>
                      <p className="mt-0.5 text-[12px] text-zinc-500">
                        Our system automatically matches you with the right specialist.
                      </p>
                    </div>

                    {/* Condition Picker */}
                    <div>
                      <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500">
                        Clinical Condition
                      </p>
                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {CATEGORY_OPTIONS.map((opt) => {
                          const selected = category === opt.value;
                          return (
                            <button
                              key={opt.value}
                              type="button"
                              onClick={() => {
                                setCategory(opt.value);
                                setIsPriority(opt.isPriority);
                              }}
                              className={`flex items-center justify-between rounded-md border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                                selected
                                  ? opt.isPriority
                                    ? "border-rose-500 bg-rose-50/70 ring-1 ring-rose-500"
                                    : "border-teal-700 bg-teal-50/50 ring-1 ring-teal-700"
                                  : "border-zinc-200 bg-white hover:border-zinc-300"
                              }`}
                            >
                              <span className="flex items-center gap-2 text-[12.5px] font-medium text-zinc-900">
                                {opt.isPriority ? (
                                  <ShieldAlert
                                    className="h-4 w-4 text-rose-600"
                                    strokeWidth={1.5}
                                  />
                                ) : (
                                  <Activity
                                    className="h-4 w-4 text-teal-700"
                                    strokeWidth={1.5}
                                  />
                                )}
                                {opt.value}
                              </span>
                              <span
                                className={`text-[10.5px] font-medium ${
                                  opt.isPriority ? "text-rose-700" : "text-zinc-400"
                                }`}
                              >
                                {opt.isPriority ? "Priority" : opt.protocolHint}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Home Visit Area Selector */}
                    {modality === "Home Visit Dispatch" && (
                      <div>
                        <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500">
                          Service Area
                        </p>
                        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                          {LOCALITY_ZONES.map((z) => {
                            const selected = zone === z;
                            return (
                              <button
                                key={z}
                                type="button"
                                onClick={() => setZone(z)}
                                className={`flex items-center gap-1.5 rounded-md border px-3 py-2 text-[12px] font-medium transition-colors cursor-pointer ${
                                  selected
                                    ? "border-teal-700 bg-teal-50/50 text-teal-900 ring-1 ring-teal-700"
                                    : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300"
                                }`}
                              >
                                <MapPin className="h-3.5 w-3.5 text-teal-700" strokeWidth={1.5} />
                                {z}
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Slot Picker */}
                    <div>
                      <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-zinc-500">
                        Available Consultation Windows
                      </p>
                      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                        {AVAILABLE_SLOTS.map((s) => {
                          const selected = slot === s;
                          return (
                            <button
                              key={s}
                              type="button"
                              onClick={() => setSlot(s)}
                              className={`flex items-center justify-center gap-1 rounded-md border px-2 py-2 font-mono text-[10.5px] font-medium tabular-nums transition-colors sm:gap-1.5 sm:px-2.5 sm:text-[11px] cursor-pointer ${
                                selected
                                  ? "border-teal-700 bg-teal-700 text-white"
                                  : "border-zinc-200 bg-white text-zinc-800 hover:border-zinc-300"
                              }`}
                            >
                              <CalendarClock className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                              {s}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => setWebStep(1)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3.5 text-[12px] font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                        Back
                      </button>
                      <button
                        type="button"
                        disabled={!canProceedToStep3}
                        onClick={() => setWebStep(3)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md bg-teal-700 px-4 text-[12.5px] font-medium text-white transition-colors hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                      >
                        Continue to Confirm
                        <ArrowRight className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleWebConfirm} className="space-y-4">
                    <div>
                      <p className="text-[13px] font-semibold text-zinc-950">
                        Step 3: Confirm Your Appointment
                      </p>
                      <p className="mt-0.5 text-[12px] text-zinc-500">
                        Enter patient contact details to receive instant WhatsApp confirmation.
                      </p>
                    </div>

                    <div className="rounded-md border border-zinc-200 bg-[#FAFAFA] p-3.5 text-[12px]">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-medium text-zinc-600">
                          {modality}
                          {zone ? ` • ${zone}` : ""}
                        </span>
                        <span className="font-mono font-semibold text-zinc-950 tabular-nums">
                          {slot}
                        </span>
                      </div>
                      <p className="mt-1 font-semibold text-zinc-900">
                        {category}
                        {isPriority ? " (Priority Escalation)" : ""}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setName(SAMPLE_PATIENT.name);
                        setPhone(SAMPLE_PATIENT.phone);
                        setFormError(null);
                      }}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-zinc-300 bg-zinc-50 px-3 py-2 text-[12px] font-medium text-zinc-800 hover:border-teal-700/40 hover:bg-teal-50/50 cursor-pointer"
                    >
                      <UserPlus className="h-3.5 w-3.5 text-teal-700" strokeWidth={1.5} />
                      Autofill Sample Patient ({SAMPLE_PATIENT.name})
                    </button>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="web-patient-name"
                          className="mb-1 block text-[11px] font-medium text-zinc-600"
                        >
                          Patient Full Name
                        </label>
                        <input
                          id="web-patient-name"
                          type="text"
                          value={name}
                          onChange={(e) => {
                            setName(e.target.value);
                            if (formError) setFormError(null);
                          }}
                          placeholder="Full name"
                          className="h-9 w-full rounded-md border border-zinc-200 bg-[#FAFAFA] px-3 text-[12.5px] text-zinc-950 placeholder:text-zinc-400 focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="web-patient-phone"
                          className="mb-1 block text-[11px] font-medium text-zinc-600"
                        >
                          WhatsApp Number
                        </label>
                        <input
                          id="web-patient-phone"
                          type="tel"
                          value={phone}
                          onChange={(e) => {
                            setPhone(e.target.value);
                            if (formError) setFormError(null);
                          }}
                          placeholder="+91 00000 00000"
                          className="h-9 w-full rounded-md border border-zinc-200 bg-[#FAFAFA] px-3 font-mono text-[12.5px] text-zinc-950 tabular-nums placeholder:text-zinc-400 focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700"
                        />
                      </div>
                    </div>

                    {formError && (
                      <p className="text-[11.5px] font-medium text-rose-700">
                        {formError}
                      </p>
                    )}

                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={() => setWebStep(2)}
                        className="inline-flex h-9 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3.5 text-[12px] font-medium text-zinc-700 hover:bg-zinc-50 cursor-pointer"
                      >
                        <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.5} />
                        Back
                      </button>
                      <button
                        type="submit"
                        className="inline-flex h-9 items-center gap-1.5 rounded-md bg-teal-700 px-5 text-[12.5px] font-medium text-white transition-colors hover:bg-teal-800 cursor-pointer"
                      >
                        Confirm Appointment
                        <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} />
                      </button>
                    </div>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Side Summary Guide for Clinic Founders */}
        <aside className="rounded-lg border border-zinc-200 bg-white p-4">
          <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
            What Happens Automatically
          </p>
          <ol className="mt-3 space-y-3 text-[12px]">
            <li className="flex gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-50 font-mono text-[10.5px] font-semibold text-teal-800 ring-1 ring-teal-200/80">
                1
              </span>
              <div>
                <p className="font-semibold text-zinc-900">
                  Right Specialist Assigned
                </p>
                <p className="mt-0.5 text-[11.5px] leading-snug text-zinc-500">
                  Post-surgical cases are prioritized to Dr. Ananya Sen; home visits go to your mobile fleet lead automatically.
                </p>
              </div>
            </li>

            <li className="flex gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-50 font-mono text-[10.5px] font-semibold text-teal-800 ring-1 ring-teal-200/80">
                2
              </span>
              <div>
                <p className="font-semibold text-zinc-900">
                  Live Schedule &amp; Revenue Updated
                </p>
                <p className="mt-0.5 text-[11.5px] leading-snug text-zinc-500">
                  The booking instantly appears in Live Operations, Therapist Dispatch, and Patient Roster with zero manual entry.
                </p>
              </div>
            </li>

            <li className="flex gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-teal-50 font-mono text-[10.5px] font-semibold text-teal-800 ring-1 ring-teal-200/80">
                3
              </span>
              <div>
                <p className="font-semibold text-zinc-900">
                  WhatsApp Reminders Queued
                </p>
                <p className="mt-0.5 text-[11.5px] leading-snug text-zinc-500">
                  Booking confirmation, 24h reminder, and follow-up check-ins are sent automatically to cut missed appointments.
                </p>
              </div>
            </li>
          </ol>

          <button
            type="button"
            onClick={onViewInDashboard}
            className="mt-4 flex h-8 w-full items-center justify-center gap-1.5 rounded-md border border-zinc-200 bg-[#FAFAFA] text-[12px] font-medium text-zinc-800 transition-colors hover:border-teal-700/40 hover:bg-teal-50/50 hover:text-teal-900 cursor-pointer"
          >
            View in Clinic Dashboard
            <ArrowRight className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </aside>
      </div>
    </div>
  );
}
