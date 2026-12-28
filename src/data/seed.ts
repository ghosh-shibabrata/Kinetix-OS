import type {
  AutomatedReminderItem,
  ChatTranscriptItem,
  ClinicalCategory,
  Clinician,
  ClinicianId,
  IntakeCase,
  LocalityZone,
  LocationScope,
  RehabPackageRecord,
  VisitModality,
  WaitlistPatient,
} from "@/types/kinetix";

export const INITIAL_BOOKINGS_TODAY = 18;
export const INITIAL_POST_OP_CASES = 4;
export const INITIAL_DAILY_REVENUE = 48500;
export const NEW_BOOKING_REVENUE_INCREMENT = 3500;
export const NEXT_CASE_NUMBER_START = 2049;

export const LOCATION_SCOPES: ReadonlyArray<LocationScope> = [
  "All Locations",
  "Main Hospital Wing",
  "Home Care Fleet",
  "Tele-Rehab",
];

export const MODALITY_OPTIONS: ReadonlyArray<{
  value: VisitModality;
  shortLabel: string;
  hint: string;
}> = [
  {
    value: "Hospital Clinic Visit",
    shortLabel: "Hospital Clinic Visit",
    hint: "Main Hospital Wing",
  },
  {
    value: "Home Visit Dispatch",
    shortLabel: "Home Visit Dispatch",
    hint: "Mobile clinician unit",
  },
  {
    value: "Online Tele-Rehab",
    shortLabel: "Online Tele-Rehab",
    hint: "Encrypted video session",
  },
];

export const CATEGORY_OPTIONS: ReadonlyArray<{
  value: ClinicalCategory;
  isPriority: boolean;
  protocolHint: string;
}> = [
  {
    value: "Post-Surgical Rehab",
    isPriority: true,
    protocolHint: "SLA < 2 min triage",
  },
  {
    value: "Spine & Orthopedic",
    isPriority: false,
    protocolHint: "Disc, cervical & joint",
  },
  {
    value: "Sports Recovery",
    isPriority: false,
    protocolHint: "Ligament & return-to-play",
  },
  {
    value: "Neuro / Geriatric",
    isPriority: false,
    protocolHint: "Balance & gait protocol",
  },
];

export const LOCALITY_ZONES: ReadonlyArray<LocalityZone> = [
  "South Delhi / GK",
  "Golf Course Rd",
  "Vasant Vihar",
];

export const AVAILABLE_SLOTS: ReadonlyArray<string> = [
  "Today, 16:00",
  "Today, 18:30",
  "Tomorrow, 10:00",
  "Tomorrow, 11:30",
];

export const SAMPLE_PATIENT = {
  name: "Vikramaditya Mehta",
  phone: "+91 00000 00000",
};

export const INITIAL_CLINICIANS: Clinician[] = [
  {
    id: "ananya",
    name: "Dr. Ananya Sen",
    initials: "AS",
    role: "Post-Op Lead",
    credentials: "MPT (Orthopaedics & Post-Surgical)",
    specializations: ["ACL Reconstruction", "Total Knee Replacement", "Spinal Fusion"],
    modalities: ["Hospital Clinic Visit", "Online Tele-Rehab", "Home Visit Dispatch"],
    zones: ["Main Wing - Suite 02", "South Delhi / GK (Critical Override)"],
    bookedSlots: 7,
    dailyCapacity: 9,
    activeCaseload: 24,
    nextAvailableSlot: "Today, 16:00",
    availableSlots: [
      "Today, 16:00",
      "Today, 18:30",
      "Tomorrow, 10:00",
      "Tomorrow, 11:30",
    ],
  },
  {
    id: "kabir",
    name: "Dr. Kabir Mehta",
    initials: "KM",
    role: "Orthopedic & Spine",
    credentials: "MPT (Musculoskeletal & Sports)",
    specializations: ["Lumbar Decompression", "Sports Ligament", "Cervical Rehab"],
    modalities: ["Hospital Clinic Visit", "Online Tele-Rehab"],
    zones: ["Main Wing - Suite 04", "Tele-Rehab Hub"],
    bookedSlots: 6,
    dailyCapacity: 8,
    activeCaseload: 19,
    nextAvailableSlot: "Today, 18:30",
    availableSlots: [
      "Today, 18:30",
      "Tomorrow, 10:00",
      "Tomorrow, 11:30",
      "Tomorrow, 15:00",
    ],
  },
  {
    id: "rohan",
    name: "Dr. Rohan Das",
    initials: "RD",
    role: "Home Care Fleet",
    credentials: "BPT, COMT (Community Rehabilitation)",
    specializations: ["Post-Discharge Home Care", "Senior Mobility", "Joint Mobilization"],
    modalities: ["Home Visit Dispatch"],
    zones: ["South Delhi / GK", "Golf Course Rd", "Vasant Vihar"],
    bookedSlots: 5,
    dailyCapacity: 7,
    activeCaseload: 15,
    nextAvailableSlot: "Tomorrow, 10:00",
    availableSlots: [
      "Tomorrow, 10:00",
      "Tomorrow, 11:30",
      "Tomorrow, 14:30",
      "Tomorrow, 17:00",
    ],
  },
  {
    id: "meera",
    name: "Dr. Meera Nair",
    initials: "MN",
    role: "Neuro & Mobility",
    credentials: "MPT (Neurological Physiotherapy)",
    specializations: ["Stroke Recovery", "Parkinson's Gait", "Vestibular Rehab"],
    modalities: ["Hospital Clinic Visit", "Online Tele-Rehab", "Home Visit Dispatch"],
    zones: ["Main Wing - Neuro Lab", "Vasant Vihar"],
    bookedSlots: 4,
    dailyCapacity: 8,
    activeCaseload: 16,
    nextAvailableSlot: "Today, 17:00",
    availableSlots: [
      "Today, 17:00",
      "Tomorrow, 10:00",
      "Tomorrow, 12:00",
      "Tomorrow, 16:00",
    ],
  },
];

export function resolveLocationScope(
  modality: VisitModality
): Exclude<LocationScope, "All Locations"> {
  if (modality === "Home Visit Dispatch") return "Home Care Fleet";
  if (modality === "Online Tele-Rehab") return "Tele-Rehab";
  return "Main Hospital Wing";
}

export function resolveClinicianRouting(
  modality: VisitModality,
  category: ClinicalCategory
): {
  clinicianId: ClinicianId;
  clinicianName: string;
  clinicianRole: string;
  clinicianInitials: string;
  routingRule: string;
} {
  if (category === "Post-Surgical Rehab") {
    return {
      clinicianId: "ananya",
      clinicianName: "Dr. Ananya Sen",
      clinicianRole: "Post-Op Lead",
      clinicianInitials: "AS",
      routingRule: "CRITICAL_POST_OP_OVERRIDE -> Assigned to Post-Op Lead (SLA < 2m)",
    };
  }
  if (modality === "Home Visit Dispatch") {
    return {
      clinicianId: "rohan",
      clinicianName: "Dr. Rohan Das",
      clinicianRole: "Home Care Fleet",
      clinicianInitials: "RD",
      routingRule: "FLEET_DISPATCH_RULE -> Assigned to active Home Care Fleet clinician",
    };
  }
  if (category === "Neuro / Geriatric") {
    return {
      clinicianId: "meera",
      clinicianName: "Dr. Meera Nair",
      clinicianRole: "Neuro & Mobility",
      clinicianInitials: "MN",
      routingRule: "NEURO_PROTOCOL_RULE -> Assigned to Neuro & Mobility Lead",
    };
  }
  return {
    clinicianId: "kabir",
    clinicianName: "Dr. Kabir Mehta",
    clinicianRole: "Orthopedic & Spine",
    clinicianInitials: "KM",
    routingRule: "ORTHO_SPINE_RULE -> Assigned to Orthopedic & Spine specialist",
  };
}

export function buildSeedTranscript(params: {
  caseId: string;
  patientName: string;
  modality: VisitModality;
  category: ClinicalCategory;
  zone?: LocalityZone;
  slot: string;
  clinicianName: string;
  clinicianRole: string;
  isPriority: boolean;
  timeShort: string;
}): ChatTranscriptItem[] {
  const {
    caseId,
    patientName,
    modality,
    category,
    zone,
    slot,
    clinicianName,
    clinicianRole,
    isPriority,
    timeShort,
  } = params;

  const list: ChatTranscriptItem[] = [
    {
      id: `${caseId}-t1`,
      sender: "system",
      text: "Welcome to Kinetix Physio & Rehab. Select your preferred care modality to initiate clinical intake.",
      timestamp: `${timeShort}:01`,
    },
    {
      id: `${caseId}-t2`,
      sender: "patient",
      text: modality,
      timestamp: `${timeShort}:08`,
    },
    {
      id: `${caseId}-t3`,
      sender: "system",
      text: "Select the clinical category that best describes your requirement.",
      timestamp: `${timeShort}:09`,
    },
    {
      id: `${caseId}-t4`,
      sender: "patient",
      text: category,
      timestamp: `${timeShort}:15`,
    },
  ];

  if (modality === "Home Visit Dispatch" && zone) {
    list.push(
      {
        id: `${caseId}-t5`,
        sender: "system",
        text: "Specify dispatch locality for fleet scheduling.",
        timestamp: `${timeShort}:16`,
      },
      {
        id: `${caseId}-t6`,
        sender: "patient",
        text: zone,
        timestamp: `${timeShort}:22`,
      }
    );
  }

  list.push(
    {
      id: `${caseId}-t7`,
      sender: "system",
      text: "Select an available consultation window.",
      timestamp: `${timeShort}:23`,
    },
    {
      id: `${caseId}-t8`,
      sender: "patient",
      text: slot,
      timestamp: `${timeShort}:28`,
    },
    {
      id: `${caseId}-t9`,
      sender: "system",
      text: `Booking confirmed for ${patientName}. Record synchronized with clinical operations desk.`,
      timestamp: `${timeShort}:34`,
      confirmation: {
        caseId,
        patientName,
        modality,
        category,
        isPriority,
        zone,
        slot,
        clinicianName,
        clinicianRole,
        protocolNote: isPriority
          ? "Priority post-surgical triage alert dispatched to lead clinician."
          : "Standard clinical onboarding protocol initialized.",
        prepInstruction:
          modality === "Home Visit Dispatch"
            ? "Maintain clear 2m x 2m floor area and keep prior discharge/imaging reports accessible."
            : modality === "Online Tele-Rehab"
              ? "Ensure camera frames torso and affected joint. Encrypted session link dispatches 30 minutes prior."
              : "Arrive 10 minutes early at Main Hospital Wing reception with prior imaging or surgical summary.",
      },
    }
  );

  return list;
}

export const INITIAL_CASES: IntakeCase[] = [
  {
    id: "KR-2048",
    timestamp: "10:42 AM",
    patientName: "Arjun Malhotra",
    phone: "+91 00000 00000",
    conditionProtocol: "ACL Reconstruction Rehab",
    modality: "Hospital Clinic Visit",
    locationScope: "Main Hospital Wing",
    zoneLabel: "Clinic Wing - Suite 02",
    category: "Post-Surgical Rehab",
    priority: "Critical Post-Op",
    clinicianId: "ananya",
    clinicianName: "Dr. Ananya Sen",
    clinicianRole: "Post-Op Lead",
    clinicianInitials: "AS",
    packageLabel: "Session 3 of 12",
    packageCompleted: 3,
    packageTotal: 12,
    packageValueInr: 36000,
    status: "Checked In",
    slot: "Today, 11:00",
    painScore: "6 / 10 (VAS)",
    mobilityScore: "ROM 78° flexion",
    referringSurgeon: "Dr. R. K. Malhotra, Dept. of Orthopaedics",
    clinicalNotes: "Week 2 post-op ACL autograft. Mild effusion noted; isometric quad activation progressing cleanly.",
    routingRule: "CRITICAL_POST_OP_OVERRIDE -> Assigned to Post-Op Lead (SLA < 2m)",
    transcript: buildSeedTranscript({
      caseId: "KR-2048",
      patientName: "Arjun Malhotra",
      modality: "Hospital Clinic Visit",
      category: "Post-Surgical Rehab",
      slot: "Today, 11:00",
      clinicianName: "Dr. Ananya Sen",
      clinicianRole: "Post-Op Lead",
      isPriority: true,
      timeShort: "10:41",
    }),
    recoveryTrend: [
      { sessionLabel: "S1", dateLabel: "14 Dec", painVas: 8, romDeg: 52 },
      { sessionLabel: "S2", dateLabel: "19 Dec", painVas: 7, romDeg: 64 },
      { sessionLabel: "S3", dateLabel: "28 Dec", painVas: 6, romDeg: 78 },
    ],
    soapNotes: [
      {
        id: "soap-2048-1",
        dateLabel: "19 Dec 2026",
        clinicianName: "Dr. Ananya Sen",
        painVas: 7,
        romDeg: 64,
        subjective: "Mild anterior knee soreness after morning ambulation; icing helps.",
        objective: "Active flexion 64 deg, trace effusion, intact surgical dressing.",
        assessment: "Early post-ACL progression on target for Week 1 milestones.",
        plan: "Continue quad sets, heel slides, and straight-leg raises 3x daily.",
      },
      {
        id: "soap-2048-2",
        dateLabel: "28 Dec 2026",
        clinicianName: "Dr. Ananya Sen",
        painVas: 6,
        romDeg: 78,
        subjective: "Reports improved confidence on stairs with knee brace.",
        objective: "Active flexion 78 deg (+14 deg), good patellar glide, no redness.",
        assessment: "Steady range-of-motion gain with reduced guarding.",
        plan: "Progress to mini-squats (0-30 deg) and stationary bike warm-up.",
      },
    ],
    consent: {
      signed: true,
      signedAt: "14 Dec 2026, 10:15 AM",
      allergies: "None reported",
      surgicalHistory: "Right ACL reconstruction (10 Dec 2026)",
      primaryPainArea: "Right knee anterior joint line",
    },
    documents: [
      {
        id: "doc-2048-1",
        title: "ACL_Surgical_Discharge_Summary.pdf",
        category: "Discharge Note",
        uploadedAt: "14 Dec 2026",
        sizeLabel: "420 KB",
      },
      {
        id: "doc-2048-2",
        title: "Right_Knee_MRI_Report.pdf",
        category: "Imaging",
        uploadedAt: "14 Dec 2026",
        sizeLabel: "1.1 MB",
      },
    ],
  },
  {
    id: "KR-2047",
    timestamp: "10:18 AM",
    patientName: "Kavita Deshmukh",
    phone: "+91 00000 00000",
    conditionProtocol: "Lumbar Spine Decompression",
    modality: "Hospital Clinic Visit",
    locationScope: "Main Hospital Wing",
    zoneLabel: "Clinic Wing - Suite 04",
    category: "Spine & Orthopedic",
    priority: "Standard",
    clinicianId: "kabir",
    clinicianName: "Dr. Kabir Mehta",
    clinicianRole: "Orthopedic & Spine",
    clinicianInitials: "KM",
    packageLabel: "Session 7 of 8",
    packageCompleted: 7,
    packageTotal: 8,
    packageValueInr: 24000,
    status: "Confirmed",
    slot: "Today, 14:30",
    painScore: "3 / 10 (VAS)",
    mobilityScore: "SLR 72° bilateral",
    referringSurgeon: "Dr. P. Narayanan, Spine Unit",
    clinicalNotes: "L4-L5 radiculopathy significantly reduced. Auto-renewal notice flagged at 87.5% package completion.",
    routingRule: "ORTHO_SPINE_RULE -> Assigned to Orthopedic & Spine specialist",
    transcript: buildSeedTranscript({
      caseId: "KR-2047",
      patientName: "Kavita Deshmukh",
      modality: "Hospital Clinic Visit",
      category: "Spine & Orthopedic",
      slot: "Today, 14:30",
      clinicianName: "Dr. Kabir Mehta",
      clinicianRole: "Orthopedic & Spine",
      isPriority: false,
      timeShort: "10:17",
    }),
    recoveryTrend: [
      { sessionLabel: "S1", dateLabel: "02 Dec", painVas: 8, romDeg: 45 },
      { sessionLabel: "S3", dateLabel: "10 Dec", painVas: 6, romDeg: 56 },
      { sessionLabel: "S5", dateLabel: "18 Dec", painVas: 4, romDeg: 66 },
      { sessionLabel: "S7", dateLabel: "28 Dec", painVas: 3, romDeg: 72 },
    ],
    soapNotes: [
      {
        id: "soap-2047-1",
        dateLabel: "18 Dec 2026",
        clinicianName: "Dr. Kabir Mehta",
        painVas: 4,
        romDeg: 66,
        subjective: "Sitting tolerance improved from 20 minutes to 50 minutes.",
        objective: "SLR 66 deg bilateral; reduced lumbar paraspinal spasm.",
        assessment: "Good response to core stabilization and traction.",
        plan: "Advance bird-dog and hip hinge control; review ergonomic desk setup.",
      },
    ],
    consent: {
      signed: true,
      signedAt: "02 Dec 2026, 09:40 AM",
      allergies: "NSAID sensitivity",
      surgicalHistory: "None",
      primaryPainArea: "Lower lumbar spine (L4-L5)",
    },
    documents: [
      {
        id: "doc-2047-1",
        title: "Lumbar_Spine_MRI_L4L5.pdf",
        category: "Imaging",
        uploadedAt: "02 Dec 2026",
        sizeLabel: "980 KB",
      },
    ],
  },
  {
    id: "KR-2046",
    timestamp: "09:54 AM",
    patientName: "Harshvardhan Rao",
    phone: "+91 00000 00000",
    conditionProtocol: "Post-TKR Home Mobilization",
    modality: "Home Visit Dispatch",
    locationScope: "Home Care Fleet",
    zoneLabel: "Home Visit - South Delhi / GK",
    category: "Post-Surgical Rehab",
    priority: "Critical Post-Op",
    clinicianId: "ananya",
    clinicianName: "Dr. Ananya Sen",
    clinicianRole: "Post-Op Lead",
    clinicianInitials: "AS",
    packageLabel: "Session 2 of 10",
    packageCompleted: 2,
    packageTotal: 10,
    packageValueInr: 32000,
    status: "Confirmed",
    slot: "Today, 15:30",
    painScore: "7 / 10 (VAS)",
    mobilityScore: "Walker-assisted 12m",
    referringSurgeon: "Dr. S. Krishnan, Joint Replacement",
    clinicalNotes: "Day 6 post bilateral knee replacement. Critical home dispatch cleared with portable cryo-unit.",
    routingRule: "CRITICAL_POST_OP_OVERRIDE -> Assigned to Post-Op Lead (SLA < 2m)",
    transcript: buildSeedTranscript({
      caseId: "KR-2046",
      patientName: "Harshvardhan Rao",
      modality: "Home Visit Dispatch",
      category: "Post-Surgical Rehab",
      zone: "South Delhi / GK",
      slot: "Today, 15:30",
      clinicianName: "Dr. Ananya Sen",
      clinicianRole: "Post-Op Lead",
      isPriority: true,
      timeShort: "09:53",
    }),
    recoveryTrend: [
      { sessionLabel: "S1", dateLabel: "22 Dec", painVas: 8, romDeg: 55 },
      { sessionLabel: "S2", dateLabel: "28 Dec", painVas: 7, romDeg: 68 },
    ],
    soapNotes: [
      {
        id: "soap-2046-1",
        dateLabel: "22 Dec 2026",
        clinicianName: "Dr. Ananya Sen",
        painVas: 8,
        romDeg: 55,
        subjective: "Mild stiffness upon waking; pain well controlled with medication.",
        objective: "Walker-assisted ambulation 12m; knee flexion 55 deg.",
        assessment: "Safe early home mobilization post bilateral TKR.",
        plan: "Cryotherapy 15 min post session and ankle pump hourly.",
      },
    ],
    consent: {
      signed: true,
      signedAt: "22 Dec 2026, 11:05 AM",
      allergies: "None reported",
      surgicalHistory: "Bilateral Total Knee Replacement (16 Dec 2026)",
      primaryPainArea: "Bilateral knee joints",
    },
    documents: [
      {
        id: "doc-2046-1",
        title: "TKR_Orthopaedic_Protocol.pdf",
        category: "Discharge Note",
        uploadedAt: "22 Dec 2026",
        sizeLabel: "510 KB",
      },
    ],
  },
  {
    id: "KR-2045",
    timestamp: "09:31 AM",
    patientName: "Nandini Iyer",
    phone: "+91 00000 00000",
    conditionProtocol: "Post-Stroke Gait Retraining",
    modality: "Home Visit Dispatch",
    locationScope: "Home Care Fleet",
    zoneLabel: "Home Visit - Vasant Vihar",
    category: "Neuro / Geriatric",
    priority: "Standard",
    clinicianId: "rohan",
    clinicianName: "Dr. Rohan Das",
    clinicianRole: "Home Care Fleet",
    clinicianInitials: "RD",
    packageLabel: "Session 16 of 20",
    packageCompleted: 16,
    packageTotal: 20,
    packageValueInr: 52000,
    status: "Checked In",
    slot: "Today, 10:00",
    painScore: "2 / 10 (VAS)",
    mobilityScore: "Berg Balance 41/56",
    referringSurgeon: "Dr. A. Sengupta, Neurology",
    clinicalNotes: "Independent sit-to-stand achieved. Caregiver balance exercises reviewed for home continuity.",
    routingRule: "FLEET_DISPATCH_RULE -> Assigned to active Home Care Fleet clinician",
    transcript: buildSeedTranscript({
      caseId: "KR-2045",
      patientName: "Nandini Iyer",
      modality: "Home Visit Dispatch",
      category: "Neuro / Geriatric",
      zone: "Vasant Vihar",
      slot: "Today, 10:00",
      clinicianName: "Dr. Rohan Das",
      clinicianRole: "Home Care Fleet",
      isPriority: false,
      timeShort: "09:30",
    }),
    recoveryTrend: [
      { sessionLabel: "S1", dateLabel: "19 Nov", painVas: 5, romDeg: 40 },
      { sessionLabel: "S6", dateLabel: "01 Dec", painVas: 4, romDeg: 58 },
      { sessionLabel: "S12", dateLabel: "14 Dec", painVas: 3, romDeg: 70 },
      { sessionLabel: "S16", dateLabel: "28 Dec", painVas: 2, romDeg: 82 },
    ],
    soapNotes: [
      {
        id: "soap-2045-1",
        dateLabel: "28 Dec 2026",
        clinicianName: "Dr. Rohan Das",
        painVas: 2,
        romDeg: 82,
        subjective: "Family reports independent indoor transfers with minimal supervision.",
        objective: "Berg Balance 41/56; smoother heel-strike symmetry.",
        assessment: "High adherence yielding measurable gait recovery.",
        plan: "Begin supervised outdoor curb training; discuss renewal plan.",
      },
    ],
    consent: {
      signed: true,
      signedAt: "19 Nov 2026, 08:50 AM",
      allergies: "None reported",
      surgicalHistory: "Ischemic stroke recovery (Oct 2026)",
      primaryPainArea: "Left hemiparetic shoulder & ankle",
    },
    documents: [
      {
        id: "doc-2045-1",
        title: "Neurology_Rehab_Referral.pdf",
        category: "Referral",
        uploadedAt: "19 Nov 2026",
        sizeLabel: "340 KB",
      },
    ],
  },
  {
    id: "KR-2044",
    timestamp: "09:12 AM",
    patientName: "Rohan Kulkarni",
    phone: "+91 00000 00000",
    conditionProtocol: "Rotator Cuff Return-to-Play",
    modality: "Online Tele-Rehab",
    locationScope: "Tele-Rehab",
    zoneLabel: "Tele-Rehab - Encrypted Video",
    category: "Sports Recovery",
    priority: "Standard",
    clinicianId: "kabir",
    clinicianName: "Dr. Kabir Mehta",
    clinicianRole: "Orthopedic & Spine",
    clinicianInitials: "KM",
    packageLabel: "Session 4 of 10",
    packageCompleted: 4,
    packageTotal: 10,
    packageValueInr: 25000,
    status: "Pending",
    slot: "Today, 17:30",
    painScore: "4 / 10 (VAS)",
    mobilityScore: "Overhead abd 135°",
    referringSurgeon: "Self-referred (Club Sports Medicine)",
    clinicalNotes: "Awaiting pre-session resistance band check confirmation via WhatsApp link.",
    routingRule: "ORTHO_SPINE_RULE -> Assigned to Orthopedic & Spine specialist",
    transcript: buildSeedTranscript({
      caseId: "KR-2044",
      patientName: "Rohan Kulkarni",
      modality: "Online Tele-Rehab",
      category: "Sports Recovery",
      slot: "Today, 17:30",
      clinicianName: "Dr. Kabir Mehta",
      clinicianRole: "Orthopedic & Spine",
      isPriority: false,
      timeShort: "09:11",
    }),
    recoveryTrend: [
      { sessionLabel: "S1", dateLabel: "10 Dec", painVas: 6, romDeg: 105 },
      { sessionLabel: "S2", dateLabel: "17 Dec", painVas: 5, romDeg: 120 },
      { sessionLabel: "S4", dateLabel: "28 Dec", painVas: 4, romDeg: 135 },
    ],
    soapNotes: [
      {
        id: "soap-2044-1",
        dateLabel: "17 Dec 2026",
        clinicianName: "Dr. Kabir Mehta",
        painVas: 5,
        romDeg: 120,
        subjective: "Less night discomfort when lying on right side.",
        objective: "Overhead abduction 120 deg without scapular hiking.",
        assessment: "Good rotator cuff endurance build.",
        plan: "Increase band tension to medium; avoid overhead serving for 2 weeks.",
      },
    ],
    consent: {
      signed: false,
      signedAt: "Pending pre-visit signature",
      allergies: "None reported",
      surgicalHistory: "None",
      primaryPainArea: "Right shoulder supraspinatus",
    },
    documents: [
      {
        id: "doc-2044-1",
        title: "Shoulder_Ultrasound_Summary.pdf",
        category: "Imaging",
        uploadedAt: "10 Dec 2026",
        sizeLabel: "290 KB",
      },
    ],
  },
  {
    id: "KR-2043",
    timestamp: "08:47 AM",
    patientName: "Sunita Chatterjee",
    phone: "+91 00000 00000",
    conditionProtocol: "Vestibular Balance Protocol",
    modality: "Online Tele-Rehab",
    locationScope: "Tele-Rehab",
    zoneLabel: "Tele-Rehab - Encrypted Video",
    category: "Neuro / Geriatric",
    priority: "Standard",
    clinicianId: "meera",
    clinicianName: "Dr. Meera Nair",
    clinicianRole: "Neuro & Mobility",
    clinicianInitials: "MN",
    packageLabel: "Session 8 of 10",
    packageCompleted: 8,
    packageTotal: 10,
    packageValueInr: 28000,
    status: "Confirmed",
    slot: "Tomorrow, 10:00",
    painScore: "1 / 10 (VAS)",
    mobilityScore: "DGI 20/24",
    referringSurgeon: "Dr. V. Banerjee, Neuro-Otology",
    clinicalNotes: "Gaze stabilization progression well tolerated. 80% milestone reached; renewal prompt queued.",
    routingRule: "NEURO_PROTOCOL_RULE -> Assigned to Neuro & Mobility Lead",
    transcript: buildSeedTranscript({
      caseId: "KR-2043",
      patientName: "Sunita Chatterjee",
      modality: "Online Tele-Rehab",
      category: "Neuro / Geriatric",
      slot: "Tomorrow, 10:00",
      clinicianName: "Dr. Meera Nair",
      clinicianRole: "Neuro & Mobility",
      isPriority: false,
      timeShort: "08:46",
    }),
    recoveryTrend: [
      { sessionLabel: "S1", dateLabel: "05 Dec", painVas: 5, romDeg: 50 },
      { sessionLabel: "S4", dateLabel: "14 Dec", painVas: 3, romDeg: 68 },
      { sessionLabel: "S8", dateLabel: "28 Dec", painVas: 1, romDeg: 85 },
    ],
    soapNotes: [
      {
        id: "soap-2043-1",
        dateLabel: "28 Dec 2026",
        clinicianName: "Dr. Meera Nair",
        painVas: 1,
        romDeg: 85,
        subjective: "Minimal dizziness during quick head turns this week.",
        objective: "DGI improved to 20/24; stable tandem stance 30 seconds.",
        assessment: "Near completion of vestibular protocol.",
        plan: "Transition to maintenance balance drills after session 10.",
      },
    ],
    consent: {
      signed: true,
      signedAt: "05 Dec 2026, 09:20 AM",
      allergies: "None reported",
      surgicalHistory: "None",
      primaryPainArea: "Cervical-vestibular balance",
    },
    documents: [
      {
        id: "doc-2043-1",
        title: "Neuro_Otology_Evaluation.pdf",
        category: "Referral",
        uploadedAt: "05 Dec 2026",
        sizeLabel: "310 KB",
      },
    ],
  },
];

export const INITIAL_PACKAGES: RehabPackageRecord[] = [
  {
    id: "PKG-801",
    patientName: "Arjun Malhotra",
    phone: "+91 00000 00000",
    protocolName: "12-Session Post-Op ACL Protocol",
    clinicianName: "Dr. Ananya Sen",
    modality: "Hospital Clinic Visit",
    totalSessions: 12,
    completedSessions: 3,
    totalValueInr: 36000,
    paidAmountInr: 36000,
    paymentStatus: "Paid",
    nextSessionSlot: "Today, 11:00",
    renewalStatus: "On Track",
    startedDate: "14 Dec 2026",
  },
  {
    id: "PKG-802",
    patientName: "Kavita Deshmukh",
    phone: "+91 00000 00000",
    protocolName: "8-Session Spine Decompression",
    clinicianName: "Dr. Kabir Mehta",
    modality: "Hospital Clinic Visit",
    totalSessions: 8,
    completedSessions: 7,
    totalValueInr: 24000,
    paidAmountInr: 24000,
    paymentStatus: "Paid",
    nextSessionSlot: "Today, 14:30",
    renewalStatus: "Auto-Renewal Trigger",
    startedDate: "02 Dec 2026",
  },
  {
    id: "PKG-803",
    patientName: "Nandini Iyer",
    phone: "+91 00000 00000",
    protocolName: "20-Session Neuro Mobility Program",
    clinicianName: "Dr. Rohan Das",
    modality: "Home Visit Dispatch",
    totalSessions: 20,
    completedSessions: 16,
    totalValueInr: 52000,
    paidAmountInr: 26000,
    paymentStatus: "Deposit Paid",
    nextSessionSlot: "Today, 10:00",
    renewalStatus: "Auto-Renewal Trigger",
    startedDate: "19 Nov 2026",
  },
  {
    id: "PKG-804",
    patientName: "Sunita Chatterjee",
    phone: "+91 00000 00000",
    protocolName: "10-Session Vestibular Rehab",
    clinicianName: "Dr. Meera Nair",
    modality: "Online Tele-Rehab",
    totalSessions: 10,
    completedSessions: 8,
    totalValueInr: 28000,
    paidAmountInr: 28000,
    paymentStatus: "Paid",
    nextSessionSlot: "Tomorrow, 10:00",
    renewalStatus: "Auto-Renewal Trigger",
    startedDate: "05 Dec 2026",
  },
  {
    id: "PKG-805",
    patientName: "Harshvardhan Rao",
    phone: "+91 00000 00000",
    protocolName: "10-Session Post-TKR Home Care",
    clinicianName: "Dr. Ananya Sen",
    modality: "Home Visit Dispatch",
    totalSessions: 10,
    completedSessions: 2,
    totalValueInr: 32000,
    paidAmountInr: 0,
    paymentStatus: "Pending",
    nextSessionSlot: "Today, 15:30",
    renewalStatus: "On Track",
    startedDate: "22 Dec 2026",
  },
  {
    id: "PKG-806",
    patientName: "Rohan Kulkarni",
    phone: "+91 00000 00000",
    protocolName: "10-Session Sports Biomechanics",
    clinicianName: "Dr. Kabir Mehta",
    modality: "Online Tele-Rehab",
    totalSessions: 10,
    completedSessions: 4,
    totalValueInr: 25000,
    paidAmountInr: 10000,
    paymentStatus: "Deposit Paid",
    nextSessionSlot: "Today, 17:30",
    renewalStatus: "On Track",
    startedDate: "10 Dec 2026",
  },
];

export const INITIAL_WAITLIST: WaitlistPatient[] = [
  {
    id: "WL-101",
    patientName: "Devika Sethi",
    phone: "+91 00000 00000",
    condition: "Cervical Disc Pain",
    preferredMode: "Hospital Clinic Visit",
    preferredWindow: "Today, Afternoon",
    offered: false,
  },
  {
    id: "WL-102",
    patientName: "Pranav Joshi",
    phone: "+91 00000 00000",
    condition: "Hamstring Strain",
    preferredMode: "Online Tele-Rehab",
    preferredWindow: "Tomorrow, Morning",
    offered: false,
  },
];

export const REFERRAL_SOURCES: ReadonlyArray<{
  doctor: string;
  department: string;
  patients: number;
  revenueInr: number;
}> = [
  {
    doctor: "Dr. R. K. Malhotra",
    department: "Orthopaedics & ACL",
    patients: 14,
    revenueInr: 468000,
  },
  {
    doctor: "Dr. S. Krishnan",
    department: "Joint Replacement",
    patients: 11,
    revenueInr: 352000,
  },
  {
    doctor: "Dr. P. Narayanan",
    department: "Spine Unit",
    patients: 8,
    revenueInr: 192000,
  },
  {
    doctor: "Direct WhatsApp Discovery",
    department: "Self-Referred",
    patients: 19,
    revenueInr: 494000,
  },
];

export const INITIAL_REMINDERS: AutomatedReminderItem[] = [
  {
    id: "REM-9048",
    caseId: "KR-2048",
    patientName: "Arjun Malhotra",
    phone: "+91 00000 00000",
    messageType: "48h Post-Op Check-in",
    scheduledTime: "Wed, 30 Dec, 11:00 AM",
    channel: "WhatsApp",
    status: "Scheduled",
    clinicianName: "Dr. Ananya Sen",
    visitSlot: "Today, 11:00",
    messageBody:
      "Hello Arjun, this is Kinetix Physio & Rehab checking in 48 hours after your ACL rehab session with Dr. Ananya Sen. Please reply with your comfort level from 1 (minimal pain) to 10 (severe pain) so your physiotherapist can review your recovery before the next visit.",
  },
  {
    id: "REM-9047",
    caseId: "KR-2048",
    patientName: "Arjun Malhotra",
    phone: "+91 00000 00000",
    messageType: "2h Reminder",
    scheduledTime: "Today, 09:00 AM",
    channel: "WhatsApp",
    status: "Delivered",
    clinicianName: "Dr. Ananya Sen",
    visitSlot: "Today, 11:00",
    messageBody:
      "Reminder: Your physiotherapy session with Dr. Ananya Sen begins in 2 hours at 11:00 AM (Main Hospital Wing, Suite 02). Please arrive 10 minutes early and carry your recent surgical summary or imaging reports.",
  },
  {
    id: "REM-9046",
    caseId: "KR-2048",
    patientName: "Arjun Malhotra",
    phone: "+91 00000 00000",
    messageType: "Booking Confirmed",
    scheduledTime: "Today, 10:42 AM",
    channel: "WhatsApp",
    status: "Delivered",
    clinicianName: "Dr. Ananya Sen",
    visitSlot: "Today, 11:00",
    messageBody:
      "Hello Arjun, your ACL Reconstruction Rehab session is confirmed under Case KR-2048 with Dr. Ananya Sen for Today at 11:00 AM. You will receive automatic reminders prior to your visit.",
  },
  {
    id: "REM-9045",
    caseId: "KR-2047",
    patientName: "Kavita Deshmukh",
    phone: "+91 00000 00000",
    messageType: "Package Renewal Alert",
    scheduledTime: "Today, 10:18 AM",
    channel: "WhatsApp",
    status: "Delivered",
    clinicianName: "Dr. Kabir Mehta",
    visitSlot: "Today, 14:30",
    messageBody:
      "Hello Kavita, you have completed 7 of 8 sessions in your Lumbar Spine Decompression plan with Dr. Kabir Mehta. Reply YES if you would like our front desk to reserve your continuation package seamlessly.",
  },
  {
    id: "REM-9044",
    caseId: "KR-2046",
    patientName: "Harshvardhan Rao",
    phone: "+91 00000 00000",
    messageType: "2h Reminder",
    scheduledTime: "Today, 01:30 PM",
    channel: "WhatsApp",
    status: "Scheduled",
    clinicianName: "Dr. Ananya Sen",
    visitSlot: "Today, 15:30",
    messageBody:
      "Reminder: Dr. Ananya Sen is scheduled to visit your South Delhi / GK residence at 3:30 PM today for Post-TKR mobilization. Please keep a clear 2m x 2m floor space and your discharge papers ready.",
  },
  {
    id: "REM-9043",
    caseId: "KR-2043",
    patientName: "Sunita Chatterjee",
    phone: "+91 00000 00000",
    messageType: "24h Reminder",
    scheduledTime: "Today, 10:00 AM",
    channel: "WhatsApp",
    status: "Delivered",
    clinicianName: "Dr. Meera Nair",
    visitSlot: "Tomorrow, 10:00",
    messageBody:
      "Hello Sunita, a friendly reminder for your online Vestibular Balance session with Dr. Meera Nair tomorrow at 10:00 AM. Your private video link will arrive 30 minutes before the session. Reply R to reschedule.",
  },
];

export function formatInr(value: number): string {
  return `₹${value.toLocaleString("en-IN")}`;
}

export function formatTimeAmPm(): string {
  return new Date()
    .toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })
    .toUpperCase();
}

export function formatTimestampMs(): string {
  const now = new Date();
  const base = now.toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  });
  const ms = String(now.getMilliseconds()).padStart(3, "0");
  return `${base}.${ms}`;
}

export function formatShort24h(): string {
  return new Date().toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}
