import {
  AccountStatus,
  ActivityLogItem,
  AuditLogEntry,
  BuyerRequirement,
  CropQuality,
  DisputeRecord,
  DisputeStatus,
  FarmerCropListing,
  Language,
  MandiHealthReport,
  MarketRecord,
  PaymentReceipt,
  PriceGuidanceResult,
  PriceUnit,
  RequestStatus,
  TradeRequest,
  UserAccount,
  UserAddress,
  UserRole,
} from '../types';
import { OfferEvaluation } from '../logic/fairPrice';

let inMemoryToken: string | null = null;
let dynamicTokenProvider: (() => Promise<string | null>) | null = null;

export function setAuthToken(token: string | null): void {
  inMemoryToken = token;
}

export function setTokenProvider(provider: (() => Promise<string | null>) | null): void {
  dynamicTokenProvider = provider;
}

export function getAuthToken(): string | null {
  return inMemoryToken;
}

export class ApiError extends Error {
  status: number;
  code?: string;
  constructor(status: number, message: string, code?: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

const MAX_GATEWAY_RETRIES = 2;

function isHtmlPayload(text: string): boolean {
  const trimmed = text.trim().toLowerCase();
  return trimmed.startsWith('<!doctype') || trimmed.startsWith('<html') || trimmed.includes('<head>');
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function apiFetch<T>(path: string, init: RequestInit = {}, attempt = 0): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init.headers as Record<string, string>) || {}),
  };
  if (!headers.Authorization) {
    const resolvedToken = dynamicTokenProvider
      ? await dynamicTokenProvider()
      : inMemoryToken;
    if (resolvedToken) {
      headers.Authorization = `Bearer ${resolvedToken}`;
    }
  }

  let res: Response;
  try {
    res = await fetch(path, { ...init, headers });
  } catch (err) {
    if (attempt < MAX_GATEWAY_RETRIES && !init.signal?.aborted) {
      await sleep(1000 * (attempt + 1));
      return apiFetch<T>(path, init, attempt + 1);
    }
    throw new ApiError(0, 'Unable to reach server. Please check your connection and try again.');
  }

  const text = await res.text();
  const htmlResponse = isHtmlPayload(text);
  const isTransientGateway =
    (res.status === 502 || res.status === 504 || (res.status === 503 && htmlResponse)) &&
    htmlResponse;

  if (isTransientGateway && attempt < MAX_GATEWAY_RETRIES && !init.signal?.aborted) {
    await sleep(1000 * (attempt + 1));
    return apiFetch<T>(path, init, attempt + 1);
  }

  let data: unknown = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    data = {
      error: htmlResponse
        ? res.status === 502 || res.status === 503 || res.status === 504
          ? 'Server is starting up. Please try again in a few seconds.'
          : 'Unexpected response from server. Please try again.'
        : text || 'Invalid server response',
    };
  }

  if (!res.ok) {
    const errObj = data as { error?: string; code?: string };
    throw new ApiError(res.status, errObj.error || `HTTP ${res.status}`, errObj.code);
  }
  return data as T;
}

export const api = {
  login(identifier: string, password: string, role?: UserRole) {
    return apiFetch<{ token: string; user: UserAccount }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password, role }),
    });
  },

  loginWithFirebase(idToken: string, role?: UserRole) {
    return apiFetch<{ user: UserAccount }>('/api/auth/firebase', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({ role }),
    });
  },

  register(payload: {
    fullName: string;
    username: string;
    email: string;
    phone: string;
    password: string;
    role: UserRole;
    address: UserAddress;
  }) {
    return apiFetch<{ token: string; user: UserAccount }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  bootstrap() {
    return apiFetch<{
      user: UserAccount;
      users: UserAccount[];
      markets: MarketRecord[];
      farmerCrops: FarmerCropListing[];
      buyerRequirements: BuyerRequirement[];
      tradeRequests: TradeRequest[];
      disputes: DisputeRecord[];
      activityLogs: ActivityLogItem[];
      customCrops: string[];
    }>('/api/bootstrap');
  },

  searchCrops(params: { crop?: string; maxDistanceKm?: number; quality?: string }) {
    const qs = new URLSearchParams();
    if (params.crop) qs.set('crop', params.crop);
    if (params.maxDistanceKm && params.maxDistanceKm > 0) {
      qs.set('maxDistanceKm', String(params.maxDistanceKm));
    }
    if (params.quality && params.quality !== 'all') qs.set('quality', params.quality);
    return apiFetch<{
      results: Array<FarmerCropListing & { distanceKm: number }>;
      count: number;
      durationMs: number;
    }>(`/api/search?${qs.toString()}`);
  },

  getPriceGuidance(crop: string, quality: CropQuality = 'Grade A') {
    const qs = new URLSearchParams({ crop, quality });
    return apiFetch<PriceGuidanceResult>(`/api/guidance/mandi?${qs.toString()}`);
  },

  createCrop(payload: {
    cropName: string;
    variety?: string;
    quantityKg: number;
    quality: CropQuality;
    expectedPricePerKg: number;
    harvestDate: string;
    farmLocation?: string;
    photoGrade?: 'Grade A' | 'Grade B';
    photoConfidence?: number;
  }) {
    return apiFetch<{ crop: FarmerCropListing }>('/api/crops', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  deleteCrop(id: string) {
    return apiFetch<{ ok: boolean }>(`/api/crops/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  createRequirement(payload: {
    cropName: string;
    variety?: string;
    requiredQuantityKg: number;
    requiredQuality: CropQuality;
    expectedPricePerKg: number;
    deliveryDate: string;
    buyerLocation?: string;
    additionalRequirements?: string;
  }) {
    return apiFetch<{ requirement: BuyerRequirement }>('/api/requirements', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  deleteRequirement(id: string) {
    return apiFetch<{ ok: boolean }>(`/api/requirements/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },

  createOffer(payload: {
    receiverId: string;
    cropName: string;
    variety?: string;
    quantityKg: number;
    quality: CropQuality;
    offeredPricePerKg: number;
    relatedListingId?: string;
    notes?: string;
  }) {
    return apiFetch<{ order: TradeRequest; fairness: OfferEvaluation }>('/api/offers', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateOrderStatus(
    orderId: string,
    status: 'Accepted' | 'Picked Up' | 'Delivered' | 'Rejected' | 'Cancelled'
  ) {
    return apiFetch<{ order: TradeRequest }>(
      `/api/orders/${encodeURIComponent(orderId)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }
    );
  },

  payOrderSandbox(orderId: string, method: PaymentReceipt['method']) {
    return apiFetch<{ order: TradeRequest; receipt: PaymentReceipt }>(
      `/api/orders/${encodeURIComponent(orderId)}/pay`,
      {
        method: 'POST',
        body: JSON.stringify({ method }),
      }
    );
  },

  payOrderAdvance(
    orderId: string,
    method: PaymentReceipt['method'],
    advancePercent: number
  ) {
    return apiFetch<{ order: TradeRequest; advanceReceipt: PaymentReceipt }>(
      `/api/orders/${encodeURIComponent(orderId)}/pay-advance`,
      {
        method: 'POST',
        body: JSON.stringify({ method, advancePercent }),
      }
    );
  },

  sendOrderMessage(orderId: string, text: string) {
    return apiFetch<{ order: TradeRequest }>(
      `/api/orders/${encodeURIComponent(orderId)}/messages`,
      {
        method: 'POST',
        body: JSON.stringify({ text }),
      }
    );
  },

  rateOrder(orderId: string, stars: number, comment: string) {
    return apiFetch<{ order: TradeRequest; buyer: UserAccount }>(
      `/api/orders/${encodeURIComponent(orderId)}/rate`,
      {
        method: 'POST',
        body: JSON.stringify({ stars, comment }),
      }
    );
  },

  sendBuyerOtp(phone: string) {
    return apiFetch<{ ok: boolean; sandboxOtp: string; message: string }>(
      '/api/buyers/verify/send-otp',
      {
        method: 'POST',
        body: JSON.stringify({ phone }),
      }
    );
  },

  confirmBuyerVerification(payload: {
    email?: string;
    password?: string;
    firebasePhoneIdToken?: string;
    phone?: string;
    otp?: string;
    gstin: string;
    tradeLicenceFileName: string;
    tradeLicenceMimeType?: string;
    tradeLicenceBase64?: string;
  }) {
    return apiFetch<{ user: UserAccount; documentVerification?: { documentType: string; issuingAuthority: string; licenceNumber: string; reason: string } }>(
      '/api/buyers/verify/confirm',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  },

  createDispute(payload: {
    orderId: string;
    reason: string;
    description: string;
    evidenceUrl?: string;
  }) {
    return apiFetch<{ dispute: DisputeRecord; order: TradeRequest }>('/api/disputes', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateDispute(id: string, status: Exclude<DisputeStatus, 'Open'>, resolutionNote: string) {
    return apiFetch<{ dispute: DisputeRecord }>(`/api/disputes/${encodeURIComponent(id)}`, {
      method: 'PATCH',
      body: JSON.stringify({ status, resolutionNote }),
    });
  },

  updateMarketPrice(
    marketId: string,
    payload: { cropName: string; pricePerKg: number; unit: PriceUnit; marketFeePercent: number }
  ) {
    return apiFetch<{ market: MarketRecord }>(
      `/api/markets/${encodeURIComponent(marketId)}/prices`,
      {
        method: 'POST',
        body: JSON.stringify(payload),
      }
    );
  },

  createMarket(payload: {
    marketName: string;
    marketLocation: string;
    city: string;
    district: string;
    state: string;
    pinCode: string;
  }) {
    return apiFetch<{ market: MarketRecord }>('/api/markets', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  approveMarketAdmin(userId: string, approved: boolean) {
    return apiFetch<{ user: UserAccount }>(
      `/api/admin/market-admins/${encodeURIComponent(userId)}/approval`,
      {
        method: 'PATCH',
        body: JSON.stringify({ approved }),
      }
    );
  },

  getAuditLogs() {
    return apiFetch<{ auditLogs: AuditLogEntry[] }>('/api/audit-logs');
  },

  updateUserStatus(userId: string, accountStatus: AccountStatus, reason?: string) {
    return apiFetch<{ user: UserAccount }>(
      `/api/admin/users/${encodeURIComponent(userId)}/status`,
      {
        method: 'PATCH',
        body: JSON.stringify({ accountStatus, reason }),
      }
    );
  },

  reviewBuyerVerification(
    userId: string,
    decision: 'approved' | 'rejected',
    note?: string
  ) {
    return apiFetch<{ user: UserAccount }>(
      `/api/admin/buyers/${encodeURIComponent(userId)}/verification`,
      {
        method: 'PATCH',
        body: JSON.stringify({ decision, note }),
      }
    );
  },

  flagBuyer(userId: string, flaggedLowRating: boolean, note?: string) {
    return apiFetch<{ user: UserAccount }>(
      `/api/admin/buyers/${encodeURIComponent(userId)}/flag`,
      {
        method: 'PATCH',
        body: JSON.stringify({ flaggedLowRating, note }),
      }
    );
  },

  flagCropListing(cropId: string, flagged: boolean, reportReason?: string) {
    return apiFetch<{ crop: FarmerCropListing }>(
      `/api/crops/${encodeURIComponent(cropId)}/flag`,
      {
        method: 'PATCH',
        body: JSON.stringify({ flagged, reportReason }),
      }
    );
  },

  contactDisputeParties(
    disputeId: string,
    targetParty: 'Farmer' | 'Buyer' | 'Both',
    message: string
  ) {
    return apiFetch<{ dispute: DisputeRecord }>(
      `/api/disputes/${encodeURIComponent(disputeId)}/contact`,
      {
        method: 'POST',
        body: JSON.stringify({ targetParty, message }),
      }
    );
  },

  getMandiHealth() {
    return apiFetch<MandiHealthReport>('/api/admin/mandi-health');
  },

  syncDataGovMarkets(params?: { state?: string; district?: string; limit?: number }) {
    const qs = new URLSearchParams();
    if (params?.state) qs.set('state', params.state);
    if (params?.district) qs.set('district', params.district);
    if (params?.limit) qs.set('limit', String(params.limit));
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return apiFetch<{
      source: 'live-data-gov' | 'snapshot-data-gov';
      configured: boolean;
      syncedRecords: number;
      syncedMarkets: number;
      marketCount: number;
      fetchedAt: string;
      message: string;
      markets: MarketRecord[];
    }>(`/api/markets/data-gov${suffix}`);
  },

  updateProfile(payload: {
    fullName: string;
    email: string;
    phone: string;
    address: UserAddress;
  }) {
    return apiFetch<{ user: UserAccount }>('/api/users/me', {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  probeRateLimit() {
    return apiFetch<{ ok: boolean; timestamp: number }>('/api/rate-limit-probe');
  },

  synthesizeSpeech(text: string, lang: Language, signal?: AbortSignal) {
    return apiFetch<{
      audioBase64: string;
      mimeType: 'audio/wav';
      language: string;
      lang: Language;
      cached: boolean;
    }>('/api/tts', {
      method: 'POST',
      body: JSON.stringify({ text, lang }),
      signal,
    });
  },
};
