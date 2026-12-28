"use client";

import { useEffect, useState } from "react";
import {
  Camera,
  CameraOff,
  Check,
  Copy,
  Lock,
  Mic,
  MicOff,
  MonitorUp,
  PhoneOff,
  Send,
  User,
  Video,
  X,
} from "lucide-react";
import type { IntakeCase, RecoveryPoint, SoapNoteEntry } from "@/types/kinetix";

interface OnlineSessionModalProps {
  activeCase: IntakeCase | null;
  onClose: () => void;
  onSendVideoLink: (intake: IntakeCase) => void;
  onSaveSessionNote: (
    caseId: string,
    note: Omit<SoapNoteEntry, "id" | "dateLabel" | "clinicianName">,
    point: Omit<RecoveryPoint, "sessionLabel" | "dateLabel">
  ) => void;
  onEndSession: (intake: IntakeCase, durationLabel: string) => void;
}

function getInitials(fullName: string): string {
  return fullName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? "")
    .join("");
}

function formatTimer(seconds: number): string {
  const m = String(Math.floor(seconds / 60)).padStart(2, "0");
  const s = String(seconds % 60).padStart(2, "0");
  return `${m}:${s}`;
}

export function OnlineSessionModal({
  activeCase,
  onClose,
  onSendVideoLink,
  onSaveSessionNote,
  onEndSession,
}: OnlineSessionModalProps) {
  const [elapsedSec, setElapsedSec] = useState(0);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);
  const [sharingScreen, setSharingScreen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [quickPain, setQuickPain] = useState(4);
  const [quickRom, setQuickRom] = useState(95);
  const [quickNote, setQuickNote] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    if (!activeCase) return;
    setElapsedSec(0);
    setMicOn(true);
    setCamOn(true);
    setSharingScreen(false);
    setCopiedLink(false);
    setSavedNotice(false);
    setQuickNote("");
    const last = activeCase.recoveryTrend[activeCase.recoveryTrend.length - 1];
    if (last) {
      setQuickPain(Math.max(0, last.painVas - 1));
      setQuickRom(last.romDeg + 5);
    } else {
      setQuickPain(4);
      setQuickRom(90);
    }

    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);

    const onEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onEsc);

    return () => {
      window.clearInterval(timer);
      window.removeEventListener("keydown", onEsc);
    };
  }, [activeCase?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!activeCase) return null;

  const meetingUrl = `https://meet.kinetix.local/session/${activeCase.id}`;
  const durationLabel = formatTimer(elapsedSec);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(meetingUrl);
    } catch {
      // Clipboard may be restricted in non-HTTPS environments
    }
    setCopiedLink(true);
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  const handleSaveLiveNote = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSessionNote(
      activeCase.id,
      {
        painVas: quickPain,
        romDeg: quickRom,
        subjective:
          quickNote.trim() ||
          "Completed guided video session with good form and posture.",
        objective: `Observed online movement check: ROM approx. ${quickRom} deg, pain ${quickPain}/10.`,
        assessment: "Patient tolerating tele-rehab progression safely.",
        plan: "Repeat assigned routine daily and verify form in next check-in.",
      },
      { painVas: quickPain, romDeg: quickRom }
    );
    setQuickNote("");
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="online-session-title"
    >
      <button
        type="button"
        aria-label="Close online session"
        onClick={onClose}
        className="fixed inset-0 bg-zinc-950/65 backdrop-blur-[2px] cursor-pointer"
      />

      <div className="relative z-10 flex max-h-[94vh] w-full max-w-5xl flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-2xl">
        {/* Top Session Header */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-teal-700 text-white">
              <Video className="h-4 w-4" strokeWidth={1.5} />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2
                  id="online-session-title"
                  className="truncate text-[14px] font-semibold tracking-tight text-zinc-950"
                >
                  Online Tele-Rehab &bull; {activeCase.patientName}
                </h2>
                <span className="rounded bg-zinc-100 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-zinc-700 tabular-nums">
                  {activeCase.id}
                </span>
                <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 ring-1 ring-emerald-200/80">
                  <Lock className="h-2.5 w-2.5" strokeWidth={1.75} />
                  Encrypted Room
                </span>
              </div>
              <p className="mt-0.5 text-[11px] text-zinc-500">
                {activeCase.conditionProtocol} &bull; {activeCase.clinicianName} &bull;{" "}
                <span className="font-mono tabular-nums">{durationLabel}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-[#FAFAFA] px-2.5 text-[11.5px] font-medium text-zinc-700 hover:bg-zinc-100 cursor-pointer"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-700" strokeWidth={1.5} />
                  Copied Link
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-zinc-500" strokeWidth={1.5} />
                  Copy Link
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Minimize window"
              className="rounded-md p-1.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800 cursor-pointer"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>

        {/* Main Body: Video Stage + Live Clinical Note Sidebar */}
        <div className="grid flex-1 grid-cols-1 overflow-y-auto lg:grid-cols-[minmax(0,1fr)_310px]">
          {/* Video Stage */}
          <div className="flex flex-col bg-zinc-950 p-4">
            <div className="relative flex min-h-[250px] flex-1 flex-col items-center justify-center gap-4 overflow-hidden rounded-lg border border-zinc-800 bg-zinc-900 p-4 sm:min-h-[360px] sm:p-6">
              {/* Top Overlay Badge */}
              <div className="self-start rounded bg-zinc-950/75 px-2.5 py-1 text-[10.5px] font-medium text-zinc-200 ring-1 ring-white/10 sm:absolute sm:left-3.5 sm:top-3.5 sm:text-[11px] flex items-center gap-2">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                Live Patient Feed &bull; HD Audio
              </div>

              {sharingScreen ? (
                <div className="w-full max-w-md rounded-lg border border-teal-500/40 bg-zinc-950/90 p-5 text-center">
                  <MonitorUp
                    className="mx-auto h-7 w-7 text-teal-400"
                    strokeWidth={1.5}
                  />
                  <p className="mt-2 text-[13px] font-semibold text-white">
                    Sharing Guided Exercise Screen
                  </p>
                  <p className="mt-1 text-[11.5px] text-zinc-400">
                    Showing posture checklist and rep counter for{" "}
                    {activeCase.conditionProtocol}
                  </p>
                </div>
              ) : (
                <div className="flex flex-col items-center text-center">
                  <div className="flex h-20 w-20 items-center justify-center rounded-full border border-teal-400/40 bg-teal-950/70 font-mono text-2xl font-semibold text-teal-200">
                    {getInitials(activeCase.patientName)}
                  </div>
                  <p className="mt-3 text-[15px] font-semibold text-white">
                    {activeCase.patientName}
                  </p>
                  <p className="mt-0.5 text-[12px] text-zinc-400">
                    Connected from patient link &bull; {activeCase.conditionProtocol}
                  </p>
                  <div className="mt-3 flex items-center gap-1" aria-hidden="true">
                    <span className="h-2 w-0.5 animate-pulse rounded bg-emerald-400" />
                    <span className="h-3.5 w-0.5 animate-pulse rounded bg-emerald-400" />
                    <span className="h-2.5 w-0.5 animate-pulse rounded bg-emerald-400" />
                    <span className="h-1.5 w-0.5 animate-pulse rounded bg-emerald-400" />
                  </div>
                </div>
              )}

              {/* Clinician Self-View PiP */}
              <div className="flex w-full items-center gap-2.5 rounded-md border border-zinc-700 bg-zinc-950/90 px-3 py-2 text-left shadow-lg sm:absolute sm:bottom-3.5 sm:right-3.5 sm:w-44">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded bg-zinc-800 text-zinc-200">
                  {camOn ? (
                    <span className="font-mono text-[11px] font-semibold">
                      {activeCase.clinicianInitials}
                    </span>
                  ) : (
                    <User className="h-4 w-4 text-zinc-500" strokeWidth={1.5} />
                  )}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-[11px] font-semibold text-white">
                    {activeCase.clinicianName}
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    {camOn ? "Camera On" : "Camera Off"} &bull;{" "}
                    {micOn ? "Mic On" : "Muted"}
                  </p>
                </div>
              </div>
            </div>

            {/* Bottom Call Control Bar */}
            <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setMicOn((prev) => !prev)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-[12px] font-medium transition-colors cursor-pointer ${
                  micOn
                    ? "border-zinc-700 bg-zinc-800 text-white hover:bg-zinc-700"
                    : "border-rose-500/60 bg-rose-600/20 text-rose-200 hover:bg-rose-600/30"
                }`}
              >
                {micOn ? (
                  <Mic className="h-4 w-4" strokeWidth={1.5} />
                ) : (
                  <MicOff className="h-4 w-4" strokeWidth={1.5} />
                )}
                {micOn ? "Mute" : "Unmute"}
              </button>

              <button
                type="button"
                onClick={() => setCamOn((prev) => !prev)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-[12px] font-medium transition-colors cursor-pointer ${
                  camOn
                    ? "border-zinc-700 bg-zinc-800 text-white hover:bg-zinc-700"
                    : "border-rose-500/60 bg-rose-600/20 text-rose-200 hover:bg-rose-600/30"
                }`}
              >
                {camOn ? (
                  <Camera className="h-4 w-4" strokeWidth={1.5} />
                ) : (
                  <CameraOff className="h-4 w-4" strokeWidth={1.5} />
                )}
                {camOn ? "Stop Video" : "Start Video"}
              </button>

              <button
                type="button"
                onClick={() => setSharingScreen((prev) => !prev)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-[12px] font-medium transition-colors cursor-pointer ${
                  sharingScreen
                    ? "border-teal-500 bg-teal-700 text-white"
                    : "border-zinc-700 bg-zinc-800 text-white hover:bg-zinc-700"
                }`}
              >
                <MonitorUp className="h-4 w-4" strokeWidth={1.5} />
                {sharingScreen ? "Stop Share" : "Share Exercise"}
              </button>

              <button
                type="button"
                onClick={() => onSendVideoLink(activeCase)}
                className="inline-flex h-9 items-center gap-1.5 rounded-md border border-teal-600/50 bg-teal-950/60 px-3 text-[12px] font-medium text-teal-200 hover:bg-teal-900/70 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" strokeWidth={1.5} />
                Send Link on WhatsApp
              </button>

              <button
                type="button"
                onClick={() => onEndSession(activeCase, durationLabel)}
                className="inline-flex h-9 items-center gap-1.5 rounded-md bg-rose-700 px-3.5 text-[12px] font-medium text-white hover:bg-rose-800 cursor-pointer"
              >
                <PhoneOff className="h-4 w-4" strokeWidth={1.5} />
                End Session
              </button>
            </div>
          </div>

          {/* Right Clinical Side Panel inside Video Room */}
          <div className="flex flex-col gap-4 border-t border-zinc-200 bg-white p-4 lg:border-l lg:border-t-0">
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-zinc-500">
                Current Clinical Baseline
              </p>
              <dl className="mt-2 grid grid-cols-2 gap-2 text-[11.5px]">
                <div className="rounded-md border border-zinc-200 bg-[#FAFAFA] p-2">
                  <dt className="text-[10px] text-zinc-500">Pain Score</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-zinc-950 tabular-nums">
                    {activeCase.painScore}
                  </dd>
                </div>
                <div className="rounded-md border border-zinc-200 bg-[#FAFAFA] p-2">
                  <dt className="text-[10px] text-zinc-500">Mobility</dt>
                  <dd className="mt-0.5 font-mono font-semibold text-zinc-950 tabular-nums">
                    {activeCase.mobilityScore}
                  </dd>
                </div>
              </dl>
            </div>

            <form
              onSubmit={handleSaveLiveNote}
              className="flex flex-1 flex-col gap-3 rounded-lg border border-zinc-200 bg-[#FAFAFA] p-3.5"
            >
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-zinc-600">
                Quick Live Session Note
              </p>

              <div>
                <label
                  htmlFor="live-vas"
                  className="mb-1 flex justify-between text-[11px] font-medium text-zinc-700"
                >
                  <span>Pain (VAS)</span>
                  <span className="font-mono font-semibold text-rose-700">
                    {quickPain}/10
                  </span>
                </label>
                <input
                  id="live-vas"
                  type="range"
                  min={0}
                  max={10}
                  value={quickPain}
                  onChange={(e) => setQuickPain(Number(e.target.value))}
                  className="w-full accent-teal-700"
                />
              </div>

              <div>
                <label
                  htmlFor="live-rom"
                  className="mb-1 block text-[11px] font-medium text-zinc-700"
                >
                  Observed ROM (deg)
                </label>
                <input
                  id="live-rom"
                  type="number"
                  min={0}
                  max={180}
                  value={quickRom}
                  onChange={(e) => setQuickRom(Number(e.target.value))}
                  className="h-8 w-full rounded-md border border-zinc-200 bg-white px-2.5 font-mono text-[12px] text-zinc-950 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
                />
              </div>

              <div>
                <label
                  htmlFor="live-note"
                  className="mb-1 block text-[11px] font-medium text-zinc-700"
                >
                  Observation
                </label>
                <textarea
                  id="live-note"
                  rows={3}
                  value={quickNote}
                  onChange={(e) => setQuickNote(e.target.value)}
                  placeholder="Write quick feedback during the call..."
                  className="w-full resize-none rounded-md border border-zinc-200 bg-white p-2 text-[12px] text-zinc-950 placeholder:text-zinc-400 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
                />
              </div>

              <button
                type="submit"
                className="mt-auto h-8 w-full rounded-md bg-teal-700 text-[12px] font-medium text-white hover:bg-teal-800 cursor-pointer"
              >
                {savedNotice ? "Saved to Patient Chart" : "Save Note to Chart"}
              </button>
            </form>

            <div className="overflow-x-auto rounded-md border border-zinc-200 bg-white px-2.5 py-2 font-mono text-[9.5px] text-zinc-500 whitespace-nowrap">
              {meetingUrl}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
