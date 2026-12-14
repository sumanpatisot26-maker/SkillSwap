export type SkillCategory =
  | 'Programming'
  | 'Design'
  | 'Languages'
  | 'Music'
  | 'Academics'
  | 'Data & AI';

export type SkillLevel = 'Beginner' | 'Intermediate' | 'Advanced';

export type SessionDuration = 30 | 60;

export type BookingStatus = 'Booked' | 'Completed' | 'Cancelled';

export type LedgerType = 'Booking' | 'Refund' | 'Earning';

export type SlotStatus = 'Available' | 'Taken' | 'Past';

export type CityLocation =
  | 'Pune'
  | 'Bengaluru'
  | 'Mumbai'
  | 'Delhi NCR'
  | 'Hyderabad'
  | 'Chennai';

export interface Member {
  id: string;
  name: string;
  role: string;
  location: CityLocation;
  bio: string;
  avatarColor: string;
  initials: string;
}

export interface TimeSlot {
  id: string;
  startTime: number;
  endTime: number;
  bookedByBookingId: string | null;
}

export interface SkillOffer {
  id: string;
  title: string;
  description: string;
  mentorId: string;
  category: SkillCategory;
  level: SkillLevel;
  duration: SessionDuration;
  creditCost: number;
  averageRating: number;
  ratingCount: number;
  slots: TimeSlot[];
  createdAt: number;
}

export interface Booking {
  id: string;
  offerId: string;
  slotId: string;
  learnerId: string;
  mentorId: string;
  skillTitle: string;
  category: SkillCategory;
  duration: SessionDuration;
  creditCost: number;
  startTime: number;
  endTime: number;
  status: BookingStatus;
  createdAt: number;
  cancelledAt?: number;
  completedAt?: number;
  refundAmount?: number;
  rating?: number;
  ratedAt?: number;
}

export interface LedgerEntry {
  id: string;
  memberId: string;
  type: LedgerType;
  amount: number;
  bookingId: string;
  sessionTitle: string;
  description: string;
  createdAt: number;
}

export interface SkillSwapState {
  version: number;
  members: Member[];
  offers: SkillOffer[];
  bookings: Booking[];
  ledger: LedgerEntry[];
  selectedMemberId: string;
  nextBookingSeq: number;
  nextOfferSeq: number;
  nextSlotSeq: number;
  nextLedgerSeq: number;
}

export interface WalletSummary {
  startingCredits: number;
  balance: number;
  ledgerSum: number;
  totalSpent: number;
  totalRefunded: number;
  totalEarned: number;
  isReconciled: boolean;
  entries: LedgerEntry[];
}

export interface EngineSuccess<T = unknown> {
  ok: true;
  state: SkillSwapState;
  message: string;
  data: T;
}

export interface EngineFailure {
  ok: false;
  error: string;
}

export type EngineResult<T = unknown> = EngineSuccess<T> | EngineFailure;

export interface CreateOfferInput {
  title: string;
  description: string;
  category: SkillCategory;
  level: SkillLevel;
  duration: SessionDuration;
  creditCost: number;
  slotStartTimes: number[];
}
