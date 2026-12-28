"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AutomatedRemindersView } from "@/components/AutomatedRemindersView";
import { ClinicSummaryView } from "@/components/ClinicSummaryView";
import { KpiStrip } from "@/components/KpiStrip";
import { LiveQueueView } from "@/components/LiveQueueView";
import { OnlineSessionModal } from "@/components/OnlineSessionModal";
import { PatientDossierDrawer } from "@/components/PatientDossierDrawer";
import { PatientExperienceView } from "@/components/PatientExperienceView";
import { RosterPackagesView } from "@/components/RosterPackagesView";
import { Sidebar } from "@/components/Sidebar";
import { TherapistDispatchView } from "@/components/TherapistDispatchView";
import { ToastStack } from "@/components/Toast";
import { TopHeader } from "@/components/TopHeader";
import { WelcomeIntro } from "@/components/WelcomeIntro";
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
  INITIAL_WAITLIST,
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
  RecoveryPoint,
  RehabPackageRecord,
  SoapNoteEntry,
  ToastNotice,
  WaitlistPatient,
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
  const [waitlist, setWaitlist] = useState<WaitlistPatient[]>(INITIAL_WAITLIST);

  const [bookingsToday, setBookingsToday] = useState<number>(
    INITIAL_BOOKINGS_TODAY
  );
  const [postOpCases, setPostOpCases] = useState<number>(INITIAL_POST_OP_CASES);
  const [dailyRevenue, setDailyRevenue] = useState<number>(
    INITIAL_DAILY_REVENUE
  );

  const [selectedCaseId, setSelectedCaseId] = useState<string | null>(null);
  const [onlineSessionCaseId, setOnlineSessionCaseId] = useState<string | null>(
    null
  );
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

  const pushReminder = useCallback(
    (item: Omit<AutomatedReminderItem, "id" | "isLiveNew">) => {
      const next: AutomatedReminderItem = {
        ...item,
        id: `REM-${nextRemNumRef.current++}`,
        isLiveNew: true,
      };
      setReminders((prev) => [
        next,
        ...prev.map((r) => ({ ...r, isLiveNew: false })),
      ]);
    },
    []
  );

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
        recoveryTrend: [
          {
            sessionLabel: "S1",
            dateLabel: "Today",
            painVas: payload.isPriority ? 7 : 5,
            romDeg: payload.isPriority ? 58 : 75,
          },
        ],
        soapNotes: [],
        consent: {
          signed: false,
          signedAt: "Pending pre-visit signature",
          allergies: "To be confirmed at intake",
          surgicalHistory: payload.isPriority
            ? "Post-surgical discharge summary pending upload"
            : "None reported yet",
          primaryPainArea: payload.category,
        },
        documents: [],
      };

      setCases((prev) => [
        newCase,
        ...prev.map((row) => ({ ...row, isLiveNew: false })),
      ]);

      setBookingsToday((prev) => prev + 1);
      setDailyRevenue((prev) => prev + NEW_BOOKING_REVENUE_INCREMENT);
      if (payload.isPriority) {
        setPostOpCases((prev) => prev + 1);
      }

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
        paidAmountInr: 0,
        paymentStatus: "Pending",
        nextSessionSlot: payload.slot,
        renewalStatus: "On Track",
        startedDate: "Today",
      };
      setPackages((prev) => [newPkg, ...prev]);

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
      const firstName = intake.patientName.split(" ")[0];
      pushReminder({
        caseId: intake.id,
        patientName: intake.patientName,
        phone: intake.phone,
        messageType: "2h Reminder",
        scheduledTime: `Today, ${formatTimeAmPm()}`,
        channel: "WhatsApp",
        status: "Delivered",
        clinicianName: intake.clinicianName,
        visitSlot: intake.slot,
        messageBody: `Hello ${firstName}, reminder: Your physiotherapy session with ${intake.clinicianName} (${intake.slot}) is coming up soon. Please keep prior reports or imaging handy. Reply if you need assistance finding the clinic.`,
      });
      pushToast({
        title: "2h Reminder Sent",
        detail: `WhatsApp reminder delivered to ${intake.patientName}.`,
        tone: "amber",
      });
    },
    [pushReminder, pushToast]
  );

  const handleSendExercisePlan = useCallback(
    (intake: IntakeCase) => {
      const firstName = intake.patientName.split(" ")[0];
      setCases((prev) =>
        prev.map((row) =>
          row.id === intake.id ? { ...row, hepSent: true } : row
        )
      );
      pushReminder({
        caseId: intake.id,
        patientName: intake.patientName,
        phone: intake.phone,
        messageType: "Exercise Plan",
        scheduledTime: `Today, ${formatTimeAmPm()}`,
        channel: "WhatsApp",
        status: "Delivered",
        clinicianName: intake.clinicianName,
        visitSlot: intake.slot,
        messageBody: `Hello ${firstName}, ${intake.clinicianName} has shared your guided home exercise plan for ${intake.conditionProtocol}. Complete 2 gentle sets daily and stop if pain rises above 5/10.`,
      });
      pushToast({
        title: "Home Exercise Plan Sent",
        detail: `Guided routine delivered to ${intake.patientName} on WhatsApp.`,
        tone: "teal",
      });
    },
    [pushReminder, pushToast]
  );

  const handleAddSoapNote = useCallback(
    (
      caseId: string,
      noteData: Omit<SoapNoteEntry, "id" | "dateLabel" | "clinicianName">,
      point: Omit<RecoveryPoint, "sessionLabel" | "dateLabel">
    ) => {
      const todayShort = new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
      });
      const todayFull = new Date().toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });

      setCases((prev) =>
        prev.map((row) => {
          if (row.id !== caseId) return row;
          const nextIdx = row.recoveryTrend.length + 1;
          const newNote: SoapNoteEntry = {
            ...noteData,
            id: `soap-${Date.now()}`,
            dateLabel: todayFull,
            clinicianName: row.clinicianName,
          };
          return {
            ...row,
            painScore: `${noteData.painVas} / 10 (VAS)`,
            mobilityScore: `ROM ${noteData.romDeg} deg`,
            recoveryTrend: [
              ...row.recoveryTrend,
              {
                sessionLabel: `S${nextIdx}`,
                dateLabel: todayShort,
                painVas: point.painVas,
                romDeg: point.romDeg,
              },
            ],
            soapNotes: [newNote, ...row.soapNotes],
          };
        })
      );

      pushToast({
        title: "Session Note Saved",
        detail: `Recovery chart updated for ${caseId} (Pain ${noteData.painVas}/10, ROM ${noteData.romDeg} deg).`,
        tone: "emerald",
      });
    },
    [pushToast]
  );

  const handleMarkConsentSigned = useCallback(
    (caseId: string) => {
      const stamped = `Today, ${formatTimeAmPm()}`;
      setCases((prev) =>
        prev.map((row) =>
          row.id === caseId
            ? {
                ...row,
                consent: {
                  ...row.consent,
                  signed: true,
                  signedAt: stamped,
                },
              }
            : row
        )
      );
      pushToast({
        title: "Digital Consent Recorded",
        detail: `Patient consent marked signed for ${caseId}.`,
        tone: "emerald",
      });
    },
    [pushToast]
  );

  const handlePreviewDocument = useCallback(
    (docTitle: string) => {
      pushToast({
        title: "Document Ready",
        detail: `Opened secure clinical preview for ${docTitle}.`,
        tone: "teal",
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
        pushReminder({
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
        });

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
    [packages, pushReminder, pushToast]
  );

  const handleSendPaymentLink = useCallback(
    (pkg: RehabPackageRecord) => {
      const balance = Math.max(0, pkg.totalValueInr - pkg.paidAmountInr);
      const firstName = pkg.patientName.split(" ")[0];
      pushReminder({
        caseId: pkg.id,
        patientName: pkg.patientName,
        phone: pkg.phone,
        messageType: "Payment Link",
        scheduledTime: `Today, ${formatTimeAmPm()}`,
        channel: "WhatsApp",
        status: "Delivered",
        clinicianName: pkg.clinicianName,
        visitSlot: pkg.nextSessionSlot,
        messageBody: `Hello ${firstName}, please find your secure UPI payment link for ${formatInr(
          balance
        )} toward ${pkg.protocolName} (UPI: kinetix@upi). Your GST-ready receipt will be shared automatically upon payment.`,
      });
      pushToast({
        title: "UPI Payment Link Sent",
        detail: `${formatInr(balance)} payment link delivered to ${pkg.patientName}.`,
        tone: "emerald",
      });
    },
    [pushReminder, pushToast]
  );

  const handleMarkPackagePaid = useCallback(
    (pkgId: string) => {
      setPackages((prev) =>
        prev.map((p) =>
          p.id === pkgId
            ? { ...p, paidAmountInr: p.totalValueInr, paymentStatus: "Paid" }
            : p
        )
      );
      pushToast({
        title: "Package Marked Paid",
        detail: `Receipt finalized for ${pkgId}.`,
        tone: "emerald",
      });
    },
    [pushToast]
  );

  const handleNotifyOnTheWay = useCallback(
    (clinician: Clinician) => {
      const homeCase = cases.find(
        (c) =>
          c.clinicianId === clinician.id &&
          c.modality === "Home Visit Dispatch"
      );
      const targetName = homeCase?.patientName ?? "Home Visit Patient";
      const firstName = targetName.split(" ")[0];

      pushReminder({
        caseId: homeCase?.id ?? "HOME-FLEET",
        patientName: targetName,
        phone: homeCase?.phone ?? "+91 00000 00000",
        messageType: "On the Way Update",
        scheduledTime: `Today, ${formatTimeAmPm()}`,
        channel: "WhatsApp",
        status: "Delivered",
        clinicianName: clinician.name,
        visitSlot: homeCase?.slot ?? clinician.nextAvailableSlot,
        messageBody: `Hello ${firstName}, ${clinician.name} is now on the way for your home physiotherapy session and will arrive in approximately 20 minutes.`,
      });

      pushToast({
        title: "Arrival Update Sent",
        detail: `${clinician.name}'s 'On the Way' alert sent to ${targetName}.`,
        tone: "teal",
      });
    },
    [cases, pushReminder, pushToast]
  );

  const handleOfferWaitlistSlot = useCallback(
    (patient: WaitlistPatient) => {
      setWaitlist((prev) =>
        prev.map((w) => (w.id === patient.id ? { ...w, offered: true } : w))
      );
      const firstName = patient.patientName.split(" ")[0];
      pushReminder({
        caseId: patient.id,
        patientName: patient.patientName,
        phone: patient.phone,
        messageType: "Waitlist Slot Offer",
        scheduledTime: `Today, ${formatTimeAmPm()}`,
        channel: "WhatsApp",
        status: "Delivered",
        clinicianName: "Kinetix Desk",
        visitSlot: patient.preferredWindow,
        messageBody: `Hello ${firstName}, a priority slot just opened for ${patient.condition} (${patient.preferredMode}, ${patient.preferredWindow}). Reply YES within 30 minutes to confirm this appointment.`,
      });
      pushToast({
        title: "Freed Slot Offered",
        detail: `WhatsApp offer sent to waitlisted patient ${patient.patientName}.`,
        tone: "emerald",
      });
    },
    [pushReminder, pushToast]
  );

  const handleSendVideoLink = useCallback(
    (intake: IntakeCase) => {
      const firstName = intake.patientName.split(" ")[0];
      pushReminder({
        caseId: intake.id,
        patientName: intake.patientName,
        phone: intake.phone,
        messageType: "Video Link Sent",
        scheduledTime: `Today, ${formatTimeAmPm()}`,
        channel: "WhatsApp",
        status: "Delivered",
        clinicianName: intake.clinicianName,
        visitSlot: intake.slot,
        messageBody: `Hello ${firstName}, your encrypted Tele-Rehab video session with ${intake.clinicianName} (${intake.slot}) is ready. Join here: https://meet.kinetix.local/session/${intake.id}`,
      });
      pushToast({
        title: "Video Link Sent on WhatsApp",
        detail: `Private session link delivered to ${intake.patientName}.`,
        tone: "teal",
      });
    },
    [pushReminder, pushToast]
  );

  const handleEndOnlineSession = useCallback(
    (intake: IntakeCase, durationLabel: string) => {
      setOnlineSessionCaseId(null);
      setCases((prev) =>
        prev.map((row) =>
          row.id === intake.id ? { ...row, status: "Checked In" } : row
        )
      );
      pushToast({
        title: `Online Session Ended (${durationLabel})`,
        detail: `${intake.patientName} (${intake.id}) marked completed in Live Operations.`,
        tone: "emerald",
      });
    },
    [pushToast]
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
    setWaitlist(INITIAL_WAITLIST);
    setBookingsToday(INITIAL_BOOKINGS_TODAY);
    setPostOpCases(INITIAL_POST_OP_CASES);
    setDailyRevenue(INITIAL_DAILY_REVENUE);
    setLocationScope("All Locations");
    setSearchQuery("");
    setActiveQueueFilter("All");
    setSelectedCaseId(null);
    setOnlineSessionCaseId(null);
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
  const onlineSessionCase = onlineSessionCaseId
    ? cases.find((c) => c.id === onlineSessionCaseId) ?? null
    : null;

  return (
    <div className="flex min-h-screen w-full max-w-full overflow-x-clip bg-[#FAFAFA] text-zinc-950">
      <WelcomeIntro />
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

        <main className="w-full min-w-0 flex-1 p-3 sm:p-4 lg:p-5">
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
                  onStartOnlineSession={(intake) =>
                    setOnlineSessionCaseId(intake.id)
                  }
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
              onSendPaymentLink={handleSendPaymentLink}
              onMarkPackagePaid={handleMarkPackagePaid}
            />
          )}

          {activeView === "dispatch" && (
            <TherapistDispatchView
              clinicians={clinicians}
              lastUpdatedClinicianId={lastUpdatedClinicianId}
              onNotifyOnTheWay={handleNotifyOnTheWay}
            />
          )}

          {activeView === "reminders" && (
            <AutomatedRemindersView reminders={visibleReminders} />
          )}

          {activeView === "summary" && (
            <ClinicSummaryView
              cases={cases}
              waitlist={waitlist}
              onOfferWaitlistSlot={handleOfferWaitlistSlot}
            />
          )}
        </main>
      </div>

      <PatientDossierDrawer
        activeCase={activeCase}
        clinicians={clinicians}
        onClose={() => setSelectedCaseId(null)}
        onMarkCheckedIn={handleMarkCheckedIn}
        onTriggerReminder={handleTriggerReminder}
        onSendExercisePlan={handleSendExercisePlan}
        onStartOnlineSession={(intake) => {
          setSelectedCaseId(null);
          setOnlineSessionCaseId(intake.id);
        }}
        onReassignClinician={handleReassignClinician}
        onAddSoapNote={handleAddSoapNote}
        onMarkConsentSigned={handleMarkConsentSigned}
        onPreviewDocument={handlePreviewDocument}
      />

      <OnlineSessionModal
        activeCase={onlineSessionCase}
        onClose={() => setOnlineSessionCaseId(null)}
        onSendVideoLink={handleSendVideoLink}
        onSaveSessionNote={handleAddSoapNote}
        onEndSession={handleEndOnlineSession}
      />
    </div>
  );
}
