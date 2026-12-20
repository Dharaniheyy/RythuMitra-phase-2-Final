export type Language = 'en' | 'te' | 'hi';

export type UserRole = 'farmer' | 'buyer' | 'market_admin';

export type CropQuality = 'Grade A' | 'Grade B' | 'Grade C';

export type PriceUnit = 'per kg' | 'per quintal';

export type RequestStatus =
  | 'Pending'
  | 'Accepted'
  | 'Picked Up'
  | 'Delivered'
  | 'Paid'
  | 'Rejected'
  | 'Cancelled';

export type DisputeStatus = 'Open' | 'Under Review' | 'Resolved' | 'Closed';

export interface UserAddress {
  houseNumber: string;
  streetName: string;
  villageOrTown: string;
  city: string;
  district: string;
  state: string;
  pinCode: string;
}

export type AccountStatus = 'active' | 'deactivated' | 'blocked';

export interface BuyerVerification {
  phoneVerified: boolean;
  emailVerified?: boolean;
  verifiedMethod?: 'email-password' | 'firebase-sms-otp' | 'sandbox-otp';
  gstin?: string;
  tradeLicenceFileName?: string;
  tradeLicenceVerified: boolean;
  documentType?: string;
  issuingAuthority?: string;
  documentLicenceNumber?: string;
  verifiedAt?: string;
  adminStatus?: 'pending' | 'approved' | 'rejected';
  adminNote?: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export interface UserAccount {
  id: string;
  fullName: string;
  username: string;
  email: string;
  phone: string;
  password?: string; // Only used in seed/demo client form, never returned by API
  role: UserRole;
  address: UserAddress;
  approved: boolean;
  hasLocalPassword?: boolean;
  accountStatus?: AccountStatus;
  blockReason?: string;
  managedMarketId?: string;
  createdAt: string;
  verification?: BuyerVerification;
  ratingAvg?: number;
  ratingCount?: number;
  flaggedLowRating?: boolean;
}

export interface PriceHistoryEntry {
  pricePerKg: number;
  pricePerQuintal: number;
  updatedAt: string;
  updatedBy: string;
}

export interface MarketCropPrice {
  id: string;
  cropName: string;
  pricePerKg: number;
  pricePerQuintal: number;
  unit: PriceUnit;
  qualityAccepted: CropQuality[];
  maxCapacityKg: number;
  marketFeePercent: number;
  lastUpdated: string;
  updatedByAdminId: string;
  history: PriceHistoryEntry[];
}

export interface MarketRecord {
  id: string;
  marketName: string;
  marketLocation: string;
  city: string;
  district: string;
  state: string;
  pinCode: string;
  adminId: string;
  crops: MarketCropPrice[];
}

export interface FarmerCropListing {
  id: string;
  farmerId: string;
  farmerName: string;
  farmerPhone: string;
  farmerAddress: UserAddress;
  cropName: string;
  variety?: string;
  quantityKg: number;
  quality: CropQuality;
  expectedPricePerKg: number;
  harvestDate: string;
  farmLocation: string;
  city: string;
  district: string;
  createdAt: string;
  flagged?: boolean;
  reportReason?: string;
  photoGrade?: 'Grade A' | 'Grade B';
  photoConfidence?: number;
}

export interface BuyerRequirement {
  id: string;
  buyerId: string;
  buyerName: string;
  buyerOrganization: string;
  buyerPhone: string;
  buyerAddress: UserAddress;
  cropName: string;
  variety?: string;
  requiredQuantityKg: number;
  requiredQuality: CropQuality;
  expectedPricePerKg: number;
  buyerLocation: string;
  city: string;
  district: string;
  deliveryDate: string;
  additionalRequirements: string;
  createdAt: string;
  flagged?: boolean;
  buyerVerified?: boolean;
  buyerRatingAvg?: number;
  buyerFlaggedLowRating?: boolean;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  text: string;
  timestamp: string;
}

export interface PaymentReceipt {
  receiptId: string;
  razorpayOrderId: string;
  razorpayPaymentId: string;
  amountInr: number;
  method: 'UPI (Sandbox)' | 'NetBanking (Sandbox)' | 'Card (Sandbox)';
  paidAt: string;
  buyerName: string;
  farmerName: string;
  cropName: string;
  quantityKg: number;
  mode: 'sandbox';
  type?: 'advance' | 'final';
  advancePercent?: number;
  advanceDeductedInr?: number;
  totalOrderAmountInr?: number;
}

export interface OrderRating {
  stars: number;
  comment: string;
  ratedByUserId: string;
  ratedAt: string;
}

export interface TradeRequest {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: 'farmer' | 'buyer';
  senderAddress: UserAddress;
  receiverId: string;
  receiverName: string;
  receiverRole: 'farmer' | 'buyer';
  receiverAddress: UserAddress;
  cropName: string;
  variety?: string;
  quantityKg: number;
  quality: CropQuality;
  offeredPricePerKg: number;
  relatedListingId?: string;
  dateOfRequest: string;
  status: RequestStatus;
  notes: string;
  messages: ChatMessage[];
  acceptedAt?: string;
  pickedUpAt?: string;
  deliveredAt?: string;
  advancePaidAt?: string;
  advanceReceipt?: PaymentReceipt;
  paidAt?: string;
  paymentReceipt?: PaymentReceipt;
  rating?: OrderRating;
  disputeId?: string;
  lowOfferWarning?: boolean;
}

export interface DisputeContactEntry {
  id: string;
  senderName: string;
  targetParty: 'Farmer' | 'Buyer' | 'Both';
  message: string;
  timestamp: string;
}

export interface DisputeRecord {
  id: string;
  orderId: string;
  raisedByUserId: string;
  raisedByName: string;
  raisedByRole: 'farmer' | 'buyer';
  reason: string;
  description: string;
  evidenceUrl?: string;
  adminContactLog?: DisputeContactEntry[];
  status: DisputeStatus;
  resolutionNote?: string;
  createdAt: string;
  updatedAt: string;
  closedAt?: string;
}

export interface MandiFetchErrorLog {
  timestamp: string;
  cropName: string;
  source: 'data.gov.in';
  error: string;
}

export interface MandiHealthReport {
  checkedAt: string;
  totalMarkets: number;
  totalCropQuotes: number;
  marketsWithPrices: number;
  emptyMarkets: Array<{ id: string; marketName: string; district: string }>;
  uniqueCommodities: string[];
  dataGovKeyConfigured: boolean;
  liveApiStatus: 'ok' | 'unconfigured' | 'error';
  lastLiveFetchAt?: string;
  recentFetchErrors: MandiFetchErrorLog[];
  csvFallbackAvailable: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  actorName: string;
  actorRole: UserRole | 'anonymous';
  action: string;
  method: string;
  path: string;
  statusCode: number;
  details?: string;
}

export interface MandiMarketQuote {
  marketId: string;
  marketName: string;
  city: string;
  district: string;
  state: string;
  distanceKm: number;
  modalPricePerKg: number;
  minPricePerKg: number;
  maxPricePerKg: number;
  arrivalDate: string;
  source: 'data.gov.in' | 'agmarknet-cache';
}

export interface ForecastDay {
  dayIndex: number;
  dateLabel: string;
  predictedPricePerKg: number;
  lowerBound: number;
  upperBound: number;
}

export interface DemandAreaStat {
  area: string;
  district: string;
  totalDemandKg: number;
  buyerCount: number;
  avgOfferedPricePerKg: number;
}

export interface PriceGuidanceResult {
  cropName: string;
  dataSource: 'data.gov.in' | 'agmarknet-cache';
  nearestMarkets: MandiMarketQuote[];
  fairPriceRange: {
    minPerKg: number;
    maxPerKg: number;
    medianPerKg: number;
  };
  historicalSeries: Array<{ date: string; pricePerKg: number }>;
  forecast7Day: ForecastDay[];
  mapePercent: number;
  modelName: string;
  demandByArea: DemandAreaStat[];
}

export interface PhotoGradeResult {
  grade: 'Grade A' | 'Grade B';
  confidence: number;
  metrics: {
    vibrancyScore: number;
    blemishRatio: number;
    uniformityScore: number;
    brightnessMean: number;
  };
  summaryEn: string;
  summaryTe: string;
  summaryHi: string;
}

export interface VehicleOption {
  id: string;
  nameEn: string;
  nameTe: string;
  nameHi: string;
  capacityKg: number;
  ratePerKm: number;
  loadingChargePerTon: number;
}

export interface SellingOpportunityEvaluation {
  id: string;
  type: 'market' | 'buyer';
  destinationName: string;
  locationLabel: string;
  district: string;
  distanceKm: number;
  offeredPricePerKg: number;
  sellableQuantityKg: number;
  qualityMatch: boolean;
  quantityAccepted: boolean;
  grossRevenue: number;
  transportCost: number;
  loadingUnloadingCost: number;
  marketFeeCost: number;
  otherSellingCost: number;
  spoilageLossCost: number;
  spoilagePercent: number;
  netEarnings: number;
  netPerKg: number;
  vehicleUsed: string;
  buyerRecord?: BuyerRequirement;
  marketRecord?: MarketRecord;
}

export interface ActivityLogItem {
  id: string;
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  actionEn: string;
  actionTe: string;
  actionHi?: string;
}
