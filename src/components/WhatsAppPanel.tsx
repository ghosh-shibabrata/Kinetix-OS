"use client";

import { useEffect, useRef, useState } from "react";
import {
  Activity,
  Building2,
  CalendarClock,
  CheckCheck,
  CheckCircle2,
  Home,
  Laptop,
  MapPin,
  RotateCcw,
  Send,
  ShieldAlert,
  UserPlus,
} from "lucide-react";
import {
  AVAILABLE_SLOTS,
  CATEGORY_OPTIONS,
  LOCALITY_ZONES,
  MODALITY_OPTIONS,
  SAMPLE_PATIENT,
  formatShort24h,
  resolveClinicianRouting,
} from "@/data/seed";
import type {
  BookingConfirmation,
  ChatTranscriptItem,
  ClinicalCategory,
  LocalityZone,
  SimulatorStep,
  VisitModality,
} from "@/types/kinetix";

export interface CompletedIntakePayload {
  caseId: string;
  patientName: string;
  phone: string;
  modality: VisitModality;
  category: ClinicalCategory;
  isPriority: boolean;
  zone?: LocalityZone;
  slot: string;
  transcript: ChatTranscriptItem[];
}

interface WhatsAppPanelProps {
  resetKey: number;
  peekNextCaseId: () => string;
  onIntakeComplete: (payload: CompletedIntakePayload) => void;
}

function makeInitialMessages(timestamp = "09:41"): ChatTranscriptItem[] {
  return [
    {
      id: "sys-init-1",
      sender: "system",
      text: "Welcome to Kinetix Physio & Rehab. Select your preferred care modality to initiate clinical intake.",
      timestamp,
    },
  ];
}

function ModalityIcon({ modality }: { modality: VisitModality }) {
  if (modality === "Home Visit Dispatch") {
    return <Home className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />;
  }
  if (modality === "Online Tele-Rehab") {
    return <Laptop className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />;
  }
  return <Building2 className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />;
}

export function WhatsAppPanel({
  resetKey,
  peekNextCaseId,
  onIntakeComplete,
}: WhatsAppPanelProps) {
  const [step, setStep] = useState<SimulatorStep>(1);
  const [messages, setMessages] = useState<ChatTranscriptItem[]>(() =>
    makeInitialMessages()
  );
  const [isTyping, setIsTyping] = useState(false);

  const [modality, setModality] = useState<VisitModality | null>(null);
  const [category, setCategory] = useState<ClinicalCategory | null>(null);
  const [isPriority, setIsPriority] = useState(false);
  const [zone, setZone] = useState<LocalityZone | undefined>(undefined);
  const [slot, setSlot] = useState<string | null>(null);

  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const timersRef = useRef<number[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const counterRef = useRef(1);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const nextId = (prefix: string) => {
    counterRef.current += 1;
    return `${prefix}-${counterRef.current}`;
  };

  const resetChat = () => {
    clearTimers();
    setIsTyping(false);
    setStep(1);
    setModality(null);
    setCategory(null);
    setIsPriority(false);
    setZone(undefined);
    setSlot(null);
    setPatientName("");
    setPatientPhone("");
    setValidationError(null);
    setMessages(makeInitialMessages(formatShort24h()));
  };

  useEffect(() => {
    clearTimers();
    setIsTyping(false);
    setStep(1);
    setModality(null);
    setCategory(null);
    setIsPriority(false);
    setZone(undefined);
    setSlot(null);
    setPatientName("");
    setPatientPhone("");
    setValidationError(null);
    setMessages(makeInitialMessages(formatShort24h()));
    return clearTimers;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  useEffect(() => {
    return clearTimers;
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: "smooth" });
  }, [messages, isTyping, step]);

  const queueReply = (
    reply: ChatTranscriptItem,
    nextStep: SimulatorStep,
    callback?: () => void
  ) => {
    setIsTyping(true);
    const id = window.setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [...prev, reply]);
      setStep(nextStep);
      callback?.();
    }, 360);
    timersRef.current.push(id);
  };

  const handleSelectModality = (value: VisitModality) => {
    if (isTyping || step !== 1) return;
    setModality(value);
    setMessages((prev) => [
      ...prev,
      {
        id: nextId("pt"),
        sender: "patient",
        text: value,
        timestamp: formatShort24h(),
      },
    ]);

    queueReply(
      {
        id: nextId("sys"),
        sender: "system",
        text: `Care modality set to ${value}. Select the clinical category for automated triage routing.`,
        timestamp: formatShort24h(),
      },
      2
    );
  };

  const handleSelectCategory = (
    value: ClinicalCategory,
    priorityFlag: boolean
  ) => {
    if (isTyping || step !== 2) return;
    setCategory(value);
    setIsPriority(priorityFlag);
    setMessages((prev) => [
      ...prev,
      {
        id: nextId("pt"),
        sender: "patient",
        text: priorityFlag ? `${value} (Priority)` : value,
        timestamp: formatShort24h(),
      },
    ]);

    if (modality === "Home Visit Dispatch") {
      queueReply(
        {
          id: nextId("sys"),
          sender: "system",
          text: priorityFlag
            ? "Post-surgical priority flagged (SLA < 2 min). Select locality for fleet dispatch."
            : "Select your locality for mobile physiotherapist assignment.",
          timestamp: formatShort24h(),
        },
        3
      );
    } else {
      queueReply(
        {
          id: nextId("sys"),
          sender: "system",
          text: priorityFlag
            ? "Post-surgical priority flagged (SLA < 2 min). Choose the earliest consultation window."
            : "Select an available consultation window from the live calendar ledger.",
          timestamp: formatShort24h(),
        },
        4
      );
    }
  };

  const handleSelectZone = (selectedZone: LocalityZone) => {
    if (isTyping || step !== 3) return;
    setZone(selectedZone);
    setMessages((prev) => [
      ...prev,
      {
        id: nextId("pt"),
        sender: "patient",
        text: selectedZone,
        timestamp: formatShort24h(),
      },
    ]);

    queueReply(
      {
        id: nextId("sys"),
        sender: "system",
        text: `Fleet coverage verified for ${selectedZone}. Select a preferred consultation window.`,
        timestamp: formatShort24h(),
      },
      4
    );
  };

  const handleSelectSlot = (selectedSlot: string) => {
    if (isTyping || step !== 4) return;
    setSlot(selectedSlot);
    setMessages((prev) => [
      ...prev,
      {
        id: nextId("pt"),
        sender: "patient",
        text: selectedSlot,
        timestamp: formatShort24h(),
      },
    ]);

    queueReply(
      {
        id: nextId("sys"),
        sender: "system",
        text: "Provide patient name and mobile number to lock the slot and trigger clinician dispatch.",
        timestamp: formatShort24h(),
      },
      5
    );
  };

  const handlePopulateSample = () => {
    setPatientName(SAMPLE_PATIENT.name);
    setPatientPhone(SAMPLE_PATIENT.phone);
    setValidationError(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isTyping || step !== 5 || !modality || !category || !slot) return;

    const cleanName = patientName.trim();
    const cleanPhone = patientPhone.trim();

    if (cleanName.length < 2) {
      setValidationError("Enter a valid patient full name.");
      return;
    }
    if (cleanPhone.replace(/\D/g, "").length < 8) {
      setValidationError("Enter a valid contact phone number.");
      return;
    }

    setValidationError(null);
    const caseId = peekNextCaseId();
    const routing = resolveClinicianRouting(modality, category);

    const patientEntry: ChatTranscriptItem = {
      id: nextId("pt"),
      sender: "patient",
      text: `${cleanName}\n${cleanPhone}`,
      timestamp: formatShort24h(),
    };

    const confirmation: BookingConfirmation = {
      caseId,
      patientName: cleanName,
      modality,
      category,
      isPriority,
      zone,
      slot,
      clinicianName: routing.clinicianName,
      clinicianRole: routing.clinicianRole,
      protocolNote: isPriority
        ? "Critical post-surgical escalation dispatched (SLA < 2 min)."
        : "Automated onboarding checklist queued for patient delivery.",
      prepInstruction:
        modality === "Home Visit Dispatch"
          ? "Maintain clear 2m x 2m floor area and keep surgical/imaging summary ready."
          : modality === "Online Tele-Rehab"
            ? "Position camera to capture full joint range. Secure video link sends 30 min prior."
            : "Report 10 minutes early to Main Hospital Wing reception with prior imaging reports.",
    };

    const systemConfirm: ChatTranscriptItem = {
      id: nextId("sys"),
      sender: "system",
      text: `Booking confirmed for ${cleanName}. Your appointment ${caseId} is now saved with our clinic desk.`,
      timestamp: formatShort24h(),
      confirmation,
    };

    const updatedTranscript = [...messages, patientEntry];
    setMessages(updatedTranscript);

    queueReply(systemConfirm, 6, () => {
      onIntakeComplete({
        caseId,
        patientName: cleanName,
        phone: cleanPhone,
        modality,
        category,
        isPriority,
        zone,
        slot,
        transcript: [...updatedTranscript, systemConfirm],
      });
    });
  };

  const totalSteps = modality === "Home Visit Dispatch" ? 5 : 4;
  const activeDisplayStep =
    step === 6
      ? totalSteps
      : step === 5
        ? totalSteps
        : step === 4
          ? modality === "Home Visit Dispatch"
            ? 4
            : 3
          : step === 3
            ? 3
            : step === 2
              ? 2
              : 1;
  const progressPct =
    step === 6 ? 100 : Math.min(90, Math.round((activeDisplayStep / totalSteps) * 100));

  return (
    <aside
      aria-label="WhatsApp Cloud API Live Patient Intake Simulator"
      className="flex flex-col overflow-hidden rounded-lg border border-zinc-200 bg-white lg:sticky lg:top-[72px]"
    >
      {/* Header */}
      <div className="flex items-center justify-between gap-2 border-b border-zinc-200 px-3.5 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-600" />
          <span className="truncate text-[12px] font-semibold tracking-tight text-zinc-900">
            WhatsApp Intake Simulator
          </span>
        </div>
        <button
          type="button"
          onClick={resetChat}
          title="Restart simulator flow"
          aria-label="Restart simulator flow"
          className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
        </button>
      </div>

      {/* Metadata & Progress */}
      <div className="border-b border-zinc-100 bg-[#FAFAFA] px-3.5 py-2">
        <div className="flex items-center justify-between text-[10.5px] font-medium text-zinc-500">
          <span className="font-mono">WHATSAPP CHANNEL</span>
          <span className="font-mono tabular-nums">
            {step === 6 ? "COMPLETE" : `STEP ${activeDisplayStep}/${totalSteps}`}
          </span>
        </div>
        <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-zinc-200">
          <div
            className="h-full rounded-full bg-teal-700 transition-all duration-300 ease-out"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Transcript Surface */}
      <div
        ref={scrollRef}
        className="clinical-scroll h-[410px] overflow-y-auto bg-[#FAFAFA] p-3 sm:h-[480px] sm:p-3.5 lg:h-[520px]"
      >
        <div className="flex flex-col gap-2.5">
          {messages.map((msg) => {
            const isSystem = msg.sender === "system";
            return (
              <div
                key={msg.id}
                className={`flex ${isSystem ? "justify-start" : "justify-end"}`}
              >
                <div
                  className={`max-w-[92%] rounded-lg border px-3 py-2 text-[12px] leading-[1.45] ${
                    isSystem
                      ? "border-zinc-200 bg-white text-zinc-800"
                      : "border-teal-700/20 bg-teal-50/80 text-zinc-950"
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.text}</p>

                  {msg.confirmation && (
                    <div className="mt-2.5 overflow-hidden rounded-md border border-zinc-200 bg-[#FAFAFA]">
                      <div className="flex items-center justify-between border-b border-zinc-200 bg-zinc-900 px-2.5 py-1.5 text-white">
                        <span className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold uppercase tracking-wide">
                          <CheckCircle2
                            className="h-3.5 w-3.5 text-emerald-400"
                            strokeWidth={1.5}
                          />
                          Booking Confirmed
                        </span>
                        <span className="font-mono text-[10.5px] font-medium tabular-nums text-zinc-200">
                          {msg.confirmation.caseId}
                        </span>
                      </div>

                      <div className="space-y-2 p-2.5 text-[11.5px]">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-zinc-500">Modality</span>
                          <span className="inline-flex items-center gap-1 font-medium text-zinc-900">
                            <ModalityIcon modality={msg.confirmation.modality} />
                            {msg.confirmation.modality}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-zinc-500">Category</span>
                          <span className="inline-flex items-center gap-1.5 font-medium text-zinc-900">
                            {msg.confirmation.category}
                            {msg.confirmation.isPriority && (
                              <span className="rounded bg-rose-50 px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide text-rose-700 ring-1 ring-rose-200/80">
                                Priority
                              </span>
                            )}
                          </span>
                        </div>

                        {msg.confirmation.zone && (
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-zinc-500">Dispatch Zone</span>
                            <span className="font-medium text-zinc-900">
                              {msg.confirmation.zone}
                            </span>
                          </div>
                        )}

                        <div className="flex items-center justify-between gap-2">
                          <span className="text-zinc-500">Confirmed Slot</span>
                          <span className="font-mono text-[11px] font-medium text-zinc-950 tabular-nums">
                            {msg.confirmation.slot}
                          </span>
                        </div>

                        <div className="rounded border border-zinc-200 bg-white p-2">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-teal-700">
                            Assigned Specialist
                          </p>
                          <p className="mt-0.5 text-[12px] font-semibold text-zinc-950">
                            {msg.confirmation.clinicianName}
                            <span className="ml-1.5 font-normal text-zinc-500">
                              &bull; {msg.confirmation.clinicianRole}
                            </span>
                          </p>
                          <p className="mt-1 text-[10.5px] leading-snug text-zinc-500">
                            {msg.confirmation.prepInstruction}
                          </p>
                        </div>

                        <div className="flex items-start gap-1.5 rounded border border-emerald-200/80 bg-emerald-50/70 px-2 py-1.5 text-[10.5px] font-medium text-emerald-800">
                          <CheckCircle2
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-700"
                            strokeWidth={1.5}
                          />
                          <span>
                            Automated 24h and 2h WhatsApp reminders scheduled.
                          </span>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="mt-1 flex items-center justify-end gap-1 font-mono text-[9.5px] text-zinc-400 tabular-nums">
                    <span>{msg.timestamp}</span>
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

          {isTyping && (
            <div className="flex justify-start">
              <div
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-200 bg-white px-3 py-2"
                aria-label="System preparing response"
              >
                <span className="sim-dot h-1.5 w-1.5 rounded-full bg-zinc-400" />
                <span className="sim-dot h-1.5 w-1.5 rounded-full bg-zinc-400" />
                <span className="sim-dot h-1.5 w-1.5 rounded-full bg-zinc-400" />
              </div>
            </div>
          )}

          {/* Step 1: Care Modality */}
          {!isTyping && step === 1 && (
            <div className="mt-1 space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
                Select Care Modality
              </p>
              {MODALITY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelectModality(opt.value)}
                  className="flex w-full flex-wrap items-center justify-between gap-x-2 gap-y-0.5 rounded-md border border-zinc-200 bg-white px-3 py-2 text-left transition-colors hover:border-teal-700 hover:bg-teal-50/40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal-700 cursor-pointer"
                >
                  <span className="flex items-center gap-2 text-[12px] font-medium text-zinc-900">
                    <span className="text-teal-700">
                      <ModalityIcon modality={opt.value} />
                    </span>
                    {opt.shortLabel}
                  </span>
                  <span className="text-[10.5px] text-zinc-400">{opt.hint}</span>
                </button>
              ))}
            </div>
          )}

          {/* Step 2: Clinical Category */}
          {!isTyping && step === 2 && (
            <div className="mt-1 space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
                Select Clinical Category
              </p>
              {CATEGORY_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelectCategory(opt.value, opt.isPriority)}
                  className={`flex w-full items-center justify-between rounded-md border bg-white px-3 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-1 cursor-pointer ${
                    opt.isPriority
                      ? "border-rose-200 hover:border-rose-400 hover:bg-rose-50/50 focus-visible:ring-rose-600"
                      : "border-zinc-200 hover:border-teal-700 hover:bg-teal-50/40 focus-visible:ring-teal-700"
                  }`}
                >
                  <span className="flex items-center gap-2 text-[12px] font-medium text-zinc-900">
                    {opt.isPriority ? (
                      <ShieldAlert
                        className="h-3.5 w-3.5 text-rose-600"
                        strokeWidth={1.5}
                      />
                    ) : (
                      <Activity
                        className="h-3.5 w-3.5 text-teal-700"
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
                    {opt.protocolHint}
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Step 3: Home Visit Locality */}
          {!isTyping && step === 3 && (
            <div className="mt-1 space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
                Select Dispatch Locality
              </p>
              {LOCALITY_ZONES.map((z) => (
                <button
                  key={z}
                  type="button"
                  onClick={() => handleSelectZone(z)}
                  className="flex w-full items-center gap-2 rounded-md border border-zinc-200 bg-white px-3 py-2 text-left text-[12px] font-medium text-zinc-900 transition-colors hover:border-teal-700 hover:bg-teal-50/40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal-700 cursor-pointer"
                >
                  <MapPin className="h-3.5 w-3.5 text-teal-700" strokeWidth={1.5} />
                  {z}
                </button>
              ))}
            </div>
          )}

          {/* Step 4: Available Slot */}
          {!isTyping && step === 4 && (
            <div className="mt-1 space-y-1.5">
              <p className="text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
                Select Available Slot
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {AVAILABLE_SLOTS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => handleSelectSlot(s)}
                    className="flex items-center justify-center gap-1 rounded-md border border-zinc-200 bg-white px-2 py-2 font-mono text-[10.5px] font-medium text-zinc-900 tabular-nums transition-colors hover:border-teal-700 hover:bg-teal-50/40 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-teal-700 sm:gap-1.5 sm:px-2.5 sm:text-[11px] cursor-pointer"
                  >
                    <CalendarClock
                      className="h-3.5 w-3.5 shrink-0 text-teal-700"
                      strokeWidth={1.5}
                    />
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Step 5: Patient Details */}
          {!isTyping && step === 5 && (
            <form
              onSubmit={handleSubmit}
              className="mt-1 rounded-md border border-zinc-200 bg-white p-3"
            >
              <button
                type="button"
                onClick={handlePopulateSample}
                className="mb-3 flex w-full items-center justify-center gap-1.5 rounded-md border border-zinc-300 bg-zinc-50 px-2.5 py-1.5 text-[11.5px] font-medium text-zinc-800 transition-colors hover:border-teal-700/40 hover:bg-teal-50/60 hover:text-teal-900 cursor-pointer"
              >
                <UserPlus className="h-3.5 w-3.5 text-teal-700" strokeWidth={1.5} />
                Populate Sample Patient ({SAMPLE_PATIENT.name})
              </button>

              <div className="space-y-2">
                <div>
                  <label
                    htmlFor="sim-patient-name"
                    className="mb-1 block text-[10.5px] font-medium text-zinc-500"
                  >
                    Patient Full Name
                  </label>
                  <input
                    id="sim-patient-name"
                    type="text"
                    value={patientName}
                    onChange={(e) => {
                      setPatientName(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    placeholder="Enter full name"
                    className="h-8 w-full rounded-md border border-zinc-200 bg-[#FAFAFA] px-2.5 text-[12px] text-zinc-950 placeholder:text-zinc-400 focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700"
                  />
                </div>
                <div>
                  <label
                    htmlFor="sim-patient-phone"
                    className="mb-1 block text-[10.5px] font-medium text-zinc-500"
                  >
                    WhatsApp Phone Number
                  </label>
                  <input
                    id="sim-patient-phone"
                    type="tel"
                    value={patientPhone}
                    onChange={(e) => {
                      setPatientPhone(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    placeholder="+91 00000 00000"
                    className="h-8 w-full rounded-md border border-zinc-200 bg-[#FAFAFA] px-2.5 font-mono text-[12px] text-zinc-950 tabular-nums placeholder:text-zinc-400 focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700"
                  />
                </div>
              </div>

              {validationError && (
                <p className="mt-2 text-[11px] font-medium text-rose-700">
                  {validationError}
                </p>
              )}

              <button
                type="submit"
                className="mt-3 flex h-8 w-full items-center justify-center gap-1.5 rounded-md bg-teal-700 px-3 text-[12px] font-medium text-white transition-colors hover:bg-teal-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-700 focus-visible:ring-offset-1 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" strokeWidth={1.5} />
                Confirm Clinical Booking
              </button>
            </form>
          )}

          {/* Step 6: Initiate Another */}
          {!isTyping && step === 6 && (
            <div className="pt-1 flex justify-center">
              <button
                type="button"
                onClick={resetChat}
                className="inline-flex items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-1.5 text-[11.5px] font-medium text-zinc-700 transition-colors hover:border-teal-700/40 hover:text-teal-800 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                Initiate New Intake Flow
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Footer status bar */}
      <div className="flex items-center justify-between border-t border-zinc-200 bg-white px-3.5 py-2 text-[10.5px] text-zinc-400">
        <span>Kinetix Physio &amp; Rehab</span>
        <span>Encrypted WhatsApp</span>
      </div>
    </aside>
  );
}
