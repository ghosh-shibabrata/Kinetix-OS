"use client";

import { useEffect, useRef, useState } from "react";
import {
  MapPin,
  Menu,
  PanelRightClose,
  PanelRightOpen,
  RotateCcw,
  Search,
} from "lucide-react";
import { LOCATION_SCOPES } from "@/data/seed";
import type { AppView, LocationScope } from "@/types/kinetix";

const VIEW_TITLES: Record<AppView, string> = {
  "patient-experience": "Patient Experience",
  operations: "Live Operations",
  roster: "Patient Roster & Packages",
  dispatch: "Therapist Dispatch",
  reminders: "Automated Reminders",
  summary: "Clinic Summary",
};

interface TopHeaderProps {
  activeView: AppView;
  locationScope: LocationScope;
  onLocationChange: (loc: LocationScope) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  simulatorVisible: boolean;
  onToggleSimulator: () => void;
  onResetSession: () => void;
  onOpenMobileMenu: () => void;
}

export function TopHeader({
  activeView,
  locationScope,
  onLocationChange,
  searchQuery,
  onSearchChange,
  simulatorVisible,
  onToggleSimulator,
  onResetSession,
  onOpenMobileMenu,
}: TopHeaderProps) {
  const [liveDateTime, setLiveDateTime] = useState<string>("");
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const dateStr = now.toLocaleDateString("en-IN", {
        weekday: "short",
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
      const timeStr = now.toLocaleTimeString("en-GB", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
      setLiveDateTime(`${dateStr}  ${timeStr}`);
    };

    updateClock();
    const interval = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white">
      <div className="flex min-h-14 items-center justify-between gap-2 px-3 py-2 sm:px-4 lg:h-14 lg:py-0">
        {/* Left: Mobile trigger, View Title, Live Clock, Location Switcher */}
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="shrink-0 rounded-md border border-zinc-200 p-1.5 text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950 lg:hidden cursor-pointer"
          >
            <Menu className="h-4 w-4" strokeWidth={1.5} />
          </button>

          <h1 className="truncate text-[13.5px] font-semibold tracking-tight text-zinc-950 sm:text-[14px]">
            {VIEW_TITLES[activeView]}
          </h1>

          <span
            className="hidden h-4 w-px bg-zinc-200 sm:block"
            aria-hidden="true"
          />

          <span className="hidden whitespace-nowrap font-mono text-[11px] text-zinc-500 tabular-nums sm:inline">
            {liveDateTime || "Syncing clock..."}
          </span>

          {/* Desktop Location Switcher Dropdown */}
          <div className="relative hidden items-center md:inline-flex">
            <MapPin
              className="pointer-events-none absolute left-2 h-3.5 w-3.5 text-zinc-400"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <select
              aria-label="Filter by location"
              value={locationScope}
              onChange={(e) => onLocationChange(e.target.value as LocationScope)}
              className="h-8 rounded-md border border-zinc-200 bg-zinc-50 pl-7 pr-6 text-[12px] font-medium text-zinc-700 transition-colors hover:border-zinc-300 focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700 cursor-pointer"
            >
              {LOCATION_SCOPES.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Right: Cmd+K Search, Toggle Live Simulator, Reset Session */}
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <div className="relative hidden sm:block">
            <Search
              className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
              strokeWidth={1.5}
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search cases..."
              aria-label="Search cases, patients, or logs"
              className="h-8 w-44 rounded-md border border-zinc-200 bg-[#FAFAFA] pl-8 pr-14 text-[12px] text-zinc-900 placeholder:text-zinc-400 transition-all focus:w-56 focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-1 focus:ring-teal-700 xl:w-52"
            />
            <kbd className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 rounded border border-zinc-200 bg-white px-1 py-0.5 font-mono text-[9.5px] font-medium text-zinc-400">
              Cmd+K
            </kbd>
          </div>

          <button
            type="button"
            onClick={onToggleSimulator}
            className={`inline-flex h-8 items-center gap-1.5 rounded-md border px-2 text-[11.5px] font-medium transition-colors whitespace-nowrap sm:px-2.5 sm:text-[12px] cursor-pointer ${
              simulatorVisible && activeView === "operations"
                ? "border-teal-700/30 bg-teal-50/70 text-teal-800 hover:bg-teal-50"
                : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 hover:text-zinc-950"
            }`}
          >
            {simulatorVisible && activeView === "operations" ? (
              <PanelRightClose className="h-3.5 w-3.5" strokeWidth={1.5} />
            ) : (
              <PanelRightOpen className="h-3.5 w-3.5" strokeWidth={1.5} />
            )}
            <span className="hidden sm:inline">Toggle Live Simulator</span>
            <span className="sm:hidden">Chat</span>
          </button>

          <button
            type="button"
            onClick={onResetSession}
            aria-label="Reset Session"
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-zinc-200 bg-white px-2 text-[11.5px] font-medium text-zinc-700 transition-colors hover:border-zinc-300 hover:bg-zinc-50 hover:text-zinc-950 whitespace-nowrap sm:px-2.5 sm:text-[12px] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5 text-zinc-500" strokeWidth={1.5} />
            <span className="hidden md:inline">Reset Session</span>
            <span className="hidden sm:inline md:hidden">Reset</span>
          </button>
        </div>
      </div>

      {/* Compact Mobile Search + Location Row */}
      <div className="grid grid-cols-2 gap-2 border-t border-zinc-100 bg-[#FAFAFA] px-3 py-2 sm:hidden">
        <div className="relative min-w-0">
          <Search
            className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search..."
            aria-label="Search cases"
            className="h-8 w-full min-w-0 rounded-md border border-zinc-200 bg-white pl-7 pr-2 text-[12px] text-zinc-900 placeholder:text-zinc-400 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700"
          />
        </div>

        <div className="relative min-w-0">
          <MapPin
            className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400"
            strokeWidth={1.5}
            aria-hidden="true"
          />
          <select
            aria-label="Filter by location"
            value={locationScope}
            onChange={(e) => onLocationChange(e.target.value as LocationScope)}
            className="h-8 w-full min-w-0 rounded-md border border-zinc-200 bg-white pl-7 pr-2 text-[11.5px] font-medium text-zinc-700 focus:border-teal-700 focus:outline-none focus:ring-1 focus:ring-teal-700 cursor-pointer"
          >
            {LOCATION_SCOPES.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
      </div>
    </header>
  );
}
