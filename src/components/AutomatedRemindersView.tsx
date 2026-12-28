"use client";

import { useState } from "react";
import {
  Bell,
  CheckCheck,
  CheckCircle2,
  Clock,
  MessageSquare,
} from "lucide-react";
import type {
  AutomatedReminderItem,
  ReminderMessageType,
} from "@/types/kinetix";

type MessageFilter = "All" | ReminderMessageType;

const FILTER_OPTIONS: ReadonlyArray<MessageFilter> = [
  "All",
  "Booking Confirmed",
  "24h Reminder",
  "2h Reminder",
  "48h Post-Op Check-in",
  "Package Renewal Alert",
];

function getMessageTypeBadge(type: ReminderMessageType): string {
  switch (type) {
    case "Booking Confirmed":
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80";
    case "24h Reminder":
      return "bg-teal-50 text-teal-800 ring-1 ring-teal-200/80";
    case "2h Reminder":
      return "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80";
    case "48h Post-Op Check-in":
      return "bg-rose-50 text-rose-700 ring-1 ring-rose-200/80";
    case "Package Renewal Alert":
      return "bg-zinc-100 text-zinc-800 ring-1 ring-zinc-300/70";
    case "Payment Link":
      return "bg-emerald-50 text-emerald-800 ring-1 ring-emerald-200/80";
    case "Exercise Plan":
      return "bg-teal-50 text-teal-800 ring-1 ring-teal-200/80";
    case "On the Way Update":
      return "bg-zinc-100 text-zinc-800 ring-1 ring-zinc-300/70";
    case "Waitlist Slot Offer":
      return "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80";
    case "Video Link Sent":
      return "bg-teal-50 text-teal-800 ring-1 ring-teal-200/80";
  }
}

interface AutomatedRemindersViewProps {
  reminders: AutomatedReminderItem[];
}

export function AutomatedRemindersView({
  reminders,
}: AutomatedRemindersViewProps) {
  const [activeFilter, setActiveFilter] = useState<MessageFilter>("All");
  const [selectedId, setSelectedId] = useState<string | null>(
    reminders[0]?.id ?? null
  );

  const filtered =
    activeFilter === "All"
      ? reminders
      : reminders.filter((item) => item.messageType === activeFilter);

  const selectedReminder =
    filtered.find((item) => item.id === selectedId) ?? filtered[0] ?? null;

  const deliveredCount = reminders.filter((r) => r.status === "Delivered").length;
  const scheduledCount = reminders.filter((r) => r.status === "Scheduled").length;

  return (
    <div className="space-y-4">
      {/* Compact Plain-English Summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3.5">
          <p className="text-[11.5px] font-medium text-zinc-500">
            Total Patient Messages
          </p>
          <p className="mt-1.5 text-[22px] font-semibold tracking-tight text-zinc-950 tabular-nums">
            {reminders.length}
          </p>
          <p className="mt-0.5 text-[11px] text-zinc-500">
            Sent automatically on WhatsApp
          </p>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3.5">
          <p className="text-[11.5px] font-medium text-zinc-500">Delivered</p>
          <p className="mt-1.5 text-[22px] font-semibold tracking-tight text-emerald-700 tabular-nums">
            {deliveredCount}
          </p>
          <p className="mt-0.5 text-[11px] text-zinc-500">
            Confirmed received by patients
          </p>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3.5">
          <p className="text-[11.5px] font-medium text-zinc-500">
            Scheduled Upcoming
          </p>
          <p className="mt-1.5 text-[22px] font-semibold tracking-tight text-zinc-950 tabular-nums">
            {scheduledCount}
          </p>
          <p className="mt-0.5 text-[11px] text-zinc-500">
            Queued to reduce missed visits
          </p>
        </div>
      </div>

      {/* Main Split: Scannable Table + Plain-English Message Preview */}
      <div className="grid grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section
          aria-label="Automated Reminders List"
          className="overflow-hidden rounded-lg border border-zinc-200 bg-white"
        >
          <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-zinc-200 px-4 py-3">
            <div className="flex items-center gap-2">
              <Bell
                className="h-4 w-4 text-teal-700"
                strokeWidth={1.5}
                aria-hidden="true"
              />
              <div>
                <h2 className="text-[13px] font-semibold tracking-tight text-zinc-950">
                  Automated Reminders
                </h2>
                <p className="text-[11.5px] text-zinc-500">
                  Every follow-up your clinic sends automatically. Click any row to read the exact message.
                </p>
              </div>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 border-b border-zinc-200 bg-[#FAFAFA] px-4 py-2">
            {FILTER_OPTIONS.map((filter) => {
              const isActive = activeFilter === filter;
              const count =
                filter === "All"
                  ? reminders.length
                  : reminders.filter((r) => r.messageType === filter).length;
              return (
                <button
                  key={filter}
                  type="button"
                  onClick={() => setActiveFilter(filter)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? "border-zinc-900 bg-zinc-900 text-white"
                      : "border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950"
                  }`}
                >
                  <span>{filter}</span>
                  <span
                    className={`font-mono text-[10px] tabular-nums ${
                      isActive ? "text-zinc-300" : "text-zinc-400"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Mobile Card Stack (zero cut, expands message preview inline) */}
          <div className="divide-y divide-zinc-200 md:hidden">
            {filtered.length === 0 ? (
              <p className="px-4 py-10 text-center text-[12px] text-zinc-500">
                No messages match &ldquo;{activeFilter}&rdquo;.
              </p>
            ) : (
              filtered.map((item) => {
                const isSelected = selectedReminder?.id === item.id;
                return (
                  <button
                    key={`mob-${item.id}`}
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className={`block w-full px-3.5 py-3.5 text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-teal-50/45"
                        : item.isLiveNew
                          ? "animate-clinical-flash"
                          : "bg-white"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[13px] font-semibold text-zinc-950">
                            {item.patientName}
                          </span>
                          {item.isLiveNew && (
                            <span className="rounded bg-teal-700 px-1 py-0.5 font-mono text-[8.5px] font-semibold uppercase text-white">
                              New
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[10.5px] text-zinc-500">
                          {item.clinicianName} &bull; {item.scheduledTime}
                        </p>
                      </div>
                      {item.status === "Delivered" ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded bg-emerald-50 px-1.5 py-0.5 text-[10px] font-medium text-emerald-700 ring-1 ring-emerald-200/80">
                          Delivered
                        </span>
                      ) : (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-700">
                          Scheduled
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex items-center gap-2">
                      <span
                        className={`inline-flex rounded px-2 py-0.5 text-[10.5px] font-medium ${getMessageTypeBadge(
                          item.messageType
                        )}`}
                      >
                        {item.messageType}
                      </span>
                      <span className="text-[10.5px] text-zinc-400">
                        WhatsApp
                      </span>
                    </div>

                    {isSelected && (
                      <div className="mt-2.5 rounded-md border border-zinc-200 bg-white p-2.5 text-[11.5px] leading-relaxed text-zinc-700">
                        {item.messageBody}
                      </div>
                    )}
                  </button>
                );
              })
            )}
          </div>

          {/* Desktop Clean Scannable Table */}
          <div className="clinical-scroll hidden overflow-x-auto md:block">
            <table className="w-full min-w-[660px] border-collapse text-left">
              <thead>
                <tr className="border-b border-zinc-200 bg-white text-[10px] font-semibold uppercase tracking-[0.06em] text-zinc-400">
                  <th className="px-4 py-2.5">Patient Name</th>
                  <th className="px-3 py-2.5">Message Type</th>
                  <th className="px-3 py-2.5">Scheduled / Sent Time</th>
                  <th className="px-3 py-2.5">Channel</th>
                  <th className="px-4 py-2.5 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-200/80 text-[12px]">
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-4 py-10 text-center text-[12px] text-zinc-500"
                    >
                      No messages match &ldquo;{activeFilter}&rdquo;.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => {
                    const isSelected = selectedReminder?.id === item.id;
                    return (
                      <tr
                        key={item.id}
                        tabIndex={0}
                        onClick={() => setSelectedId(item.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setSelectedId(item.id);
                          }
                        }}
                        className={`cursor-pointer transition-colors focus-visible:bg-teal-50/40 focus-visible:outline-none ${
                          isSelected
                            ? "bg-teal-50/45"
                            : item.isLiveNew
                              ? "animate-clinical-flash"
                              : "bg-white hover:bg-zinc-50"
                        }`}
                      >
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-1.5">
                            <span className="font-semibold text-zinc-950">
                              {item.patientName}
                            </span>
                            {item.isLiveNew && (
                              <span className="rounded bg-teal-700 px-1 py-0.5 font-mono text-[8.5px] font-semibold uppercase text-white">
                                New
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-[10.5px] text-zinc-500">
                            {item.clinicianName} &bull; {item.caseId}
                          </p>
                        </td>

                        <td className="px-3 py-3 whitespace-nowrap">
                          <span
                            className={`inline-flex items-center rounded px-2 py-0.5 text-[10.5px] font-medium ${getMessageTypeBadge(
                              item.messageType
                            )}`}
                          >
                            {item.messageType}
                          </span>
                        </td>

                        <td className="px-3 py-3 text-[11.5px] text-zinc-700 tabular-nums whitespace-nowrap">
                          {item.scheduledTime}
                        </td>

                        <td className="px-3 py-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5 text-[11.5px] font-medium text-zinc-700">
                            <MessageSquare
                              className="h-3.5 w-3.5 text-teal-700"
                              strokeWidth={1.5}
                            />
                            {item.channel}
                          </span>
                        </td>

                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          {item.status === "Delivered" ? (
                            <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 text-[10.5px] font-medium text-emerald-700 ring-1 ring-emerald-200/80">
                              <CheckCircle2 className="h-3 w-3" strokeWidth={1.5} />
                              Delivered
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 rounded bg-zinc-100 px-2 py-0.5 text-[10.5px] font-medium text-zinc-700">
                              <Clock className="h-3 w-3 text-zinc-500" strokeWidth={1.5} />
                              Scheduled
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Right: Exact Plain-English WhatsApp Message Preview (desktop/tablet; mobile expands inline) */}
        <aside
          aria-label="WhatsApp Message Preview"
          className="hidden overflow-hidden rounded-lg border border-zinc-200 bg-white md:block xl:sticky xl:top-[72px]"
        >
          <div className="border-b border-zinc-200 px-4 py-3">
            <p className="text-[12px] font-semibold tracking-tight text-zinc-950">
              Patient WhatsApp Message Preview
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-500">
              Exact message sent to the patient on WhatsApp
            </p>
          </div>

          {selectedReminder ? (
            <div className="space-y-4 p-4">
              <div className="flex items-start justify-between gap-2 text-[12px]">
                <div>
                  <p className="font-semibold text-zinc-950">
                    {selectedReminder.patientName}
                  </p>
                  <p className="font-mono text-[11px] text-zinc-500 tabular-nums">
                    {selectedReminder.phone}
                  </p>
                </div>
                <span
                  className={`rounded px-2 py-0.5 text-[10.5px] font-medium ${getMessageTypeBadge(
                    selectedReminder.messageType
                  )}`}
                >
                  {selectedReminder.messageType}
                </span>
              </div>

              {/* Clean Message Bubble Preview */}
              <div className="rounded-lg border border-zinc-200 bg-[#FAFAFA] p-3.5">
                <div className="mb-2 flex items-center gap-1.5 text-[10.5px] font-semibold text-zinc-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                  Kinetix Physio &amp; Rehab
                </div>

                <div className="rounded-md border border-zinc-200 bg-white p-3 text-[12px] leading-[1.55] text-zinc-800">
                  {selectedReminder.messageBody}
                  <div className="mt-2 flex items-center justify-end gap-1 font-mono text-[10px] text-zinc-400 tabular-nums">
                    <span>{selectedReminder.scheduledTime}</span>
                    {selectedReminder.status === "Delivered" && (
                      <CheckCheck
                        className="h-3.5 w-3.5 text-teal-700"
                        strokeWidth={1.5}
                      />
                    )}
                  </div>
                </div>
              </div>

              <dl className="grid grid-cols-2 gap-2.5 text-[11.5px]">
                <div className="rounded-md border border-zinc-100 bg-[#FAFAFA] p-2.5">
                  <dt className="text-[10px] font-medium uppercase tracking-wider text-zinc-400">
                    Specialist
                  </dt>
                  <dd className="mt-0.5 font-medium text-zinc-900">
                    {selectedReminder.clinicianName}
                  </dd>
                </div>
                <div className="rounded-md border border-zinc-100 bg-[#FAFAFA] p-2.5">
                  <dt className="text-[10px] font-medium uppercase tracking-wider text-zinc-400">
                    Appointment
                  </dt>
                  <dd className="mt-0.5 font-mono font-medium text-zinc-900 tabular-nums">
                    {selectedReminder.visitSlot}
                  </dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="px-4 py-12 text-center text-[12px] text-zinc-500">
              Select a reminder row to preview the patient message.
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
