import {
  boolean,
  doublePrecision,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
} from 'drizzle-orm/pg-core';
import type {
  BuyerVerification,
  ChatMessage,
  DisputeContactEntry,
  MarketCropPrice,
  OrderRating,
  PaymentReceipt,
  UserAddress,
} from '../types.ts';

export const users = pgTable('users', {
  id: text('id').primaryKey(),
  uid: text('uid').notNull().unique(),
  fullName: text('full_name').notNull(),
  username: text('username').notNull().unique(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  passwordHash: text('password_hash').notNull(),
  role: text('role').notNull(),
  address: jsonb('address').$type<UserAddress>().notNull(),
  approved: boolean('approved').notNull().default(true),
  accountStatus: text('account_status').notNull().default('active'),
  blockReason: text('block_reason'),
  managedMarketId: text('managed_market_id'),
  createdAt: text('created_at').notNull(),
  verification: jsonb('verification').$type<BuyerVerification>(),
  ratingAvg: doublePrecision('rating_avg'),
  ratingCount: integer('rating_count'),
  flaggedLowRating: boolean('flagged_low_rating').default(false),
  pendingOtp: text('pending_otp'),
  otpExpiresAt: doublePrecision('otp_expires_at'),
  updatedAt: timestamp('updated_at').defaultNow(),
});

export const markets = pgTable('markets', {
  id: text('id').primaryKey(),
  marketName: text('market_name').notNull(),
  marketLocation: text('market_location').notNull(),
  city: text('city').notNull(),
  district: text('district').notNull(),
  state: text('state').notNull(),
  pinCode: text('pin_code').notNull(),
  adminId: text('admin_id').notNull(),
  crops: jsonb('crops').$type<MarketCropPrice[]>().notNull(),
  createdAt: timestamp('created_at').defaultNow(),
});

export const farmerCrops = pgTable('farmer_crops', {
  id: text('id').primaryKey(),
  farmerId: text('farmer_id')
    .references(() => users.id)
    .notNull(),
  farmerName: text('farmer_name').notNull(),
  farmerPhone: text('farmer_phone').notNull(),
  farmerAddress: jsonb('farmer_address').$type<UserAddress>().notNull(),
  cropName: text('crop_name').notNull(),
  variety: text('variety'),
  quantityKg: doublePrecision('quantity_kg').notNull(),
  quality: text('quality').notNull(),
  expectedPricePerKg: doublePrecision('expected_price_per_kg').notNull(),
  harvestDate: text('harvest_date').notNull(),
  farmLocation: text('farm_location').notNull(),
  city: text('city').notNull(),
  district: text('district').notNull(),
  createdAt: text('created_at').notNull(),
  flagged: boolean('flagged').default(false),
  reportReason: text('report_reason'),
  photoGrade: text('photo_grade'),
  photoConfidence: doublePrecision('photo_confidence'),
});

export const buyerRequirements = pgTable('buyer_requirements', {
  id: text('id').primaryKey(),
  buyerId: text('buyer_id')
    .references(() => users.id)
    .notNull(),
  buyerName: text('buyer_name').notNull(),
  buyerOrganization: text('buyer_organization').notNull(),
  buyerPhone: text('buyer_phone').notNull(),
  buyerAddress: jsonb('buyer_address').$type<UserAddress>().notNull(),
  cropName: text('crop_name').notNull(),
  variety: text('variety'),
  requiredQuantityKg: doublePrecision('required_quantity_kg').notNull(),
  requiredQuality: text('required_quality').notNull(),
  expectedPricePerKg: doublePrecision('expected_price_per_kg').notNull(),
  buyerLocation: text('buyer_location').notNull(),
  city: text('city').notNull(),
  district: text('district').notNull(),
  deliveryDate: text('delivery_date').notNull(),
  additionalRequirements: text('additional_requirements').notNull(),
  createdAt: text('created_at').notNull(),
  flagged: boolean('flagged').default(false),
  buyerVerified: boolean('buyer_verified').default(false),
  buyerRatingAvg: doublePrecision('buyer_rating_avg'),
  buyerFlaggedLowRating: boolean('buyer_flagged_low_rating').default(false),
});

export const tradeRequests = pgTable('trade_requests', {
  id: text('id').primaryKey(),
  senderId: text('sender_id')
    .references(() => users.id)
    .notNull(),
  senderName: text('sender_name').notNull(),
  senderRole: text('sender_role').notNull(),
  senderAddress: jsonb('sender_address').$type<UserAddress>().notNull(),
  receiverId: text('receiver_id')
    .references(() => users.id)
    .notNull(),
  receiverName: text('receiver_name').notNull(),
  receiverRole: text('receiver_role').notNull(),
  receiverAddress: jsonb('receiver_address').$type<UserAddress>().notNull(),
  cropName: text('crop_name').notNull(),
  variety: text('variety'),
  quantityKg: doublePrecision('quantity_kg').notNull(),
  quality: text('quality').notNull(),
  offeredPricePerKg: doublePrecision('offered_price_per_kg').notNull(),
  relatedListingId: text('related_listing_id'),
  dateOfRequest: text('date_of_request').notNull(),
  status: text('status').notNull(),
  notes: text('notes').notNull(),
  messages: jsonb('messages').$type<ChatMessage[]>().notNull(),
  acceptedAt: text('accepted_at'),
  pickedUpAt: text('picked_up_at'),
  deliveredAt: text('delivered_at'),
  advancePaidAt: text('advance_paid_at'),
  advanceReceipt: jsonb('advance_receipt').$type<PaymentReceipt>(),
  paidAt: text('paid_at'),
  paymentReceipt: jsonb('payment_receipt').$type<PaymentReceipt>(),
  rating: jsonb('rating').$type<OrderRating>(),
  disputeId: text('dispute_id'),
  lowOfferWarning: boolean('low_offer_warning').default(false),
  createdAt: timestamp('created_at').defaultNow(),
});

export const disputes = pgTable('disputes', {
  id: text('id').primaryKey(),
  orderId: text('order_id')
    .references(() => tradeRequests.id)
    .notNull(),
  raisedByUserId: text('raised_by_user_id')
    .references(() => users.id)
    .notNull(),
  raisedByName: text('raised_by_name').notNull(),
  raisedByRole: text('raised_by_role').notNull(),
  reason: text('reason').notNull(),
  description: text('description').notNull(),
  evidenceUrl: text('evidence_url'),
  adminContactLog: jsonb('admin_contact_log').$type<DisputeContactEntry[]>(),
  status: text('status').notNull(),
  resolutionNote: text('resolution_note'),
  createdAt: text('created_at').notNull(),
  updatedAt: text('updated_at').notNull(),
  closedAt: text('closed_at'),
});

export const auditLogs = pgTable('audit_logs', {
  id: text('id').primaryKey(),
  timestamp: text('timestamp').notNull(),
  userId: text('user_id').notNull(),
  actorName: text('actor_name').notNull(),
  actorRole: text('actor_role').notNull(),
  action: text('action').notNull(),
  method: text('method').notNull(),
  path: text('path').notNull(),
  statusCode: integer('status_code').notNull(),
  details: text('details'),
});

export const activityLogs = pgTable('activity_logs', {
  id: text('id').primaryKey(),
  timestamp: text('timestamp').notNull(),
  actorName: text('actor_name').notNull(),
  actorRole: text('actor_role').notNull(),
  actionEn: text('action_en').notNull(),
  actionTe: text('action_te').notNull(),
  actionHi: text('action_hi'),
});

export const customCrops = pgTable('custom_crops', {
  name: text('name').primaryKey(),
  createdAt: timestamp('created_at').defaultNow(),
});
