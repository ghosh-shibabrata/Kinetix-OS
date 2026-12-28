"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AutomatedRemindersView } from "@/components/AutomatedRemindersView";
import { KpiStrip } from "@/components/KpiStrip";
import { LiveQueueView } from "@/components/LiveQueueView";
import { PatientDossierDrawer } from "@/components/PatientDossierDrawer";
import { PatientExperienceView } from "@/components/PatientExperienceView";
import { RosterPackagesView } from "@/components/RosterPackagesView";
import { Sidebar } from "@/components/Sidebar";
import { TherapistDispatchView } from "@/components/TherapistDispatchView";
import { ToastStack } from "@/components/Toast";
import { TopHeader } from "@/components/TopHeader";
import {
  WhatsAppPanel,
  type CompletedIntakePayload,
} from "@/components/WhatsAppPanel";
import {
  INITIAL_BOOKINGS_TODAY,
  INITIAL_CASES,
  INITIAL_CLINICIANS,
  INITIAL_DAILY_REVENUE,
  INITIAL_PACKAGES,
  INITIAL_POST_OP_CASES,
  INITIAL_REMINDERS,
  NEW_BOOKING_REVENUE_INCREMENT,
  NEXT_CASE_NUMBER_START,
  formatInr,
  formatTimeAmPm,
  resolveClinicianRouting,
  resolveLocationScope,
} from "@/data/seed";
import type {
  AppView,
  AutomatedReminderItem,
  Clinician,
  ClinicianId,
  IntakeCase,
  LocationScope,
  QueueFilter,
  RehabPackageRecord,
  ToastNotice,
} from "@/types/kinetix";

export function KinetixApp() {
  const [activeView, setActiveView] = useState<AppView>("operations");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [simulatorVisible, setSimulatorVisible] = useState(true);

  const [locationScope, setLocationScope] =
    useState<LocationScope>("All Locations");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeQueueFilter, setActiveQueueFilter] =
    useState<QueueFilter>("All");

  const [cases, setCases] = useState<IntakeCase[]>(INITIAL_CASES);
  const [clinicians, setClinicians] = useState<Clinician[]>(INITIAL_CLINICIANS);
  const [packages, setPackages] =
    useState<RehabPackageRecord[]>(INITIAL_PACKAGES);
  const [reminders, setReminders] =
    useState<AutomatedReminderItem[]>(INITIAL_REMINDERS);

  const [bookingsToday, setBookingsToday] = useState<number>(
    INITIAL_BOOKINGS_TODAY
  );
  const [postOpCases, setPostOpCases] = useState<number>(INITIAL_POST_OP_CASES);
  const [dailyRevenue, setDailyRevenue] = useState<number>(
    INITIAL_DAILY_REVENUE
  );

  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [lastUpdatedClinicianId, setLastUpdatedClinicianId] =
    useState<ClinicianId | null>(null);
  const [resetKey, setResetKey] = useState<number>(0);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const nextCaseNumRef = useRef<number>(NEXT_CASE_NUMBER_START);
  const nextRemNumRef = useRef<number>(9049);
  const nextPkgNumRef = useRef<number>(807);
  const toastTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      toastTimersRef.current.forEach((id) => window.clearTimeout(id));
      toastTimersRef.current = [];
    };
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((toast: Omit<ToastNotice, "id">) => {
    const id = `notice-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [{ ...toast, id }, ...prev].slice(0, 3));
    const timer = window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4800);
    toastTimersRef.current.push(timer);
  }, []);

  const peekNextCaseId = useCallback(() => {
    return `KR-${nextCaseNumRef.current}`;
  }, []);

  const handleToggleSimulator = useCallback(() => {
    if (activeView !== "operations") {
      setActiveView("operations");
      setSimulatorVisible(true);
    } else {
      setSimulatorVisible((prev) => !prev);
    }
  }, [activeView]);

  const handleIntakeComplete = useCallback(
    (payload: CompletedIntakePayload) => {
      const routing = resolveClinicianRouting(payload.modality, payload.category);
      const locScope = resolveLocationScope(payload.modality);
      nextCaseNumRef.current += 1;

      const protocolText =
        payload.category === "Post-Surgical Rehab"
          ? "Post-Surgical Rehab Protocol"
          : payload.category === "Spine & Orthopedic"
            ? "Spine & Orthopedic Evaluation"
            : payload.category === "Sports Recovery"
              ? "Sports Injury Return-to-Play"
              : "Neuro & Mobility Assessment";

      const zoneLabel =
        payload.modality === "Home Visit Dispatch" && payload.zone
          ? `Home Visit - ${payload.zone}`
          : payload.modality === "Online Tele-Rehab"
            ? "Tele-Rehab - Encrypted Video"
            : "Clinic Wing - Suite 02";

      const packageTotal = payload.isPriority ? 12 : 10;
      const packageVal = payload.isPriority ? 36000 : 28000;
      const nowLabel = formatTimeAmPm();

      const newCase: IntakeCase = {
        id: payload.caseId,
        timestamp: nowLabel,
        patientName: payload.patientName,
        phone: payload.phone,
        conditionProtocol: protocolText,
        modality: payload.modality,
        locationScope: locScope,
        zoneLabel,
        category: payload.category,
        priority: payload.isPriority ? "Critical Post-Op" : "Standard",
        clinicianId: routing.clinicianId,
        clinicianName: routing.clinicianName,
        clinicianRole: routing.clinicianRole,
        clinicianInitials: routing.clinicianInitials,
        packageLabel: `Session 1 of ${packageTotal}`,
        packageCompleted: 1,
        packageTotal,
        packageValueInr: packageVal,
        status: "Confirmed",
        slot: payload.slot,
        painScore: payload.isPriority ? "7 / 10 (VAS)" : "5 / 10 (VAS)",
        mobilityScore: "Baseline assessment queued",
        referringSurgeon: payload.isPriority
          ? "Orthopedic Surgical Discharge"
          : "Self-referred via patient booking",
        clinicalNotes: payload.isPriority
          ? "Priority post-surgical intake assigned to Post-Op Lead immediately."
          : "Appointment booked directly by the patient with automatic reminders queued.",
        routingRule: routing.routingRule,
        isLiveNew: true,
        transcript: payload.transcript,
      };

      // Prepend case to Live Queue
      setCases((prev) => [
        newCase,
        ...prev.map((row) => ({ ...row, isLiveNew: false })),
      ]);

      // Increment KPIs
      setBookingsToday((prev) => prev + 1);
      setDailyRevenue((prev) => prev + NEW_BOOKING_REVENUE_INCREMENT);
      if (payload.isPriority) {
        setPostOpCases((prev) => prev + 1);
      }

      // Add package entry in Patient Roster & Packages
      const newPkg: RehabPackageRecord = {
        id: `PKG-${nextPkgNumRef.current++}`,
        patientName: payload.patientName,
        phone: payload.phone,
        protocolName: `${packageTotal}-Session ${protocolText}`,
        clinicianName: routing.clinicianName,
        modality: payload.modality,
        totalSessions: packageTotal,
        completedSessions: 1,
        totalValueInr: packageVal,
        nextSessionSlot: payload.slot,
        renewalStatus: "On Track",
        startedDate: "Today",
      };
      setPackages((prev) => [newPkg, ...prev]);

      // Update assigned clinician utilization & next available slot
      setClinicians((prev) =>
        prev.map((c) => {
          if (c.id !== routing.clinicianId) return c;
          const remaining = c.availableSlots.filter((s) => s !== payload.slot);
          return {
            ...c,
            bookedSlots: c.bookedSlots + 1,
            activeCaseload: c.activeCaseload + 1,
            availableSlots: remaining,
            nextAvailableSlot: remaining[0] ?? "Tomorrow, 16:30",
          };
        })
      );
      setLastUpdatedClinicianId(routing.clinicianId);

      // Immediately add plain-English "Booking Confirmed" + "24h Reminder" (and 48h Post-Op Check-in if priority)
      const firstName = payload.patientName.split(" ")[0];
      const baseNum = nextRemNumRef.current;
      nextRemNumRef.current += payload.isPriority ? 3 : 2;

      const addedReminders: AutomatedReminderItem[] = [
        {
          id: `REM-${baseNum}`,
          caseId: payload.caseId,
          patientName: payload.patientName,
          phone: payload.phone,
          messageType: "Booking Confirmed",
          scheduledTime: `Today, ${nowLabel}`,
          channel: "WhatsApp",
          status: "Delivered",
          clinicianName: routing.clinicianName,
          visitSlot: payload.slot,
          messageBody: `Hello ${firstName}, your ${protocolText} appointment is confirmed under Case ${payload.caseId} with ${routing.clinicianName} for ${payload.slot} (${zoneLabel}). We will send you friendly reminders ahead of your visit.`,
          isLiveNew: true,
        },
        {
          id: `REM-${baseNum + 1}`,
          caseId: payload.caseId,
          patientName: payload.patientName,
          phone: payload.phone,
          messageType: "24h Reminder",
          scheduledTime: `24h before (${payload.slot})`,
          channel: "WhatsApp",
          status: "Scheduled",
          clinicianName: routing.clinicianName,
          visitSlot: payload.slot,
          messageBody: `Hello ${firstName}, this is a gentle reminder about your upcoming ${payload.category} session with ${routing.clinicianName} scheduled for ${payload.slot}. Please reply R if you need to reschedule.`,
          isLiveNew: true,
        },
      ];

      if (payload.isPriority) {
        addedReminders.push({
          id: `REM-${baseNum + 2}`,
          caseId: payload.caseId,
          patientName: payload.patientName,
          phone: payload.phone,
          messageType: "48h Post-Op Check-in",
          scheduledTime: "48h after session",
          channel: "WhatsApp",
          status: "Scheduled",
          clinicianName: routing.clinicianName,
          visitSlot: payload.slot,
          messageBody: `Hello ${firstName}, checking in 48 hours after your post-surgical rehab visit with ${routing.clinicianName}. Reply with a comfort rating from 1 (minimal pain) to 10 (severe pain) so your care team can stay updated.`,
          isLiveNew: true,
        });
      }

      setReminders((prev) => [
        ...addedReminders,
        ...prev.map((item) => ({ ...item, isLiveNew: false })),
      ]);

      // Clear active filters so the new booking is visible right away
      setActiveQueueFilter("All");
      setLocationScope("All Locations");

      pushToast({
        title: `Booking Confirmed: ${payload.caseId}`,
        detail: `${payload.patientName} assigned to ${routing.clinicianName} (${formatInr(
          NEW_BOOKING_REVENUE_INCREMENT
        )} added).`,
        tone: payload.isPriority ? "rose" : "emerald",
      });
    },
    [pushToast]
  );

  const handleMarkCheckedIn = useCallback(
    (caseId: string) => {
      setCases((prev) =>
        prev.map((row) =>
          row.id === caseId ? { ...row, status: "Checked In" } : row
        )
      );
      pushToast({
        title: "Patient Checked In",
        detail: `Case ${caseId} marked as arrived at reception.`,
        tone: "emerald",
      });
    },
    [pushToast]
  );

  const handleTriggerReminder = useCallback(
    (intake: IntakeCase) => {
      const nowLabel = formatTimeAmPm();
      const firstName = intake.patientName.split(" ")[0];
      const newRem: AutomatedReminderItem = {
        id: `REM-${nextRemNumRef.current++}`,
        caseId: intake.id,
        patientName: intake.patientName,
        phone: intake.phone,
        messageType: "2h Reminder",
        scheduledTime: `Today, ${nowLabel}`,
        channel: "WhatsApp",
        status: "Delivered",
        clinicianName: intake.clinicianName,
        visitSlot: intake.slot,
        messageBody: `Hello ${firstName}, reminder: Your physiotherapy session with ${intake.clinicianName} (${intake.slot}) is coming up soon. Please keep prior reports or imaging handy. Reply if you need assistance finding the clinic.`,
        isLiveNew: true,
      };
      setReminders((prev) => [
        newRem,
        ...prev.map((r) => ({ ...r, isLiveNew: false })),
      ]);
      pushToast({
        title: "2h Reminder Sent",
        detail: `WhatsApp reminder delivered to ${intake.patientName}.`,
        tone: "amber",
      });
    },
    [pushToast]
  );

  const handleReassignClinician = useCallback(
    (caseId: string, nextClinicianId: ClinicianId) => {
      const target = clinicians.find((c) => c.id === nextClinicianId);
      const currentCase = cases.find((c) => c.id === caseId);
      if (!target || !currentCase || currentCase.clinicianId === nextClinicianId) {
        return;
      }

      const previousClinicianId = currentCase.clinicianId;

      setCases((prev) =>
        prev.map((row) =>
          row.id === caseId
            ? {
                ...row,
                clinicianId: target.id,
                clinicianName: target.name,
                clinicianRole: target.role,
                clinicianInitials: target.initials,
                routingRule: `Reassigned to ${target.name} (${target.role}) by front desk`,
              }
            : row
        )
      );

      setClinicians((prev) =>
        prev.map((c) => {
          if (c.id === previousClinicianId) {
            return {
              ...c,
              bookedSlots: Math.max(0, c.bookedSlots - 1),
              activeCaseload: Math.max(0, c.activeCaseload - 1),
            };
          }
          if (c.id === nextClinicianId) {
            return {
              ...c,
              bookedSlots: c.bookedSlots + 1,
              activeCaseload: c.activeCaseload + 1,
            };
          }
          return c;
        })
      );

      setLastUpdatedClinicianId(nextClinicianId);

      pushToast({
        title: "Specialist Updated",
        detail: `${caseId} reassigned to ${target.name} (${target.role}).`,
        tone: "teal",
      });
    },
    [cases, clinicians, pushToast]
  );

  const handleLogSession = useCallback(
    (pkgId: string) => {
      const target = packages.find((p) => p.id === pkgId);
      if (!target || target.completedSessions >= target.totalSessions) return;

      const nextCount = target.completedSessions + 1;
      const pct = nextCount / target.totalSessions;
      const nextStatus: RehabPackageRecord["renewalStatus"] =
        nextCount >= target.totalSessions
          ? "Completed"
          : pct >= 0.8
            ? "Auto-Renewal Trigger"
            : "On Track";

      setPackages((prev) =>
        prev.map((p) =>
          p.id === pkgId
            ? {
                ...p,
                completedSessions: nextCount,
                renewalStatus: nextStatus,
              }
            : p
        )
      );

      if (
        nextStatus === "Auto-Renewal Trigger" &&
        target.renewalStatus !== "Auto-Renewal Trigger"
      ) {
        const firstName = target.patientName.split(" ")[0];
        const renewalRem: AutomatedReminderItem = {
          id: `REM-${nextRemNumRef.current++}`,
          caseId: pkgId,
          patientName: target.patientName,
          phone: target.phone,
          messageType: "Package Renewal Alert",
          scheduledTime: `Today, ${formatTimeAmPm()}`,
          channel: "WhatsApp",
          status: "Scheduled",
          clinicianName: target.clinicianName,
          visitSlot: target.nextSessionSlot,
          messageBody: `Hello ${firstName}, you have completed ${nextCount} of ${target.totalSessions} sessions in your ${target.protocolName} with ${target.clinicianName}. Reply YES if you would like to continue seamlessly with your next care plan.`,
          isLiveNew: true,
        };
        setReminders((prev) => [
          renewalRem,
          ...prev.map((r) => ({ ...r, isLiveNew: false })),
        ]);

        pushToast({
          title: "Package Renewal Alert Queued",
          detail: `${target.patientName} reached ${nextCount}/${target.totalSessions} sessions.`,
          tone: "amber",
        });
      } else {
        pushToast({
          title: "Session Recorded",
          detail: `${target.patientName}: ${nextCount}/${target.totalSessions} sessions completed.`,
          tone: "teal",
        });
      }
    },
    [packages, pushToast]
  );

  const handleResetSession = useCallback(() => {
    toastTimersRef.current.forEach((id) => window.clearTimeout(id));
    toastTimersRef.current = [];

    nextCaseNumRef.current = NEXT_CASE_NUMBER_START;
    nextRemNumRef.current = 9049;
    nextPkgNumRef.current = 807;

    setCases(INITIAL_CASES);
    setClinicians(INITIAL_CLINICIANS);
    setPackages(INITIAL_PACKAGES);
    setReminders(INITIAL_REMINDERS);
    setBookingsToday(INITIAL_BOOKINGS_TODAY);
    setPostOpCases(INITIAL_POST_OP_CASES);
    setDailyRevenue(INITIAL_DAILY_REVENUE);
    setLocationScope("All Locations");
    setSearchQuery("");
    setActiveQueueFilter("All");
    setSelectedCaseId(null);
    setLastUpdatedClinicianId(null);
    setSimulatorVisible(true);
    setActiveView("operations");
    setResetKey((prev) => prev + 1);
    setToasts([]);

    pushToast({
      title: "Session Restored",
      detail: "Baseline schedule, clinical caseloads, and reminders reset.",
      tone: "teal",
    });
  }, [pushToast]);

  // Apply location scope + search across views
  const query = searchQuery.trim().toLowerCase();

  const visibleCases = useMemo(() => {
    return cases.filter((row) => {
      if (
        locationScope !== "All Locations" &&
        row.locationScope !== locationScope
      ) {
        return false;
      }
      if (!query) return true;
      return (
        row.id.toLowerCase().includes(query) ||
        row.patientName.toLowerCase().includes(query) ||
        row.conditionProtocol.toLowerCase().includes(query) ||
        row.clinicianName.toLowerCase().includes(query) ||
        row.zoneLabel.toLowerCase().includes(query)
      );
    });
  }, [cases, locationScope, query]);

  const visiblePackages = useMemo(() => {
    return packages.filter((p) => {
      if (!query) return true;
      return (
        p.id.toLowerCase().includes(query) ||
        p.patientName.toLowerCase().includes(query) ||
        p.protocolName.toLowerCase().includes(query) ||
        p.clinicianName.toLowerCase().includes(query)
      );
    });
  }, [packages, query]);

  const visibleReminders = useMemo(() => {
    return reminders.filter((item) => {
      if (!query) return true;
      return (
        item.patientName.toLowerCase().includes(query) ||
        item.messageType.toLowerCase().includes(query) ||
        item.caseId.toLowerCase().includes(query) ||
        item.clinicianName.toLowerCase().includes(query)
      );
    });
  }, [reminders, query]);

  const renewalTriggerCount = useMemo(
    () =>
      packages.filter((p) => p.renewalStatus === "Auto-Renewal Trigger").length,
    [packages]
  );

  const activeCase = selectedCaseId
    ? cases.find((c) => c.id === selectedCaseId) ?? null
    : null;

  return (
    <div className="flex min-h-screen bg-[#FAFAFA] text-zinc-950">
      <Sidebar
        activeView={activeView}
        onSelectView={setActiveView}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((prev) => !prev)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        liveQueueCount={cases.length}
        renewalTriggerCount={renewalTriggerCount}
        remindersCount={reminders.length}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeader
          activeView={activeView}
          locationScope={locationScope}
          onLocationChange={setLocationScope}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          simulatorVisible={simulatorVisible}
          onToggleSimulator={handleToggleSimulator}
          onResetSession={handleResetSession}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        <ToastStack toasts={toasts} onDismiss={dismissToast} />

        <main className="flex-1 p-4 lg:p-5">
          {activeView === "patient-experience" && (
            <PatientExperienceView
              resetKey={resetKey}
              peekNextCaseId={peekNextCaseId}
              onIntakeComplete={handleIntakeComplete}
              onViewInDashboard={() => setActiveView("operations")}
            />
          )}

          {activeView === "operations" && (
            <div className="space-y-4">
              <KpiStrip
                bookingsToday={bookingsToday}
                postOpCases={postOpCases}
                dailyRevenue={dailyRevenue}
              />

              <div
                className={`grid grid-cols-1 items-start gap-4 ${
                  simulatorVisible
                    ? "lg:grid-cols-[minmax(0,1fr)_352px]"
                    : "grid-cols-1"
                }`}
              >
                <LiveQueueView
                  cases={visibleCases}
                  activeFilter={activeQueueFilter}
                  onFilterChange={setActiveQueueFilter}
                  onSelectCase={(intake) => setSelectedCaseId(intake.id)}
                />

                {simulatorVisible && (
                  <WhatsAppPanel
                    resetKey={resetKey}
                    peekNextCaseId={peekNextCaseId}
                    onIntakeComplete={handleIntakeComplete}
                  />
                )}
              </div>
            </div>
          )}

          {activeView === "roster" && (
            <RosterPackagesView
              packages={visiblePackages}
              onLogSession={handleLogSession}
            />
          )}

          {activeView === "dispatch" && (
            <TherapistDispatchView
              clinicians={clinicians}
              lastUpdatedClinicianId={lastUpdatedClinicianId}
            />
          )}

          {activeView === "reminders" && (
            <AutomatedRemindersView reminders={visibleReminders} />
          )}
        </main>
      </div>

      <PatientDossierDrawer
        activeCase={activeCase}
        clinicians={clinicians}
        onClose={() => setSelectedCaseId(null)}
        onMarkCheckedIn={handleMarkCheckedIn}
        onTriggerReminder={handleTriggerReminder}
        onReassignClinician={handleReassignClinician}
      />
    </div>
  );
}
