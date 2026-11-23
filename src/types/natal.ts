/**
 * Core domain types for the HKBP Naposobulung Christmas Digital Invitation & Fundraising App.
 */

export interface SiteConfig {
  appName: string;
  churchName: string;
  resortName: string;
  regionName: string;
  logoPath: string;
  ogTitlePrefix: string;
  ogDescription: string;
  /** Optional custom MP3 path in /public (e.g. "/audio/natal-instrument.mp3"). Falls back to built-in Web Audio carol synth. */
  audioSrc?: string;
  audioTitle: string;
}

export interface EventScheduleConfig {
  coverTitle: string;
  coverSubtitle: string;
  themeLabel: string;
  themeVerse: string;
  themeReference: string;
  subTheme: string;
  greetingTitle: string;
  introParagraphs: string[];
  dayDateDisplay: string;
  timeDisplay: string;
  /** ISO-8601 date-time with timezone offset (e.g. "2026-12-19T17:00:00+07:00"). */
  isoStartDate: string;
  venueName: string;
  venueAddress: string;
  googleMapsUrl: string;
  dressCode: string;
}

export interface CoreCommitteeMember {
  role: string;
  name: string;
  cityOrOrigin?: string;
}

export interface CommitteeSection {
  id: string;
  name: string;
  coordinator: string;
  members?: string[];
}

export interface CommitteeConfig {
  termTitle: string;
  core: CoreCommitteeMember[];
  sections: CommitteeSection[];
}

export interface Signatory {
  role: string;
  name: string;
  titleNote?: string;
  signatureImage: string;
}

export interface EndorsementConfig {
  locationAndDate: string;
  topHeading: string;
  topSubheading: string;
  middleHeading: string;
  stampImage?: string;
  ketuaBph?: Signatory;
  ketua: Signatory;
  sekretaris: Signatory;
  paniroi?: Signatory;
  paniroiRemaja?: Signatory;
  paniroiNaposo?: Signatory;
  pendeta: Signatory;
}

export interface BankAccount {
  id: string;
  bankName: string;
  shortCode: string;
  accountNumber: string;
  accountHolder: string;
  accentColor: 'blue' | 'navy' | 'amber' | 'teal';
}

export interface QrisConfig {
  enabled: boolean;
  merchantName: string;
  nmid: string;
  imageSrc: string;
  downloadFileName: string;
}

export interface WhatsAppConfirmationConfig {
  treasurerName: string;
  phoneNumber: string;
  suggestedAmounts: number[];
}

export interface BudgetEstimationItem {
  id: string;
  sectionName: string;
  amount: number;
}

export interface DonationConfig {
  appealTitle: string;
  appealMessage: string;
  transparencyNotes: string[];
  proofRequirementNote?: string;
  costEstimations?: BudgetEstimationItem[];
  accounts: BankAccount[];
  qris: QrisConfig;
  whatsapp: WhatsAppConfirmationConfig;
}

export type AttendanceStatus = 'hadir' | 'belum_bisa';

export type WishReactionType = 'amin' | 'love';

export interface WishEntry {
  id: string;
  name: string;
  domisili: string;
  attendance: AttendanceStatus;
  message: string;
  createdAt: string;
  aminCount?: number;
  loveCount?: number;
}

export interface InvitedGuestEntry {
  id: string;
  name: string;
  createdAt: string;
}

export type DonationVerificationStatus = 'pending' | 'verified' | 'rejected';

export interface DonationConfirmationEntry {
  id: string;
  confirmationCode: string;
  donorName: string;
  amount: number;
  bankId: string;
  bankName: string;
  note: string;
  proofPath: string;
  proofSignedUrl?: string | null;
  status: DonationVerificationStatus;
  createdAt: string;
}

export interface DonationSummaryStats {
  totalCount: number;
  pendingCount: number;
  verifiedCount: number;
  rejectedCount: number;
  verifiedAmount: number;
  pendingAmount: number;
}

export interface NatalConfig {
  site: SiteConfig;
  event: EventScheduleConfig;
  committee: CommitteeConfig;
  endorsement: EndorsementConfig;
  donation: DonationConfig;
  initialWishes: WishEntry[];
}
