export type AppView =
  | "patient-experience"
  | "operations"
  | "roster"
  | "dispatch"
  | "reminders";

export type LocationScope =
  | "All Locations"
  | "Main Hospital Wing"
  | "Home Care Fleet"
  | "Tele-Rehab";

export type VisitModality =
  | "Hospital Clinic Visit"
  | "Home Visit Dispatch"
  | "Online Tele-Rehab";

export type ClinicalCategory =
  | "Post-Surgical Rehab"
  | "Spine & Orthopedic"
  | "Sports Recovery"
  | "Neuro / Geriatric";

export type LocalityZone =
  | "South Delhi / GK"
  | "Golf Course Rd"
  | "Vasant Vihar";

export type QueueFilter =
  | "All"
  | "Clinic"
  | "Home Visit"
  | "Online"
  | "Post-Op Priority";

export type CaseStatus = "Confirmed" | "Checked In" | "Pending";

export type PriorityLevel = "Critical Post-Op" | "Standard";

export type ClinicianId = "ananya" | "kabir" | "rohan" | "meera";

export interface Clinician {
  id: ClinicianId;
  name: string;
  initials: string;
  role: string;
  credentials: string;
  specializations: string[];
  modalities: VisitModality[];
  zones: string[];
  bookedSlots: number;
  dailyCapacity: number;
  activeCaseload: number;
  nextAvailableSlot: string;
  availableSlots: string[];
}

export interface ChatTranscriptItem {
  id: string;
  sender: "system" | "patient";
  text: string;
  timestamp: string;
  confirmation?: BookingConfirmation;
}

export interface BookingConfirmation {
  caseId: string;
  patientName: string;
  modality: VisitModality;
  category: ClinicalCategory;
  isPriority: boolean;
  zone?: LocalityZone;
  slot: string;
  clinicianName: string;
  clinicianRole: string;
  protocolNote: string;
  prepInstruction: string;
}

export interface IntakeCase {
  id: string;
  timestamp: string;
  patientName: string;
  phone: string;
  conditionProtocol: string;
  modality: VisitModality;
  locationScope: Exclude<LocationScope, "All Locations">;
  zoneLabel: string;
  category: ClinicalCategory;
  priority: PriorityLevel;
  clinicianId: ClinicianId;
  clinicianName: string;
  clinicianRole: string;
  clinicianInitials: string;
  packageLabel: string;
  packageCompleted: number;
  packageTotal: number;
  packageValueInr: number;
  status: CaseStatus;
  slot: string;
  painScore: string;
  mobilityScore: string;
  referringSurgeon: string;
  clinicalNotes: string;
  routingRule: string;
  isLiveNew?: boolean;
  transcript: ChatTranscriptItem[];
}

export interface RehabPackageRecord {
  id: string;
  patientName: string;
  phone: string;
  protocolName: string;
  clinicianName: string;
  modality: VisitModality;
  totalSessions: number;
  completedSessions: number;
  totalValueInr: number;
  nextSessionSlot: string;
  renewalStatus: "On Track" | "Auto-Renewal Trigger" | "Completed";
  startedDate: string;
}

export type ReminderMessageType =
  | "Booking Confirmed"
  | "24h Reminder"
  | "2h Reminder"
  | "48h Post-Op Check-in"
  | "Package Renewal Alert";

export type ReminderDeliveryStatus = "Delivered" | "Scheduled";

export interface AutomatedReminderItem {
  id: string;
  caseId: string;
  patientName: string;
  phone: string;
  messageType: ReminderMessageType;
  scheduledTime: string;
  channel: "WhatsApp";
  status: ReminderDeliveryStatus;
  clinicianName: string;
  visitSlot: string;
  messageBody: string;
  isLiveNew?: boolean;
}

export interface ToastNotice {
  id: string;
  title: string;
  detail: string;
  tone: "teal" | "emerald" | "rose" | "amber";
}

export type SimulatorStep = 1 | 2 | 3 | 4 | 5 | 6;
