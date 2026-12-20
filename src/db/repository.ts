import { desc, eq, ilike, or } from 'drizzle-orm';
import { db } from './index.ts';
import {
  activityLogs,
  auditLogs,
  buyerRequirements,
  customCrops,
  disputes,
  farmerCrops,
  markets,
  tradeRequests,
  users,
} from './schema.ts';
import {
  INITIAL_ACTIVITY_LOGS,
  INITIAL_BUYER_REQUIREMENTS,
  INITIAL_FARMER_CROPS,
  INITIAL_MARKETS,
  INITIAL_TRADE_REQUESTS,
  INITIAL_USERS,
} from '../data/seedData.ts';
import { AP_YARD_MARKETS } from '../data/apCsvMandiData.ts';
import { hashPassword, type StoredUserRecord } from '../../server/security.ts';
import type {
  AccountStatus,
  ActivityLogItem,
  AuditLogEntry,
  BuyerRequirement,
  CropQuality,
  DisputeRecord,
  DisputeStatus,
  FarmerCropListing,
  MarketCropPrice,
  MarketRecord,
  TradeRequest,
  UserAddress,
  UserRole,
} from '../types.ts';

export interface DataRepository {
  ensureSeeded(): Promise<void>;
  listUsers(): Promise<StoredUserRecord[]>;
  getUserById(id: string): Promise<StoredUserRecord | null>;
  getUserByUid(uid: string): Promise<StoredUserRecord | null>;
  findUserByIdentifier(identifier: string, role?: UserRole): Promise<StoredUserRecord | null>;
  hasDuplicateUser(username: string, email: string): Promise<boolean>;
  createUser(user: StoredUserRecord & { uid?: string }): Promise<StoredUserRecord>;
  upsertFirebaseUser(params: {
    uid: string;
    email: string;
    fullName: string;
    role?: UserRole;
  }): Promise<StoredUserRecord>;
  updateUser(id: string, patch: Partial<StoredUserRecord>): Promise<StoredUserRecord | null>;

  listMarkets(): Promise<MarketRecord[]>;
  getMarketById(id: string): Promise<MarketRecord | null>;
  createMarket(market: MarketRecord): Promise<MarketRecord>;
  updateMarketCrops(id: string, crops: MarketCropPrice[]): Promise<MarketRecord | null>;

  listFarmerCrops(): Promise<FarmerCropListing[]>;
  getFarmerCropById(id: string): Promise<FarmerCropListing | null>;
  createFarmerCrop(listing: FarmerCropListing): Promise<FarmerCropListing>;
  updateFarmerCrop(id: string, patch: Partial<FarmerCropListing>): Promise<FarmerCropListing | null>;
  deleteFarmerCrop(id: string): Promise<boolean>;

  listBuyerRequirements(): Promise<BuyerRequirement[]>;
  getBuyerRequirementById(id: string): Promise<BuyerRequirement | null>;
  createBuyerRequirement(req: BuyerRequirement): Promise<BuyerRequirement>;
  deleteBuyerRequirement(id: string): Promise<boolean>;

  listTradeRequests(): Promise<TradeRequest[]>;
  getTradeRequestById(id: string): Promise<TradeRequest | null>;
  createTradeRequest(order: TradeRequest): Promise<TradeRequest>;
  updateTradeRequest(id: string, patch: Partial<TradeRequest>): Promise<TradeRequest | null>;

  listDisputes(): Promise<DisputeRecord[]>;
  getDisputeById(id: string): Promise<DisputeRecord | null>;
  createDispute(dispute: DisputeRecord): Promise<DisputeRecord>;
  updateDispute(id: string, patch: Partial<DisputeRecord>): Promise<DisputeRecord | null>;

  listAuditLogs(): Promise<AuditLogEntry[]>;
  addAuditLog(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): Promise<AuditLogEntry>;

  listActivityLogs(): Promise<ActivityLogItem[]>;
  listCustomCrops(): Promise<string[]>;
  addCustomCrop(name: string): Promise<void>;
}

const DEFAULT_FIREBASE_ADDRESS: UserAddress = {
  houseNumber: '1-101',
  streetName: 'Main Mandi Road',
  villageOrTown: 'Tadikonda',
  city: 'Guntur',
  district: 'Guntur',
  state: 'Andhra Pradesh',
  pinCode: '522236',
};

function mapUserRow(row: typeof users.$inferSelect): StoredUserRecord {
  return {
    id: row.id,
    fullName: row.fullName,
    username: row.username,
    email: row.email,
    phone: row.phone,
    passwordHash: row.passwordHash,
    role: row.role as UserRole,
    address: row.address,
    approved: row.approved,
    accountStatus: (row.accountStatus as AccountStatus) || 'active',
    blockReason: row.blockReason ?? undefined,
    managedMarketId: row.managedMarketId ?? undefined,
    createdAt: row.createdAt,
    verification: row.verification ?? undefined,
    ratingAvg: row.ratingAvg ?? undefined,
    ratingCount: row.ratingCount ?? undefined,
    flaggedLowRating: row.flaggedLowRating ?? false,
    pendingOtp: row.pendingOtp ?? undefined,
    otpExpiresAt: row.otpExpiresAt ?? undefined,
  };
}

function mapMarketRow(row: typeof markets.$inferSelect): MarketRecord {
  return {
    id: row.id,
    marketName: row.marketName,
    marketLocation: row.marketLocation,
    city: row.city,
    district: row.district,
    state: row.state,
    pinCode: row.pinCode,
    adminId: row.adminId,
    crops: row.crops,
  };
}

function mapFarmerCropRow(row: typeof farmerCrops.$inferSelect): FarmerCropListing {
  return {
    id: row.id,
    farmerId: row.farmerId,
    farmerName: row.farmerName,
    farmerPhone: row.farmerPhone,
    farmerAddress: row.farmerAddress,
    cropName: row.cropName,
    variety: row.variety ?? undefined,
    quantityKg: row.quantityKg,
    quality: row.quality as CropQuality,
    expectedPricePerKg: row.expectedPricePerKg,
    harvestDate: row.harvestDate,
    farmLocation: row.farmLocation,
    city: row.city,
    district: row.district,
    createdAt: row.createdAt,
    flagged: row.flagged ?? false,
    reportReason: row.reportReason ?? undefined,
    photoGrade: (row.photoGrade as 'Grade A' | 'Grade B' | null) ?? undefined,
    photoConfidence: row.photoConfidence ?? undefined,
  };
}

function mapBuyerReqRow(row: typeof buyerRequirements.$inferSelect): BuyerRequirement {
  return {
    id: row.id,
    buyerId: row.buyerId,
    buyerName: row.buyerName,
    buyerOrganization: row.buyerOrganization,
    buyerPhone: row.buyerPhone,
    buyerAddress: row.buyerAddress,
    cropName: row.cropName,
    variety: row.variety ?? undefined,
    requiredQuantityKg: row.requiredQuantityKg,
    requiredQuality: row.requiredQuality as CropQuality,
    expectedPricePerKg: row.expectedPricePerKg,
    buyerLocation: row.buyerLocation,
    city: row.city,
    district: row.district,
    deliveryDate: row.deliveryDate,
    additionalRequirements: row.additionalRequirements,
    createdAt: row.createdAt,
    flagged: row.flagged ?? false,
    buyerVerified: row.buyerVerified ?? false,
    buyerRatingAvg: row.buyerRatingAvg ?? undefined,
    buyerFlaggedLowRating: row.buyerFlaggedLowRating ?? false,
  };
}

function mapTradeRequestRow(row: typeof tradeRequests.$inferSelect): TradeRequest {
  return {
    id: row.id,
    senderId: row.senderId,
    senderName: row.senderName,
    senderRole: row.senderRole as 'farmer' | 'buyer',
    senderAddress: row.senderAddress,
    receiverId: row.receiverId,
    receiverName: row.receiverName,
    receiverRole: row.receiverRole as 'farmer' | 'buyer',
    receiverAddress: row.receiverAddress,
    cropName: row.cropName,
    variety: row.variety ?? undefined,
    quantityKg: row.quantityKg,
    quality: row.quality as CropQuality,
    offeredPricePerKg: row.offeredPricePerKg,
    relatedListingId: row.relatedListingId ?? undefined,
    dateOfRequest: row.dateOfRequest,
    status: row.status as TradeRequest['status'],
    notes: row.notes,
    messages: row.messages,
    acceptedAt: row.acceptedAt ?? undefined,
    pickedUpAt: row.pickedUpAt ?? undefined,
    deliveredAt: row.deliveredAt ?? undefined,
    advancePaidAt: row.advancePaidAt ?? undefined,
    advanceReceipt: row.advanceReceipt ?? undefined,
    paidAt: row.paidAt ?? undefined,
    paymentReceipt: row.paymentReceipt ?? undefined,
    rating: row.rating ?? undefined,
    disputeId: row.disputeId ?? undefined,
    lowOfferWarning: row.lowOfferWarning ?? false,
  };
}

function mapDisputeRow(row: typeof disputes.$inferSelect): DisputeRecord {
  return {
    id: row.id,
    orderId: row.orderId,
    raisedByUserId: row.raisedByUserId,
    raisedByName: row.raisedByName,
    raisedByRole: row.raisedByRole as 'farmer' | 'buyer',
    reason: row.reason,
    description: row.description,
    evidenceUrl: row.evidenceUrl ?? undefined,
    adminContactLog: row.adminContactLog ?? undefined,
    status: row.status as DisputeStatus,
    resolutionNote: row.resolutionNote ?? undefined,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    closedAt: row.closedAt ?? undefined,
  };
}

function mapAuditRow(row: typeof auditLogs.$inferSelect): AuditLogEntry {
  return {
    id: row.id,
    timestamp: row.timestamp,
    userId: row.userId,
    actorName: row.actorName,
    actorRole: row.actorRole as AuditLogEntry['actorRole'],
    action: row.action,
    method: row.method,
    path: row.path,
    statusCode: row.statusCode,
    details: row.details ?? undefined,
  };
}

function mapActivityRow(row: typeof activityLogs.$inferSelect): ActivityLogItem {
  return {
    id: row.id,
    timestamp: row.timestamp,
    actorName: row.actorName,
    actorRole: row.actorRole as UserRole,
    actionEn: row.actionEn,
    actionTe: row.actionTe,
    actionHi: row.actionHi ?? undefined,
  };
}

function wrapDbError(context: string, error: unknown): never {
  console.error(`PostgreSQL error (${context}):`, error);
  throw new Error('Database query failed. Please try again later.', { cause: error });
}

export class PostgresRepository implements DataRepository {
  private seededDone = false;
  private seedingPromise: Promise<void> | null = null;

  async ensureSeeded(): Promise<void> {
    if (this.seededDone) return;
    if (this.seedingPromise) {
      await this.seedingPromise;
      return;
    }

    this.seedingPromise = (async () => {
      try {
        const existing = await db.select({ id: users.id }).from(users).limit(1);
        if (existing.length > 0) {
          // Ensure latest AP APMC yard markets from YARD.csv exist without modifying users/orders
          if (AP_YARD_MARKETS.length > 0) {
            await db
              .insert(markets)
              .values(
                AP_YARD_MARKETS.map((m) => ({
                  id: m.id,
                  marketName: m.marketName,
                  marketLocation: m.marketLocation,
                  city: m.city,
                  district: m.district,
                  state: m.state,
                  pinCode: m.pinCode,
                  adminId: m.adminId,
                  crops: m.crops,
                }))
              )
              .onConflictDoNothing();
          }
          this.seededDone = true;
          return;
        }

        const seededUsers = INITIAL_USERS.map((u) => {
          const { password, ...rest } = u;
          return {
            id: rest.id,
            uid: `seed-${rest.id}`,
            fullName: rest.fullName,
            username: rest.username,
            email: rest.email,
            phone: rest.phone,
            passwordHash: hashPassword(password || 'password123'),
            role: rest.role,
            address: rest.address,
            approved: rest.approved,
            managedMarketId: rest.managedMarketId ?? null,
            createdAt: rest.createdAt,
            verification: rest.verification ?? null,
            ratingAvg: rest.ratingAvg ?? null,
            ratingCount: rest.ratingCount ?? null,
            flaggedLowRating: rest.flaggedLowRating ?? false,
          };
        });
        await db.insert(users).values(seededUsers).onConflictDoNothing();

        await db
          .insert(markets)
          .values(
            INITIAL_MARKETS.map((m) => ({
              id: m.id,
              marketName: m.marketName,
              marketLocation: m.marketLocation,
              city: m.city,
              district: m.district,
              state: m.state,
              pinCode: m.pinCode,
              adminId: m.adminId,
              crops: m.crops,
            }))
          )
          .onConflictDoNothing();

        await db
          .insert(farmerCrops)
          .values(
            INITIAL_FARMER_CROPS.map((fc) => ({
              id: fc.id,
              farmerId: fc.farmerId,
              farmerName: fc.farmerName,
              farmerPhone: fc.farmerPhone,
              farmerAddress: fc.farmerAddress,
              cropName: fc.cropName,
              quantityKg: fc.quantityKg,
              quality: fc.quality,
              expectedPricePerKg: fc.expectedPricePerKg,
              harvestDate: fc.harvestDate,
              farmLocation: fc.farmLocation,
              city: fc.city,
              district: fc.district,
              createdAt: fc.createdAt,
              flagged: fc.flagged ?? false,
              photoGrade: fc.photoGrade ?? null,
              photoConfidence: fc.photoConfidence ?? null,
            }))
          )
          .onConflictDoNothing();

        await db
          .insert(buyerRequirements)
          .values(
            INITIAL_BUYER_REQUIREMENTS.map((br) => ({
              id: br.id,
              buyerId: br.buyerId,
              buyerName: br.buyerName,
              buyerOrganization: br.buyerOrganization,
              buyerPhone: br.buyerPhone,
              buyerAddress: br.buyerAddress,
              cropName: br.cropName,
              requiredQuantityKg: br.requiredQuantityKg,
              requiredQuality: br.requiredQuality,
              expectedPricePerKg: br.expectedPricePerKg,
              buyerLocation: br.buyerLocation,
              city: br.city,
              district: br.district,
              deliveryDate: br.deliveryDate,
              additionalRequirements: br.additionalRequirements,
              createdAt: br.createdAt,
              flagged: br.flagged ?? false,
              buyerVerified: br.buyerVerified ?? false,
              buyerRatingAvg: br.buyerRatingAvg ?? null,
              buyerFlaggedLowRating: br.buyerFlaggedLowRating ?? false,
            }))
          )
          .onConflictDoNothing();

        await db
          .insert(tradeRequests)
          .values(
            INITIAL_TRADE_REQUESTS.map((tr) => ({
              id: tr.id,
              senderId: tr.senderId,
              senderName: tr.senderName,
              senderRole: tr.senderRole,
              senderAddress: tr.senderAddress,
              receiverId: tr.receiverId,
              receiverName: tr.receiverName,
              receiverRole: tr.receiverRole,
              receiverAddress: tr.receiverAddress,
              cropName: tr.cropName,
              quantityKg: tr.quantityKg,
              quality: tr.quality,
              offeredPricePerKg: tr.offeredPricePerKg,
              relatedListingId: tr.relatedListingId ?? null,
              dateOfRequest: tr.dateOfRequest,
              status: tr.status,
              notes: tr.notes,
              messages: tr.messages,
              acceptedAt: tr.acceptedAt ?? null,
              pickedUpAt: tr.pickedUpAt ?? null,
              deliveredAt: tr.deliveredAt ?? null,
              paidAt: tr.paidAt ?? null,
              paymentReceipt: tr.paymentReceipt ?? null,
              rating: tr.rating ?? null,
              disputeId: tr.disputeId ?? null,
              lowOfferWarning: tr.lowOfferWarning ?? false,
            }))
          )
          .onConflictDoNothing();

        await db
          .insert(activityLogs)
          .values(
            INITIAL_ACTIVITY_LOGS.map((al) => ({
              id: al.id,
              timestamp: al.timestamp,
              actorName: al.actorName,
              actorRole: al.actorRole,
              actionEn: al.actionEn,
              actionTe: al.actionTe,
              actionHi: al.actionHi ?? null,
            }))
          )
          .onConflictDoNothing();

        await db
          .insert(auditLogs)
          .values([
            {
              id: 'audit-seed-1',
              timestamp: new Date().toISOString(),
              userId: 'usr-mktadmin-1',
              actorName: 'M. Srinivasulu',
              actorRole: 'market_admin',
              action: 'Published official Tomato price ₹24/kg at Madanapalle APMC',
              method: 'POST',
              path: '/api/markets/mkt-madanapalle/prices',
              statusCode: 200,
              details: null,
            },
            {
              id: 'audit-seed-2',
              timestamp: new Date().toISOString(),
              userId: 'usr-buyer-1',
              actorName: 'P. Harish Chandra',
              actorRole: 'buyer',
              action: 'Completed OTP and GSTIN verification (37AABCS1429B1Z5)',
              method: 'POST',
              path: '/api/buyers/verify/confirm',
              statusCode: 200,
              details: null,
            },
          ])
          .onConflictDoNothing();

        this.seededDone = true;
      } catch (error) {
        this.seedingPromise = null;
        wrapDbError('ensureSeeded', error);
      }
    })();

    await this.seedingPromise;
  }

  async listUsers(): Promise<StoredUserRecord[]> {
    try {
      await this.ensureSeeded();
      const rows = await db.select().from(users);
      return rows.map(mapUserRow);
    } catch (error) {
      wrapDbError('listUsers', error);
    }
  }

  async getUserById(id: string): Promise<StoredUserRecord | null> {
    try {
      await this.ensureSeeded();
      const rows = await db.select().from(users).where(eq(users.id, id)).limit(1);
      return rows[0] ? mapUserRow(rows[0]) : null;
    } catch (error) {
      wrapDbError('getUserById', error);
    }
  }

  async getUserByUid(uid: string): Promise<StoredUserRecord | null> {
    try {
      await this.ensureSeeded();
      const rows = await db.select().from(users).where(eq(users.uid, uid)).limit(1);
      return rows[0] ? mapUserRow(rows[0]) : null;
    } catch (error) {
      wrapDbError('getUserByUid', error);
    }
  }

  async findUserByIdentifier(identifier: string, role?: UserRole): Promise<StoredUserRecord | null> {
    try {
      await this.ensureSeeded();
      const rows = await db
        .select()
        .from(users)
        .where(or(ilike(users.username, identifier), ilike(users.email, identifier)));
      const matched = rows.find((r) => !role || r.role === role);
      return matched ? mapUserRow(matched) : null;
    } catch (error) {
      wrapDbError('findUserByIdentifier', error);
    }
  }

  async hasDuplicateUser(username: string, email: string): Promise<boolean> {
    try {
      await this.ensureSeeded();
      const rows = await db
        .select({ id: users.id })
        .from(users)
        .where(or(ilike(users.username, username), ilike(users.email, email)))
        .limit(1);
      return rows.length > 0;
    } catch (error) {
      wrapDbError('hasDuplicateUser', error);
    }
  }

  async createUser(user: StoredUserRecord & { uid?: string }): Promise<StoredUserRecord> {
    try {
      await this.ensureSeeded();
      const inserted = await db
        .insert(users)
        .values({
          id: user.id,
          uid: user.uid || `local-${user.id}`,
          fullName: user.fullName,
          username: user.username,
          email: user.email,
          phone: user.phone,
          passwordHash: user.passwordHash,
          role: user.role,
          address: user.address,
          approved: user.approved,
          managedMarketId: user.managedMarketId ?? null,
          createdAt: user.createdAt,
          verification: user.verification ?? null,
          ratingAvg: user.ratingAvg ?? null,
          ratingCount: user.ratingCount ?? null,
          flaggedLowRating: user.flaggedLowRating ?? false,
          pendingOtp: user.pendingOtp ?? null,
          otpExpiresAt: user.otpExpiresAt ?? null,
        })
        .returning();
      return mapUserRow(inserted[0]);
    } catch (error) {
      wrapDbError('createUser', error);
    }
  }

  async upsertFirebaseUser(params: {
    uid: string;
    email: string;
    fullName: string;
    role?: UserRole;
  }): Promise<StoredUserRecord> {
    try {
      await this.ensureSeeded();
      const selectedRole: UserRole = params.role || 'farmer';
      const baseHandle = (params.email.split('@')[0] || 'user').replace(/[^a-zA-Z0-9_.-]/g, '_');
      const username = `${baseHandle.slice(0, 24)}_${params.uid.slice(0, 6)}`;
      const result = await db
        .insert(users)
        .values({
          id: `fb-${params.uid}`,
          uid: params.uid,
          fullName: params.fullName || baseHandle,
          username,
          email: params.email,
          phone: '+91 90000 00000',
          passwordHash: 'firebase-oauth',
          role: selectedRole,
          address: DEFAULT_FIREBASE_ADDRESS,
          approved: selectedRole !== 'market_admin',
          managedMarketId: null,
          createdAt: new Date().toISOString().slice(0, 10),
          verification:
            selectedRole === 'buyer'
              ? { phoneVerified: false, tradeLicenceVerified: false }
              : null,
          ratingAvg: selectedRole === 'buyer' ? 0 : null,
          ratingCount: selectedRole === 'buyer' ? 0 : null,
          flaggedLowRating: false,
        })
        .onConflictDoUpdate({
          target: users.uid,
          set: {
            email: params.email,
            updatedAt: new Date(),
          },
        })
        .returning();
      return mapUserRow(result[0]);
    } catch (error) {
      wrapDbError('upsertFirebaseUser', error);
    }
  }

  async updateUser(id: string, patch: Partial<StoredUserRecord>): Promise<StoredUserRecord | null> {
    try {
      await this.ensureSeeded();
      const updateFields: Partial<typeof users.$inferInsert> = {
        updatedAt: new Date(),
      };
      if (patch.fullName !== undefined) updateFields.fullName = patch.fullName;
      if (patch.email !== undefined) updateFields.email = patch.email;
      if (patch.phone !== undefined) updateFields.phone = patch.phone;
      if (patch.passwordHash !== undefined) updateFields.passwordHash = patch.passwordHash;
      if (patch.address !== undefined) updateFields.address = patch.address;
      if (patch.approved !== undefined) updateFields.approved = patch.approved;
      if (patch.accountStatus !== undefined) updateFields.accountStatus = patch.accountStatus;
      if ('blockReason' in patch) updateFields.blockReason = patch.blockReason ?? null;
      if (patch.verification !== undefined) updateFields.verification = patch.verification;
      if (patch.ratingAvg !== undefined) updateFields.ratingAvg = patch.ratingAvg;
      if (patch.ratingCount !== undefined) updateFields.ratingCount = patch.ratingCount;
      if (patch.flaggedLowRating !== undefined) updateFields.flaggedLowRating = patch.flaggedLowRating;
      if ('pendingOtp' in patch) updateFields.pendingOtp = patch.pendingOtp ?? null;
      if ('otpExpiresAt' in patch) updateFields.otpExpiresAt = patch.otpExpiresAt ?? null;

      const updated = await db
        .update(users)
        .set(updateFields)
        .where(eq(users.id, id))
        .returning();
      return updated[0] ? mapUserRow(updated[0]) : null;
    } catch (error) {
      wrapDbError('updateUser', error);
    }
  }

  async listMarkets(): Promise<MarketRecord[]> {
    try {
      await this.ensureSeeded();
      const rows = await db.select().from(markets);
      return rows.map(mapMarketRow);
    } catch (error) {
      wrapDbError('listMarkets', error);
    }
  }

  async getMarketById(id: string): Promise<MarketRecord | null> {
    try {
      await this.ensureSeeded();
      const rows = await db.select().from(markets).where(eq(markets.id, id)).limit(1);
      return rows[0] ? mapMarketRow(rows[0]) : null;
    } catch (error) {
      wrapDbError('getMarketById', error);
    }
  }

  async createMarket(market: MarketRecord): Promise<MarketRecord> {
    try {
      await this.ensureSeeded();
      const inserted = await db
        .insert(markets)
        .values({
          id: market.id,
          marketName: market.marketName,
          marketLocation: market.marketLocation,
          city: market.city,
          district: market.district,
          state: market.state,
          pinCode: market.pinCode,
          adminId: market.adminId,
          crops: market.crops,
        })
        .returning();
      return mapMarketRow(inserted[0]);
    } catch (error) {
      wrapDbError('createMarket', error);
    }
  }

  async updateMarketCrops(id: string, crops: MarketCropPrice[]): Promise<MarketRecord | null> {
    try {
      await this.ensureSeeded();
      const updated = await db
        .update(markets)
        .set({ crops })
        .where(eq(markets.id, id))
        .returning();
      return updated[0] ? mapMarketRow(updated[0]) : null;
    } catch (error) {
      wrapDbError('updateMarketCrops', error);
    }
  }

  async listFarmerCrops(): Promise<FarmerCropListing[]> {
    try {
      await this.ensureSeeded();
      const rows = await db.select().from(farmerCrops).orderBy(desc(farmerCrops.createdAt));
      return rows.map(mapFarmerCropRow);
    } catch (error) {
      wrapDbError('listFarmerCrops', error);
    }
  }

  async getFarmerCropById(id: string): Promise<FarmerCropListing | null> {
    try {
      await this.ensureSeeded();
      const rows = await db.select().from(farmerCrops).where(eq(farmerCrops.id, id)).limit(1);
      return rows[0] ? mapFarmerCropRow(rows[0]) : null;
    } catch (error) {
      wrapDbError('getFarmerCropById', error);
    }
  }

  async createFarmerCrop(listing: FarmerCropListing): Promise<FarmerCropListing> {
    try {
      await this.ensureSeeded();
      const inserted = await db
        .insert(farmerCrops)
        .values({
          id: listing.id,
          farmerId: listing.farmerId,
          farmerName: listing.farmerName,
          farmerPhone: listing.farmerPhone,
          farmerAddress: listing.farmerAddress,
          cropName: listing.cropName,
          variety: listing.variety ?? null,
          quantityKg: listing.quantityKg,
          quality: listing.quality,
          expectedPricePerKg: listing.expectedPricePerKg,
          harvestDate: listing.harvestDate,
          farmLocation: listing.farmLocation,
          city: listing.city,
          district: listing.district,
          createdAt: listing.createdAt,
          flagged: listing.flagged ?? false,
          reportReason: listing.reportReason ?? null,
          photoGrade: listing.photoGrade ?? null,
          photoConfidence: listing.photoConfidence ?? null,
        })
        .returning();
      return mapFarmerCropRow(inserted[0]);
    } catch (error) {
      wrapDbError('createFarmerCrop', error);
    }
  }

  async updateFarmerCrop(
    id: string,
    patch: Partial<FarmerCropListing>
  ): Promise<FarmerCropListing | null> {
    try {
      await this.ensureSeeded();
      const updateFields: Partial<typeof farmerCrops.$inferInsert> = {};
      if (patch.flagged !== undefined) updateFields.flagged = patch.flagged;
      if ('reportReason' in patch) updateFields.reportReason = patch.reportReason ?? null;
      const updated = await db
        .update(farmerCrops)
        .set(updateFields)
        .where(eq(farmerCrops.id, id))
        .returning();
      return updated[0] ? mapFarmerCropRow(updated[0]) : null;
    } catch (error) {
      wrapDbError('updateFarmerCrop', error);
    }
  }

  async deleteFarmerCrop(id: string): Promise<boolean> {
    try {
      await this.ensureSeeded();
      const deleted = await db
        .delete(farmerCrops)
        .where(eq(farmerCrops.id, id))
        .returning({ id: farmerCrops.id });
      return deleted.length > 0;
    } catch (error) {
      wrapDbError('deleteFarmerCrop', error);
    }
  }

  async listBuyerRequirements(): Promise<BuyerRequirement[]> {
    try {
      await this.ensureSeeded();
      const rows = await db
        .select()
        .from(buyerRequirements)
        .orderBy(desc(buyerRequirements.createdAt));
      return rows.map(mapBuyerReqRow);
    } catch (error) {
      wrapDbError('listBuyerRequirements', error);
    }
  }

  async getBuyerRequirementById(id: string): Promise<BuyerRequirement | null> {
    try {
      await this.ensureSeeded();
      const rows = await db
        .select()
        .from(buyerRequirements)
        .where(eq(buyerRequirements.id, id))
        .limit(1);
      return rows[0] ? mapBuyerReqRow(rows[0]) : null;
    } catch (error) {
      wrapDbError('getBuyerRequirementById', error);
    }
  }

  async createBuyerRequirement(req: BuyerRequirement): Promise<BuyerRequirement> {
    try {
      await this.ensureSeeded();
      const inserted = await db
        .insert(buyerRequirements)
        .values({
          id: req.id,
          buyerId: req.buyerId,
          buyerName: req.buyerName,
          buyerOrganization: req.buyerOrganization,
          buyerPhone: req.buyerPhone,
          buyerAddress: req.buyerAddress,
          cropName: req.cropName,
          variety: req.variety ?? null,
          requiredQuantityKg: req.requiredQuantityKg,
          requiredQuality: req.requiredQuality,
          expectedPricePerKg: req.expectedPricePerKg,
          buyerLocation: req.buyerLocation,
          city: req.city,
          district: req.district,
          deliveryDate: req.deliveryDate,
          additionalRequirements: req.additionalRequirements,
          createdAt: req.createdAt,
          flagged: req.flagged ?? false,
          buyerVerified: req.buyerVerified ?? false,
          buyerRatingAvg: req.buyerRatingAvg ?? null,
          buyerFlaggedLowRating: req.buyerFlaggedLowRating ?? false,
        })
        .returning();
      return mapBuyerReqRow(inserted[0]);
    } catch (error) {
      wrapDbError('createBuyerRequirement', error);
    }
  }

  async deleteBuyerRequirement(id: string): Promise<boolean> {
    try {
      await this.ensureSeeded();
      const deleted = await db
        .delete(buyerRequirements)
        .where(eq(buyerRequirements.id, id))
        .returning({ id: buyerRequirements.id });
      return deleted.length > 0;
    } catch (error) {
      wrapDbError('deleteBuyerRequirement', error);
    }
  }

  async listTradeRequests(): Promise<TradeRequest[]> {
    try {
      await this.ensureSeeded();
      const rows = await db.select().from(tradeRequests).orderBy(desc(tradeRequests.createdAt));
      return rows.map(mapTradeRequestRow);
    } catch (error) {
      wrapDbError('listTradeRequests', error);
    }
  }

  async getTradeRequestById(id: string): Promise<TradeRequest | null> {
    try {
      await this.ensureSeeded();
      const rows = await db.select().from(tradeRequests).where(eq(tradeRequests.id, id)).limit(1);
      return rows[0] ? mapTradeRequestRow(rows[0]) : null;
    } catch (error) {
      wrapDbError('getTradeRequestById', error);
    }
  }

  async createTradeRequest(order: TradeRequest): Promise<TradeRequest> {
    try {
      await this.ensureSeeded();
      const inserted = await db
        .insert(tradeRequests)
        .values({
          id: order.id,
          senderId: order.senderId,
          senderName: order.senderName,
          senderRole: order.senderRole,
          senderAddress: order.senderAddress,
          receiverId: order.receiverId,
          receiverName: order.receiverName,
          receiverRole: order.receiverRole,
          receiverAddress: order.receiverAddress,
          cropName: order.cropName,
          variety: order.variety ?? null,
          quantityKg: order.quantityKg,
          quality: order.quality,
          offeredPricePerKg: order.offeredPricePerKg,
          relatedListingId: order.relatedListingId ?? null,
          dateOfRequest: order.dateOfRequest,
          status: order.status,
          notes: order.notes,
          messages: order.messages,
          acceptedAt: order.acceptedAt ?? null,
          pickedUpAt: order.pickedUpAt ?? null,
          deliveredAt: order.deliveredAt ?? null,
          advancePaidAt: order.advancePaidAt ?? null,
          advanceReceipt: order.advanceReceipt ?? null,
          paidAt: order.paidAt ?? null,
          paymentReceipt: order.paymentReceipt ?? null,
          rating: order.rating ?? null,
          disputeId: order.disputeId ?? null,
          lowOfferWarning: order.lowOfferWarning ?? false,
        })
        .returning();
      return mapTradeRequestRow(inserted[0]);
    } catch (error) {
      wrapDbError('createTradeRequest', error);
    }
  }

  async updateTradeRequest(id: string, patch: Partial<TradeRequest>): Promise<TradeRequest | null> {
    try {
      await this.ensureSeeded();
      const updateFields: Partial<typeof tradeRequests.$inferInsert> = {};
      if (patch.status !== undefined) updateFields.status = patch.status;
      if (patch.messages !== undefined) updateFields.messages = patch.messages;
      if (patch.acceptedAt !== undefined) updateFields.acceptedAt = patch.acceptedAt;
      if (patch.pickedUpAt !== undefined) updateFields.pickedUpAt = patch.pickedUpAt;
      if (patch.deliveredAt !== undefined) updateFields.deliveredAt = patch.deliveredAt;
      if (patch.advancePaidAt !== undefined) updateFields.advancePaidAt = patch.advancePaidAt;
      if (patch.advanceReceipt !== undefined) updateFields.advanceReceipt = patch.advanceReceipt;
      if (patch.paidAt !== undefined) updateFields.paidAt = patch.paidAt;
      if (patch.paymentReceipt !== undefined) updateFields.paymentReceipt = patch.paymentReceipt;
      if (patch.rating !== undefined) updateFields.rating = patch.rating;
      if (patch.disputeId !== undefined) updateFields.disputeId = patch.disputeId;

      const updated = await db
        .update(tradeRequests)
        .set(updateFields)
        .where(eq(tradeRequests.id, id))
        .returning();
      return updated[0] ? mapTradeRequestRow(updated[0]) : null;
    } catch (error) {
      wrapDbError('updateTradeRequest', error);
    }
  }

  async listDisputes(): Promise<DisputeRecord[]> {
    try {
      await this.ensureSeeded();
      const rows = await db.select().from(disputes).orderBy(desc(disputes.createdAt));
      return rows.map(mapDisputeRow);
    } catch (error) {
      wrapDbError('listDisputes', error);
    }
  }

  async getDisputeById(id: string): Promise<DisputeRecord | null> {
    try {
      await this.ensureSeeded();
      const rows = await db.select().from(disputes).where(eq(disputes.id, id)).limit(1);
      return rows[0] ? mapDisputeRow(rows[0]) : null;
    } catch (error) {
      wrapDbError('getDisputeById', error);
    }
  }

  async createDispute(dispute: DisputeRecord): Promise<DisputeRecord> {
    try {
      await this.ensureSeeded();
      const inserted = await db
        .insert(disputes)
        .values({
          id: dispute.id,
          orderId: dispute.orderId,
          raisedByUserId: dispute.raisedByUserId,
          raisedByName: dispute.raisedByName,
          raisedByRole: dispute.raisedByRole,
          reason: dispute.reason,
          description: dispute.description,
          evidenceUrl: dispute.evidenceUrl ?? null,
          adminContactLog: dispute.adminContactLog ?? null,
          status: dispute.status,
          resolutionNote: dispute.resolutionNote ?? null,
          createdAt: dispute.createdAt,
          updatedAt: dispute.updatedAt,
          closedAt: dispute.closedAt ?? null,
        })
        .returning();
      return mapDisputeRow(inserted[0]);
    } catch (error) {
      wrapDbError('createDispute', error);
    }
  }

  async updateDispute(id: string, patch: Partial<DisputeRecord>): Promise<DisputeRecord | null> {
    try {
      await this.ensureSeeded();
      const updateFields: Partial<typeof disputes.$inferInsert> = {};
      if (patch.status !== undefined) updateFields.status = patch.status;
      if (patch.resolutionNote !== undefined) updateFields.resolutionNote = patch.resolutionNote;
      if (patch.adminContactLog !== undefined) updateFields.adminContactLog = patch.adminContactLog;
      if (patch.evidenceUrl !== undefined) updateFields.evidenceUrl = patch.evidenceUrl;
      if (patch.updatedAt !== undefined) updateFields.updatedAt = patch.updatedAt;
      if (patch.closedAt !== undefined) updateFields.closedAt = patch.closedAt;

      const updated = await db
        .update(disputes)
        .set(updateFields)
        .where(eq(disputes.id, id))
        .returning();
      return updated[0] ? mapDisputeRow(updated[0]) : null;
    } catch (error) {
      wrapDbError('updateDispute', error);
    }
  }

  async listAuditLogs(): Promise<AuditLogEntry[]> {
    try {
      await this.ensureSeeded();
      const rows = await db
        .select()
        .from(auditLogs)
        .orderBy(desc(auditLogs.timestamp))
        .limit(500);
      return rows.map(mapAuditRow);
    } catch (error) {
      wrapDbError('listAuditLogs', error);
    }
  }

  async addAuditLog(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): Promise<AuditLogEntry> {
    try {
      await this.ensureSeeded();
      const fullEntry: AuditLogEntry = {
        id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        timestamp: new Date().toISOString(),
        ...entry,
      };
      await db.insert(auditLogs).values({
        id: fullEntry.id,
        timestamp: fullEntry.timestamp,
        userId: fullEntry.userId,
        actorName: fullEntry.actorName,
        actorRole: fullEntry.actorRole,
        action: fullEntry.action,
        method: fullEntry.method,
        path: fullEntry.path,
        statusCode: fullEntry.statusCode,
        details: fullEntry.details ?? null,
      });
      return fullEntry;
    } catch (error) {
      wrapDbError('addAuditLog', error);
    }
  }

  async listActivityLogs(): Promise<ActivityLogItem[]> {
    try {
      await this.ensureSeeded();
      const rows = await db.select().from(activityLogs);
      return rows.map(mapActivityRow);
    } catch (error) {
      wrapDbError('listActivityLogs', error);
    }
  }

  async listCustomCrops(): Promise<string[]> {
    try {
      await this.ensureSeeded();
      const rows = await db.select({ name: customCrops.name }).from(customCrops);
      return rows.map((r) => r.name);
    } catch (error) {
      wrapDbError('listCustomCrops', error);
    }
  }

  async addCustomCrop(name: string): Promise<void> {
    try {
      await this.ensureSeeded();
      await db.insert(customCrops).values({ name }).onConflictDoNothing();
    } catch (error) {
      wrapDbError('addCustomCrop', error);
    }
  }
}
