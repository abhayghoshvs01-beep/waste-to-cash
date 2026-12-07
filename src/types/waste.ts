export type MaterialCategory = 'Plastics' | 'Paper' | 'Metals' | 'Glass';

export interface MaterialItem {
  id: string;
  name: string;
  category: MaterialCategory;
  ratePerKg: number;
  defaultRatePerKg: number;
  acceptedCondition: string;
  prepTip: string;
  iconKey:
    | 'bottle'
    | 'jug'
    | 'plastic'
    | 'newspaper'
    | 'box'
    | 'document'
    | 'iron'
    | 'steel'
    | 'stainless'
    | 'aluminium'
    | 'can'
    | 'copper'
    | 'brass'
    | 'glass';
}

export const BOOKING_STAGES = [
  'Booking Requested',
  'Booking Confirmed',
  'Collection Agent Assigned',
  'Agent Arrived',
  'Waste Weighed',
  'Reward Calculated',
  'Demo Payout Completed',
] as const;

export type BookingStage = (typeof BOOKING_STAGES)[number];
export type BookingStatus = BookingStage | 'Cancelled';

export interface BookingMaterialLine {
  materialId: string;
  materialName: string;
  category: MaterialCategory;
  rateAtBooking: number;
  estimatedKg: number;
  verifiedKg?: number;
  verifiedRatePerKg?: number;
}

export interface DemoBooking {
  id: string;
  customerId: string;
  customerName: string;
  contactNumber: string;
  pickupAddress: string;
  locality: string;
  postalCode: string;
  preferredDate: string;
  preferredTimeSlot: string;
  additionalInstructions: string;
  items: BookingMaterialLine[];
  estimatedReward: number;
  verifiedReward?: number;
  status: BookingStatus;
  assignedAgentId?: string;
  assignedAgentName?: string;
  createdAt: string;
  updatedAt: string;
  stageHistory: {
    status: BookingStatus;
    timestamp: string;
    note: string;
  }[];
  payoutCompletedAt?: string;
}

export interface DemoTransaction {
  id: string;
  bookingId: string;
  customerName: string;
  amount: number;
  totalKg: number;
  status: 'Simulated Paid';
  methodLabel: string;
  timestamp: string;
  note: string;
}

export interface DemoCustomerProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  defaultAddress: string;
  locality: string;
  postalCode: string;
}

export interface DemoAgent {
  id: string;
  name: string;
  zone: string;
  vehicleLabel: string;
}

export type DemoRole = 'customer' | 'agent' | 'admin';

export interface WasteToCashState {
  version: number;
  materials: MaterialItem[];
  bookings: DemoBooking[];
  transactions: DemoTransaction[];
  customerProfile: DemoCustomerProfile;
  agents: DemoAgent[];
  activeRole: DemoRole;
  recyclingPartnersCount: number;
}
