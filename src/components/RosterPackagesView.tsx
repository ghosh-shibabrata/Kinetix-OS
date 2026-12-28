"use client";

import { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Plus,
  Receipt,
  Send,
  X,
} from "lucide-react";
import { formatInr } from "@/data/seed";
import type { RehabPackageRecord } from "@/types/kinetix";

interface RosterPackagesViewProps {
  packages: RehabPackageRecord[];
  onLogSession: (pkgId: string) => void;
  onSendPaymentLink: (pkg: RehabPackageRecord) => void;
  onMarkPackagePaid: (pkgId: string) => void;
}

export function RosterPackagesView({
  packages,
  onLogSession,
  onSendPaymentLink,
  onMarkPackagePaid,
}: RosterPackagesViewProps) {
  const [invoicePkgId, setInvoicePkgId] = useState<string | null>(null);

  const totalValue = packages.reduce((acc, p) => acc + p.totalValueInr, 0);
  const totalCollected = packages.reduce((acc, p) => acc + p.paidAmountInr, 0);
  const totalPending = totalValue - totalCollected;
  const renewalCount = packages.filter(
    (p) => p.renewalStatus === "Auto-Renewal Trigger"
  ).length;

  const invoicePkg = invoicePkgId
    ? packages.find((p) => p.id === invoicePkgId) ?? null
    : null;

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
            {packages.length} enrolled rehab plans
          </p>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3.5">
          <p className="text-[11.5px] font-medium text-zinc-500">
            Collected to Date
          </p>
          <p className="mt-2 text-[22px] font-semibold tracking-tight text-emerald-700 tabular-nums">
            {formatInr(totalCollected)}
          </p>
          <p className="mt-1 text-[11px] text-zinc-500">
            Via UPI &amp; reception receipts
          </p>
        </div>

        <div className="rounded-lg border border-zinc-200 bg-white px-4 py-3.5">
          <p className="text-[11.5px] font-medium text-zinc-500">
            Pending Balance
          </p>
          <p className="mt-2 text-[22px] font-semibold tracking-tight text-zinc-950 tabular-nums">
            {formatInr(totalPending)}
          </p>
          <p className="mt-1 text-[11px] text-amber-700">
            Collect via 1-click UPI link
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
      </div>

      {/* Packages Table */}
      <div className="overflow-hidden rounded-lg border border-zinc-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-200 px-4 py-3">
          <div>
            <h2 className="text-[13px] font-semibold tracking-tight text-zinc-950">
              Active Rehab Packages, Payments &amp; Renewals
            </h2>
            <p className="mt-0.5 text-[11.5px] text-zinc-500">
              Send UPI payment links with GST-ready receipts and flag renewals automatically at 80% completion.
            </p>
          </div>
        </div>

        {/* Mobile Card List (zero cut) */}
        <div className="divide-y divide-zinc-200 md:hidden">
          {packages.map((pkg) => {
            const pct = Math.min(
              100,
              Math.round((pkg.completedSessions / pkg.totalSessions) * 100)
            );
            const remaining = pkg.totalSessions - pkg.completedSessions;
            const isRenewal = pkg.renewalStatus === "Auto-Renewal Trigger";
            const isCompleted = pkg.renewalStatus === "Completed";
            const balance = pkg.totalValueInr - pkg.paidAmountInr;

            return (
              <div key={`mob-${pkg.id}`} className="space-y-3 bg-white p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[13.5px] font-semibold text-zinc-950">
                      {pkg.patientName}
                    </p>
                    <p className="mt-0.5 text-[11.5px] text-zinc-600">
                      {pkg.protocolName}
                    </p>
                    <p className="mt-0.5 text-[10.5px] text-zinc-500">
                      {pkg.clinicianName} &bull; {pkg.modality}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.5 text-[10px] font-medium ${
                      pkg.paymentStatus === "Paid"
                        ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80"
                        : pkg.paymentStatus === "Deposit Paid"
                          ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80"
                          : "bg-rose-50 text-rose-700 ring-1 ring-rose-200/80"
                    }`}
                  >
                    {pkg.paymentStatus}
                  </span>
                </div>

                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono font-medium text-zinc-800 tabular-nums">
                      {pkg.completedSessions}/{pkg.totalSessions} sessions
                    </span>
                    <span className="font-mono text-zinc-500 tabular-nums">
                      {remaining} left
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
                    <div
                      className={`h-full rounded-full ${
                        isCompleted
                          ? "bg-emerald-600"
                          : isRenewal
                            ? "bg-amber-600"
                            : "bg-teal-700"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-[11.5px]">
                  <span className="font-mono font-semibold text-zinc-950 tabular-nums">
                    {formatInr(pkg.totalValueInr)}
                    {balance > 0 && (
                      <span className="ml-1.5 font-normal text-zinc-500">
                        ({formatInr(balance)} due)
                      </span>
                    )}
                  </span>
                  {isRenewal && (
                    <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-amber-200/80">
                      <AlertTriangle className="h-3 w-3" strokeWidth={1.5} />
                      Auto-Renewal
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-2 pt-0.5">
                  <button
                    type="button"
                    onClick={() => setInvoicePkgId(pkg.id)}
                    className="inline-flex h-8 items-center justify-center gap-1 rounded-md border border-zinc-200 bg-[#FAFAFA] px-2 text-[11.5px] font-medium text-zinc-800 cursor-pointer"
                  >
                    <Receipt className="h-3.5 w-3.5 text-teal-700" strokeWidth={1.5} />
                    {balance > 0 ? "UPI / Invoice" : "Receipt"}
                  </button>
                  <button
                    type="button"
                    disabled={isCompleted}
                    onClick={() => onLogSession(pkg.id)}
                    className="inline-flex h-8 items-center justify-center gap-1 rounded-md border border-zinc-200 bg-white px-2 text-[11.5px] font-medium text-zinc-800 disabled:opacity-45 cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                    Log Session
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        <div className="clinical-scroll hidden overflow-x-auto md:block">
          <table className="w-full min-w-[900px] border-collapse text-left">
            <thead>
              <tr className="border-b border-zinc-200 bg-[#FAFAFA] text-[10px] font-semibold uppercase tracking-[0.06em] text-zinc-500">
                <th className="px-4 py-2.5">Package &amp; Patient</th>
                <th className="px-3 py-2.5">Clinical Protocol</th>
                <th className="px-3 py-2.5">Progress</th>
                <th className="px-3 py-2.5">Value &amp; Payment</th>
                <th className="px-3 py-2.5">Renewal Status</th>
                <th className="px-4 py-2.5 text-right">Actions</th>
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
                const balance = pkg.totalValueInr - pkg.paidAmountInr;

                return (
                  <tr
                    key={pkg.id}
                    className="bg-white transition-colors hover:bg-zinc-50"
                  >
                    <td className="px-4 py-3 whitespace-nowrap">
                      <p className="font-semibold text-zinc-950">
                        {pkg.patientName}
                      </p>
                      <p className="mt-0.5 font-mono text-[10.5px] text-zinc-400 tabular-nums">
                        {pkg.id} &bull; {pkg.phone}
                      </p>
                    </td>

                    <td className="px-3 py-3">
                      <p className="font-medium text-zinc-900">
                        {pkg.protocolName}
                      </p>
                      <p className="mt-0.5 text-[11px] text-zinc-500">
                        {pkg.clinicianName} &bull; {pkg.modality}
                      </p>
                    </td>

                    <td className="min-w-[175px] px-3 py-3">
                      <div className="flex items-center justify-between text-[11px]">
                        <span className="font-mono font-medium text-zinc-800 tabular-nums">
                          {pkg.completedSessions}/{pkg.totalSessions}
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

                    <td className="px-3 py-3 whitespace-nowrap">
                      <p className="font-mono font-semibold text-zinc-950 tabular-nums">
                        {formatInr(pkg.totalValueInr)}
                      </p>
                      <div className="mt-0.5 flex items-center gap-1.5">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-medium ${
                            pkg.paymentStatus === "Paid"
                              ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80"
                              : pkg.paymentStatus === "Deposit Paid"
                                ? "bg-amber-50 text-amber-800 ring-1 ring-amber-200/80"
                                : "bg-rose-50 text-rose-700 ring-1 ring-rose-200/80"
                          }`}
                        >
                          {pkg.paymentStatus}
                        </span>
                        {balance > 0 && (
                          <span className="font-mono text-[10px] text-zinc-400 tabular-nums">
                            {formatInr(balance)} due
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="px-3 py-3 whitespace-nowrap">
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

                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setInvoicePkgId(pkg.id)}
                          className="inline-flex h-7 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 text-[11px] font-medium text-zinc-700 transition-colors hover:border-teal-700/40 hover:bg-teal-50/50 hover:text-teal-900 cursor-pointer"
                        >
                          <Receipt className="h-3 w-3 text-teal-700" strokeWidth={1.5} />
                          {balance > 0 ? "UPI / Invoice" : "Receipt"}
                        </button>

                        <button
                          type="button"
                          disabled={isCompleted}
                          onClick={() => onLogSession(pkg.id)}
                          className="inline-flex h-7 items-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 text-[11px] font-medium text-zinc-700 transition-colors hover:border-teal-700 hover:bg-teal-50/50 hover:text-teal-800 disabled:cursor-not-allowed disabled:opacity-45 cursor-pointer"
                        >
                          <Plus className="h-3 w-3" strokeWidth={1.5} />
                          Log
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* UPI Payment Link & GST Invoice Preview Modal */}
      {invoicePkg && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="invoice-modal-title"
        >
          <button
            type="button"
            aria-label="Close invoice preview"
            onClick={() => setInvoicePkgId(null)}
            className="fixed inset-0 bg-zinc-950/35 backdrop-blur-[1px] cursor-pointer"
          />

          <div className="relative z-10 w-full max-w-md overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-xl">
            <div className="flex items-start justify-between border-b border-zinc-200 px-5 py-4">
              <div>
                <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-teal-700">
                  GST Invoice &amp; UPI Link
                </p>
                <h3
                  id="invoice-modal-title"
                  className="mt-0.5 text-[15px] font-semibold text-zinc-950"
                >
                  {invoicePkg.patientName} ({invoicePkg.id})
                </h3>
                <p className="text-[11px] text-zinc-500">
                  GSTIN: 00AAAAA0000A1Z5 &bull; UPI: kinetix@upi
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInvoicePkgId(null)}
                aria-label="Close"
                className="rounded-md p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800 cursor-pointer"
              >
                <X className="h-4 w-4" strokeWidth={1.5} />
              </button>
            </div>

            <div className="space-y-4 p-5 text-[12px]">
              <div className="rounded-md border border-zinc-200 bg-[#FAFAFA] p-3.5 space-y-2">
                <div className="flex justify-between gap-2">
                  <span className="text-zinc-600">{invoicePkg.protocolName}</span>
                  <span className="font-mono font-medium text-zinc-950 tabular-nums">
                    {formatInr(invoicePkg.totalValueInr)}
                  </span>
                </div>
                <div className="flex justify-between gap-2 text-[11px] text-zinc-500">
                  <span>Healthcare Services (GST Exempt)</span>
                  <span className="font-mono tabular-nums">₹0</span>
                </div>
                <div className="flex justify-between gap-2 border-t border-zinc-200 pt-2 text-[11.5px]">
                  <span className="text-zinc-600">Paid to Date</span>
                  <span className="font-mono font-medium text-emerald-700 tabular-nums">
                    {formatInr(invoicePkg.paidAmountInr)}
                  </span>
                </div>
                <div className="flex justify-between gap-2 border-t border-zinc-200 pt-2 text-[13px] font-semibold">
                  <span className="text-zinc-950">Balance Due</span>
                  <span className="font-mono text-zinc-950 tabular-nums">
                    {formatInr(
                      Math.max(0, invoicePkg.totalValueInr - invoicePkg.paidAmountInr)
                    )}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {invoicePkg.paidAmountInr < invoicePkg.totalValueInr ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onSendPaymentLink(invoicePkg);
                        setInvoicePkgId(null);
                      }}
                      className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-md bg-teal-700 px-3 text-[12px] font-medium text-white hover:bg-teal-800 cursor-pointer"
                    >
                      <Send className="h-3.5 w-3.5" strokeWidth={1.5} />
                      Send UPI Link on WhatsApp
                    </button>
                    <button
                      type="button"
                      onClick={() => onMarkPackagePaid(invoicePkg.id)}
                      className="inline-flex h-9 items-center justify-center rounded-md border border-zinc-200 bg-white px-3 text-[12px] font-medium text-zinc-800 hover:bg-zinc-50 cursor-pointer"
                    >
                      Mark Paid
                    </button>
                  </>
                ) : (
                  <div className="flex w-full items-center justify-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 py-2 text-[12px] font-medium text-emerald-800">
                    <CheckCircle2 className="h-4 w-4" strokeWidth={1.5} />
                    Paid in Full — Receipt Ready
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
