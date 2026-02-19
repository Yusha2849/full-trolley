
export enum AppRole {
  CUSTOMER = 'CUSTOMER',
  ADMIN = 'ADMIN',
  DRIVER = 'DRIVER'
}

export interface UserAddress {
  id: string;
  label: string;
  address: string;
}

export interface Category {
  id: string;
  name: string;
  parentId?: string; // For hierarchy
  itemCount: number;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  unit: string;
  image: string;
  stock: number;
  promo?: boolean;
  promoPrice?: number;
  popularity: number; // 1-100 scale
  rating: number; // 1-5 scale
  sku?: string;
}

export interface CartItem extends Product {
  quantity: number;
}

export type PaymentMethod = 'CARD' | 'WALLET' | 'EFT' | 'VOUCHER';

export interface DeliverySlot {
  id: string;
  day: 'Today' | 'Tomorrow';
  timeRange: string;
  isAvailable: boolean;
  feeModifier?: number;
}

export interface Order {
  id: string;
  status: 'PLACED' | 'PACKED' | 'OUT_FOR_DELIVERY' | 'DELIVERED';
  items: CartItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  date: string;
  address: string;
  paymentMethod: PaymentMethod;
  driver?: Driver;
  deliveredAt?: string;
  estimatedArrival?: string; // e.g., "14:30"
  selectedSlot?: DeliverySlot;
  refundAmount?: number;
  creditApplied?: number;
}

export interface RegisteredUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  joinDate: string;
  totalOrders: number;
  totalSpend: number;
  loyaltyPoints: number;
  status: 'ACTIVE' | 'FLAGGED' | 'BANNED';
}

export interface Driver {
  id: string;
  name: string;
  email: string;
  phone: string;
  vehicle: string;
  status: 'AVAILABLE' | 'ON_SHIFT' | 'OFFLINE';
  location: { lat: number; lng: number };
  rating: number;
  totalDeliveries: number;
  onboardedDate: string;
  performanceScore: number; // 0-100
}

export interface Shift {
  id: string;
  driverId: string;
  driverName: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'SCHEDULED' | 'ACTIVE' | 'COMPLETED';
}

export interface Promotion {
  id: string;
  title: string;
  description: string;
  discountType: 'PERCENT' | 'FIXED' | 'BOGO';
  value: number;
  startDate: string;
  endDate: string;
  active: boolean;
  targetCategory?: string;
}

export interface Campaign {
  id: string;
  name: string;
  channel: 'PUSH' | 'EMAIL' | 'SMS';
  segment: 'ALL' | 'INACTIVE' | 'HIGH_SPENDERS';
  message: string;
  scheduledDate: string;
  status: 'DRAFT' | 'SENT' | 'SCHEDULED';
}

export interface PromoCode {
  id: string;
  code: string;
  discount: number;
  minSpend: number;
  maxUses: number;
  usedCount: number;
  expiryDate: string;
}

export interface UserProfile {
  name: string;
  email: string;
  phone?: string;
  points: number;
  lastGamePlayed?: string;
  subscription: 'NONE' | 'UNLIMITED';
  addresses: UserAddress[];
  defaultAddressId: string;
  loyaltyCardNumber?: string;
  communicationPreferences: {
    push: boolean;
    sms: boolean;
    email: boolean;
  };
}

export type DisputeStatus = 'PENDING' | 'UNDER_REVIEW' | 'RESOLVED' | 'REJECTED';
export type DisputeReason = 'MISSING' | 'DAMAGED' | 'INCORRECT' | 'POOR_QUALITY' | 'OTHER';
export type ResolutionPreference = 'REFUND' | 'CREDIT' | 'REPLACEMENT';

export interface Dispute {
  id: string;
  orderId: string;
  itemIds?: string[]; // Empty if disputing entire order
  reason: DisputeReason;
  description: string;
  status: DisputeStatus;
  resolutionPreference: ResolutionPreference;
  images: string[]; // URLs or Base64
  createdAt: string;
  aiComment?: string;
}
