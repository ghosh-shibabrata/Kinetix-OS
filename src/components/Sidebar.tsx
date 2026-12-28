"use client";

import {
  Activity,
  BarChart3,
  Bell,
  ChevronLeft,
  ChevronRight,
  Layers,
  ShieldCheck,
  Smartphone,
  Users,
  X,
} from "lucide-react";
import type { AppView } from "@/types/kinetix";

interface SidebarProps {
  activeView: AppView;
  onSelectView: (view: AppView) => void;
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  liveQueueCount: number;
  renewalTriggerCount: number;
  remindersCount: number;
}

interface NavDef {
  id: AppView;
  label: string;
  shortLabel: string;
  icon: typeof Activity;
}

const NAV_ITEMS: ReadonlyArray<NavDef> = [
  {
    id: "patient-experience",
    label: "Patient Experience",
    shortLabel: "Patient View",
    icon: Smartphone,
  },
  {
    id: "operations",
    label: "Live Operations",
    shortLabel: "Operations",
    icon: Activity,
  },
  {
    id: "roster",
    label: "Patient Roster & Packages",
    shortLabel: "Roster",
    icon: Layers,
  },
  {
    id: "dispatch",
    label: "Therapist Dispatch",
    shortLabel: "Dispatch",
    icon: Users,
  },
  {
    id: "reminders",
    label: "Automated Reminders",
    shortLabel: "Reminders",
    icon: Bell,
  },
  {
    id: "summary",
    label: "Clinic Summary",
    shortLabel: "Summary",
    icon: BarChart3,
  },
];

function BrandMark() {
  return (
    <div
      className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-zinc-950 text-white"
      aria-hidden="true"
    >
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M4 12h4.2l2.1-5.5 3.4 11 2.1-5.5H20"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect
          x="2.75"
          y="2.75"
          width="18.5"
          height="18.5"
          rx="4"
          stroke="currentColor"
          strokeOpacity="0.28"
          strokeWidth="1.5"
        />
      </svg>
    </div>
  );
}

export function Sidebar({
  activeView,
  onSelectView,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  liveQueueCount,
  renewalTriggerCount,
  remindersCount,
}: SidebarProps) {
  const getCount = (id: AppView): number | null => {
    if (id === "operations") return liveQueueCount;
    if (id === "roster") return renewalTriggerCount > 0 ? renewalTriggerCount : null;
    if (id === "reminders") return remindersCount;
    return null;
  };

  const renderContent = (isMobileDrawer: boolean) => {
    const isNarrow = collapsed && !isMobileDrawer;

    return (
      <div className="flex h-full flex-col bg-white">
        {/* Brand header (56px exact height matching TopHeader) */}
        <div
          className={`flex h-14 shrink-0 items-center border-b border-zinc-200 ${
            isNarrow ? "justify-center px-2" : "justify-between px-3.5"
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <BrandMark />
            {!isNarrow && (
              <div className="min-w-0 leading-tight">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[13.5px] font-semibold tracking-tight text-zinc-950">
                    Kinetix OS
                  </span>
                </div>
                <span className="inline-block font-mono text-[10px] font-medium text-zinc-500">
                  v2.4 Clinical
                </span>
              </div>
            )}
          </div>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation sidebar"
              className="rounded-md p-1 text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 cursor-pointer"
            >
              <X className="h-4 w-4" strokeWidth={1.5} />
            </button>
          ) : (
            !isNarrow && (
              <button
                type="button"
                onClick={onToggleCollapse}
                title="Collapse sidebar"
                aria-label="Collapse sidebar"
                className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4" strokeWidth={1.5} />
              </button>
            )
          )}
        </div>

        {/* Navigation Items */}
        <nav
          aria-label="Primary Clinical Modules"
          className="flex-1 space-y-1 px-2.5 py-3"
        >
          {!isNarrow && (
            <p className="px-2 pb-1.5 text-[10px] font-semibold uppercase tracking-[0.08em] text-zinc-400">
              Clinical Modules
            </p>
          )}

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            const badgeCount = getCount(item.id);
            const isRenewalAlert = item.id === "roster" && badgeCount !== null;

            return (
              <button
                key={item.id}
                type="button"
                title={isNarrow ? item.label : undefined}
                onClick={() => {
                  onSelectView(item.id);
                  if (isMobileDrawer) onCloseMobile();
                }}
                className={`group relative flex w-full items-center rounded-md text-[12px] font-medium transition-colors cursor-pointer ${
                  isNarrow
                    ? "justify-center px-2 py-2.5"
                    : "justify-between gap-1.5 px-2.5 py-2"
                } ${
                  isActive
                    ? "bg-zinc-100 text-zinc-950"
                    : "text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950"
                }`}
              >
                {isActive && (
                  <span
                    className="absolute left-0 top-1.5 bottom-1.5 w-[2px] rounded-r bg-teal-700"
                    aria-hidden="true"
                  />
                )}

                <span className="flex min-w-0 items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 shrink-0 ${
                      isActive
                        ? "text-teal-700"
                        : "text-zinc-400 group-hover:text-zinc-700"
                    }`}
                    strokeWidth={1.5}
                    aria-hidden="true"
                  />
                  {!isNarrow && (
                    <span className="text-left leading-tight">{item.label}</span>
                  )}
                </span>

                {!isNarrow && badgeCount !== null && (
                  <span
                    className={`shrink-0 rounded px-1.5 py-0.5 font-mono text-[10px] font-medium tabular-nums ${
                      isRenewalAlert
                        ? "bg-amber-50 text-amber-700 ring-1 ring-amber-200/80"
                        : isActive
                          ? "bg-white text-zinc-700 ring-1 ring-zinc-200"
                          : "bg-zinc-100 text-zinc-500"
                    }`}
                  >
                    {badgeCount}
                  </span>
                )}
              </button>
            );
          })}

          {isNarrow && !isMobileDrawer && (
            <button
              type="button"
              onClick={onToggleCollapse}
              title="Expand sidebar"
              aria-label="Expand sidebar"
              className="mt-2 flex w-full items-center justify-center rounded-md py-2 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" strokeWidth={1.5} />
            </button>
          )}
        </nav>

        {/* Bottom System Status Card */}
        <div className="shrink-0 border-t border-zinc-200 p-2.5">
          {isNarrow ? (
            <div
              className="flex flex-col items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50/70 py-2.5"
              title="System Status: Operational • WhatsApp Cloud API Connected • Engineered by Tessimo Technology"
            >
              <span className="h-2 w-2 rounded-full bg-emerald-600" />
              <ShieldCheck
                className="h-3.5 w-3.5 text-zinc-500"
                strokeWidth={1.5}
              />
            </div>
          ) : (
            <div className="rounded-md border border-zinc-200 bg-[#FAFAFA] p-2.5">
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-600" />
                <span className="text-[11px] font-semibold text-zinc-900">
                  System Status: Operational
                </span>
              </div>
              <div className="mt-1.5 space-y-1 text-[10.5px] leading-snug text-zinc-500">
                <p>WhatsApp Cloud API Connected</p>
                <p>100% Self-Hosted Ownership</p>
              </div>
              <div className="mt-2.5 flex items-center gap-1.5 border-t border-zinc-200/80 pt-2 text-[10.5px] text-zinc-500">
                <ShieldCheck
                  className="h-3.5 w-3.5 shrink-0 text-teal-700"
                  strokeWidth={1.5}
                  aria-hidden="true"
                />
                <div className="leading-tight">
                  <span className="block text-[9.5px] text-zinc-400">
                    Engineered by
                  </span>
                  <strong className="font-semibold text-zinc-800">
                    Tessimo Technology
                  </strong>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop collapsible sidebar */}
      <aside
        className={`hidden shrink-0 border-r border-zinc-200 transition-[width] duration-200 ease-out lg:block ${
          collapsed ? "w-[64px]" : "w-[232px]"
        }`}
      >
        <div className="sticky top-0 h-screen">{renderContent(false)}</div>
      </aside>

      {/* Mobile slide-over sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <button
            type="button"
            aria-label="Close menu backdrop"
            onClick={onCloseMobile}
            className="fixed inset-0 bg-zinc-950/30 backdrop-blur-[1px] cursor-pointer"
          />
          <aside className="relative z-10 h-full w-[240px] border-r border-zinc-200 shadow-lg">
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
}
