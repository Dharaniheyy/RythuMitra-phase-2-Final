import {
  ActivityLogItem,
  AuditLogEntry,
  BuyerRequirement,
  DisputeRecord,
  FarmerCropListing,
  MarketCropPrice,
  MarketRecord,
  TradeRequest,
  UserAddress,
  UserRole,
} from '../src/types.ts';
import {
  INITIAL_ACTIVITY_LOGS,
  INITIAL_BUYER_REQUIREMENTS,
  INITIAL_FARMER_CROPS,
  INITIAL_MARKETS,
  INITIAL_TRADE_REQUESTS,
  INITIAL_USERS,
} from '../src/data/seedData.ts';
import { hashPassword, type StoredUserRecord } from './security.ts';
import { PostgresRepository, type DataRepository } from '../src/db/repository.ts';

export interface DatabaseState {
  users: StoredUserRecord[];
  markets: MarketRecord[];
  farmerCrops: FarmerCropListing[];
  buyerRequirements: BuyerRequirement[];
  tradeRequests: TradeRequest[];
  disputes: DisputeRecord[];
  activityLogs: ActivityLogItem[];
  auditLogs: AuditLogEntry[];
  customCrops: string[];
}

export interface DataStore {
  mode: 'postgres' | 'memory';
  state: DatabaseState;
  repo: DataRepository;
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

function buildInitialState(): DatabaseState {
  const users: StoredUserRecord[] = INITIAL_USERS.map((u) => {
    const { password, ...rest } = u;
    return {
      ...rest,
      passwordHash: hashPassword(password || 'password123'),
    };
  });

  const auditLogs: AuditLogEntry[] = [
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
    },
  ];

  return {
    users,
    markets: JSON.parse(JSON.stringify(INITIAL_MARKETS)) as MarketRecord[],
    farmerCrops: JSON.parse(JSON.stringify(INITIAL_FARMER_CROPS)) as FarmerCropListing[],
    buyerRequirements: JSON.parse(
      JSON.stringify(INITIAL_BUYER_REQUIREMENTS)
    ) as BuyerRequirement[],
    tradeRequests: JSON.parse(JSON.stringify(INITIAL_TRADE_REQUESTS)) as TradeRequest[],
    disputes: [],
    activityLogs: JSON.parse(JSON.stringify(INITIAL_ACTIVITY_LOGS)) as ActivityLogItem[],
    auditLogs,
    customCrops: [],
  };
}

class MemoryRepository implements DataRepository {
  private uidMap = new Map<string, string>();
  constructor(private readonly state: DatabaseState) {
    for (const u of state.users) {
      this.uidMap.set(`seed-${u.id}`, u.id);
    }
  }

  async ensureSeeded(): Promise<void> {}

  async listUsers(): Promise<StoredUserRecord[]> {
    return this.state.users;
  }

  async getUserById(id: string): Promise<StoredUserRecord | null> {
    return this.state.users.find((u) => u.id === id) || null;
  }

  async getUserByUid(uid: string): Promise<StoredUserRecord | null> {
    const mappedId = this.uidMap.get(uid);
    if (!mappedId) return null;
    return this.state.users.find((u) => u.id === mappedId) || null;
  }

  async findUserByIdentifier(identifier: string, role?: UserRole): Promise<StoredUserRecord | null> {
    const norm = identifier.toLowerCase();
    return (
      this.state.users.find(
        (u) =>
          (u.username.toLowerCase() === norm || u.email.toLowerCase() === norm) &&
          (!role || u.role === role)
      ) || null
    );
  }

  async hasDuplicateUser(username: string, email: string): Promise<boolean> {
    return this.state.users.some(
      (u) =>
        u.username.toLowerCase() === username.toLowerCase() ||
        u.email.toLowerCase() === email.toLowerCase()
    );
  }

  async createUser(user: StoredUserRecord & { uid?: string }): Promise<StoredUserRecord> {
    this.state.users.push(user);
    if (user.uid) {
      this.uidMap.set(user.uid, user.id);
    }
    return user;
  }

  async upsertFirebaseUser(params: {
    uid: string;
    email: string;
    fullName: string;
    role?: UserRole;
  }): Promise<StoredUserRecord> {
    const existing = await this.getUserByUid(params.uid);
    if (existing) {
      existing.email = params.email;
      return existing;
    }
    const selectedRole: UserRole = params.role || 'farmer';
    const baseHandle = (params.email.split('@')[0] || 'user').replace(/[^a-zA-Z0-9_.-]/g, '_');
    const created: StoredUserRecord = {
      id: `fb-${params.uid}`,
      fullName: params.fullName || baseHandle,
      username: `${baseHandle.slice(0, 24)}_${params.uid.slice(0, 6)}`,
      email: params.email,
      phone: '+91 90000 00000',
      passwordHash: 'firebase-oauth',
      role: selectedRole,
      address: DEFAULT_FIREBASE_ADDRESS,
      approved: selectedRole !== 'market_admin',
      createdAt: new Date().toISOString().slice(0, 10),
      verification:
        selectedRole === 'buyer'
          ? { phoneVerified: false, tradeLicenceVerified: false }
          : undefined,
      ratingAvg: selectedRole === 'buyer' ? 0 : undefined,
      ratingCount: selectedRole === 'buyer' ? 0 : undefined,
      flaggedLowRating: false,
    };
    this.state.users.push(created);
    this.uidMap.set(params.uid, created.id);
    return created;
  }

  async updateUser(id: string, patch: Partial<StoredUserRecord>): Promise<StoredUserRecord | null> {
    const user = this.state.users.find((u) => u.id === id);
    if (!user) return null;
    Object.assign(user, patch);
    return user;
  }

  async listMarkets(): Promise<MarketRecord[]> {
    return this.state.markets;
  }

  async getMarketById(id: string): Promise<MarketRecord | null> {
    return this.state.markets.find((m) => m.id === id) || null;
  }

  async createMarket(market: MarketRecord): Promise<MarketRecord> {
    this.state.markets.unshift(market);
    return market;
  }

  async updateMarketCrops(id: string, crops: MarketCropPrice[]): Promise<MarketRecord | null> {
    const market = this.state.markets.find((m) => m.id === id);
    if (!market) return null;
    market.crops = crops;
    return market;
  }

  async listFarmerCrops(): Promise<FarmerCropListing[]> {
    return this.state.farmerCrops;
  }

  async getFarmerCropById(id: string): Promise<FarmerCropListing | null> {
    return this.state.farmerCrops.find((c) => c.id === id) || null;
  }

  async createFarmerCrop(listing: FarmerCropListing): Promise<FarmerCropListing> {
    this.state.farmerCrops.unshift(listing);
    return listing;
  }

  async updateFarmerCrop(
    id: string,
    patch: Partial<FarmerCropListing>
  ): Promise<FarmerCropListing | null> {
    const crop = this.state.farmerCrops.find((c) => c.id === id);
    if (!crop) return null;
    Object.assign(crop, patch);
    return crop;
  }

  async deleteFarmerCrop(id: string): Promise<boolean> {
    const idx = this.state.farmerCrops.findIndex((c) => c.id === id);
    if (idx === -1) return false;
    this.state.farmerCrops.splice(idx, 1);
    return true;
  }

  async listBuyerRequirements(): Promise<BuyerRequirement[]> {
    return this.state.buyerRequirements;
  }

  async getBuyerRequirementById(id: string): Promise<BuyerRequirement | null> {
    return this.state.buyerRequirements.find((r) => r.id === id) || null;
  }

  async createBuyerRequirement(req: BuyerRequirement): Promise<BuyerRequirement> {
    this.state.buyerRequirements.unshift(req);
    return req;
  }

  async deleteBuyerRequirement(id: string): Promise<boolean> {
    const idx = this.state.buyerRequirements.findIndex((r) => r.id === id);
    if (idx === -1) return false;
    this.state.buyerRequirements.splice(idx, 1);
    return true;
  }

  async listTradeRequests(): Promise<TradeRequest[]> {
    return this.state.tradeRequests;
  }

  async getTradeRequestById(id: string): Promise<TradeRequest | null> {
    return this.state.tradeRequests.find((r) => r.id === id) || null;
  }

  async createTradeRequest(order: TradeRequest): Promise<TradeRequest> {
    this.state.tradeRequests.unshift(order);
    return order;
  }

  async updateTradeRequest(id: string, patch: Partial<TradeRequest>): Promise<TradeRequest | null> {
    const order = this.state.tradeRequests.find((r) => r.id === id);
    if (!order) return null;
    Object.assign(order, patch);
    return order;
  }

  async listDisputes(): Promise<DisputeRecord[]> {
    return this.state.disputes;
  }

  async getDisputeById(id: string): Promise<DisputeRecord | null> {
    return this.state.disputes.find((d) => d.id === id) || null;
  }

  async createDispute(dispute: DisputeRecord): Promise<DisputeRecord> {
    this.state.disputes.unshift(dispute);
    return dispute;
  }

  async updateDispute(id: string, patch: Partial<DisputeRecord>): Promise<DisputeRecord | null> {
    const dispute = this.state.disputes.find((d) => d.id === id);
    if (!dispute) return null;
    Object.assign(dispute, patch);
    return dispute;
  }

  async listAuditLogs(): Promise<AuditLogEntry[]> {
    return this.state.auditLogs;
  }

  async addAuditLog(entry: Omit<AuditLogEntry, 'id' | 'timestamp'>): Promise<AuditLogEntry> {
    const fullEntry: AuditLogEntry = {
      id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    this.state.auditLogs.unshift(fullEntry);
    if (this.state.auditLogs.length > 500) {
      this.state.auditLogs = this.state.auditLogs.slice(0, 500);
    }
    return fullEntry;
  }

  async listActivityLogs(): Promise<ActivityLogItem[]> {
    return this.state.activityLogs;
  }

  async listCustomCrops(): Promise<string[]> {
    return this.state.customCrops;
  }

  async addCustomCrop(name: string): Promise<void> {
    if (!this.state.customCrops.some((c) => c.toLowerCase() === name.toLowerCase())) {
      this.state.customCrops.push(name);
    }
  }
}

export function createDataStore(options?: {
  persist?: boolean;
  useDatabase?: boolean;
}): DataStore {
  const state = buildInitialState();
  const hasSqlConfig = Boolean(
    process.env['SQL_HOST'] &&
      process.env['SQL_USER'] &&
      process.env['SQL_PASSWORD'] &&
      process.env['SQL_DB_NAME']
  );

  const shouldUsePostgres =
    options?.useDatabase ?? (options?.persist !== false && hasSqlConfig);

  if (shouldUsePostgres) {
    return {
      mode: 'postgres',
      state,
      repo: new PostgresRepository(),
    };
  }

  return {
    mode: 'memory',
    state,
    repo: new MemoryRepository(state),
  };
}

export function isAdminRole(role: UserRole | 'anonymous'): boolean {
  return role === 'market_admin';
}
