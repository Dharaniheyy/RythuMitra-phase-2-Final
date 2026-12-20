import express, { NextFunction, Request, Response } from 'express';
import { rateLimit } from 'express-rate-limit';
import crypto from 'crypto';
import { z } from 'zod';
import {
  AccountStatus,
  BuyerRequirement,
  CropQuality,
  DisputeContactEntry,
  DisputeRecord,
  DisputeStatus,
  FarmerCropListing,
  MandiFetchErrorLog,
  MandiHealthReport,
  MandiMarketQuote,
  MarketCropPrice,
  MarketRecord,
  PaymentReceipt,
  RequestStatus,
  TradeRequest,
  UserRole,
} from '../src/types.ts';
import { estimateRoadDistanceKm } from '../src/data/seedData.ts';
import { mapCsvCommodityToCanonicalCrop } from '../src/data/apCsvMandiData.ts';
import {
  extractYardTown,
  normalizeDistrictName,
  normalizeYardName,
} from '../src/data/yardUtils.ts';
import { getVarietyQualityPricing } from '../src/data/cropVarieties.ts';
import { buildPriceGuidance, evaluateOfferFairness } from '../src/logic/fairPrice.ts';
import { verifyFirebaseBearerToken } from '../src/middleware/auth.ts';
import {
  createDataStore,
  DataStore,
  isAdminRole,
} from './store.ts';
import {
  AuthTokenPayload,
  GSTIN_REGEX,
  hashPassword,
  isValidGstinChecksum,
  sanitizeUser,
  signToken,
  StoredUserRecord,
  verifyPassword,
  verifyToken,
} from './security.ts';
import { synthesizeSpeech } from './tts.ts';
import {
  ALLOWED_LICENCE_MIME_TYPES,
  type AllowedLicenceMimeType,
  verifyGovernmentLicenceDocument,
} from './licenceVerifier.ts';

export interface AppOptions {
  persist?: boolean;
  useDatabase?: boolean;
  rateLimitMax?: number;
  authRateLimitMax?: number;
}

interface AuthedRequest extends Request {
  authUser?: StoredUserRecord;
  tokenPayload?: AuthTokenPayload;
}

const addressSchema = z.object({
  houseNumber: z.string().trim().min(1).max(80),
  streetName: z.string().trim().min(1).max(120),
  villageOrTown: z.string().trim().min(1).max(80),
  city: z.string().trim().min(1).max(80),
  district: z.string().trim().min(1).max(80),
  state: z.string().trim().min(1).max(80),
  pinCode: z.string().trim().regex(/^[0-9]{6}$/, 'PIN code must be 6 digits'),
});

const loginSchema = z.object({
  identifier: z.string().trim().min(2).max(120),
  password: z.string().min(4).max(128),
  role: z.enum(['farmer', 'buyer', 'market_admin']).optional(),
});

const firebaseLoginSchema = z.object({
  role: z.enum(['farmer', 'buyer', 'market_admin']).optional(),
});

const registerSchema = z.object({
  fullName: z.string().trim().min(2).max(120),
  username: z.string().trim().min(3).max(40).regex(/^[a-zA-Z0-9_.-]+$/),
  email: z.string().trim().email().max(120),
  phone: z.string().trim().min(8).max(20),
  password: z.string().min(6).max(128),
  role: z.enum(['farmer', 'buyer', 'market_admin']),
  address: addressSchema,
});

const createCropSchema = z.object({
  cropName: z.string().trim().min(2).max(80),
  variety: z.string().trim().min(1).max(80).optional(),
  quantityKg: z.number().finite().min(10).max(500000),
  quality: z.enum(['Grade A', 'Grade B', 'Grade C']),
  expectedPricePerKg: z.number().finite().min(1).max(5000),
  harvestDate: z.string().trim().min(4).max(30),
  farmLocation: z.string().trim().min(2).max(120).optional(),
  photoGrade: z.enum(['Grade A', 'Grade B']).optional(),
  photoConfidence: z.number().min(0).max(100).optional(),
});

const createRequirementSchema = z.object({
  cropName: z.string().trim().min(2).max(80),
  variety: z.string().trim().min(1).max(80).optional(),
  requiredQuantityKg: z.number().finite().min(10).max(500000),
  requiredQuality: z.enum(['Grade A', 'Grade B', 'Grade C']),
  expectedPricePerKg: z.number().finite().min(1).max(5000),
  deliveryDate: z.string().trim().min(4).max(30),
  buyerLocation: z.string().trim().min(2).max(120).optional(),
  additionalRequirements: z.string().trim().max(400).optional(),
});

const createOfferSchema = z.object({
  receiverId: z.string().trim().min(2),
  cropName: z.string().trim().min(2).max(80),
  variety: z.string().trim().min(1).max(80).optional(),
  quantityKg: z.number().finite().min(10).max(500000),
  quality: z.enum(['Grade A', 'Grade B', 'Grade C']),
  offeredPricePerKg: z.number().finite().min(1).max(5000),
  relatedListingId: z.string().trim().optional(),
  notes: z.string().trim().max(500).optional(),
});

const updateStatusSchema = z.object({
  status: z.enum(['Accepted', 'Picked Up', 'Delivered', 'Rejected', 'Cancelled']),
});

const payOrderSchema = z.object({
  method: z.enum(['UPI (Sandbox)', 'NetBanking (Sandbox)', 'Card (Sandbox)']),
  razorpayPaymentId: z.string().trim().min(4).max(80).optional(),
});

const payAdvanceSchema = z.object({
  method: z.enum(['UPI (Sandbox)', 'NetBanking (Sandbox)', 'Card (Sandbox)']),
  advancePercent: z.number().finite().min(10).max(50).default(25),
  razorpayPaymentId: z.string().trim().min(4).max(80).optional(),
});

const rateOrderSchema = z.object({
  stars: z.number().int().min(1).max(5),
  comment: z.string().trim().max(400).optional(),
});

const sendOtpSchema = z.object({
  phone: z.string().trim().min(8).max(20),
});

const verifyBuyerSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address').max(150).optional(),
  password: z.string().min(6, 'Password must be at least 6 characters').max(128).optional(),
  firebasePhoneIdToken: z.string().trim().min(20).optional(),
  phone: z.string().trim().min(8).max(20).optional(),
  otp: z.string().trim().regex(/^[0-9]{6}$/, 'OTP must be 6 digits').optional(),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .regex(GSTIN_REGEX, 'Invalid 15-character GSTIN format')
    .refine((val) => isValidGstinChecksum(val), 'Invalid GSTIN check digit (failed mod-36 verification)'),
  tradeLicenceFileName: z.string().trim().min(3).max(150),
  tradeLicenceMimeType: z
    .enum(['application/pdf', 'image/jpeg', 'image/png', 'image/webp'])
    .optional(),
  tradeLicenceBase64: z.string().trim().max(7_000_000, 'Uploaded document exceeds 4MB limit').optional(),
});

const safeEvidenceUrlSchema = z
  .string()
  .trim()
  .max(500)
  .refine((val) => {
    if (!val) return true;
    if (val.startsWith('/') && !val.startsWith('//')) return true;
    try {
      const parsed = new URL(val);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }, 'Evidence URL must be an http(s) link or relative path.');

const createDisputeSchema = z.object({
  orderId: z.string().trim().min(2),
  reason: z.string().trim().min(3).max(120),
  description: z.string().trim().min(5).max(800),
  evidenceUrl: safeEvidenceUrlSchema.optional(),
});

const updateDisputeSchema = z.object({
  status: z.enum(['Under Review', 'Resolved', 'Closed']),
  resolutionNote: z.string().trim().min(3).max(500),
});

const disputeContactSchema = z.object({
  targetParty: z.enum(['Farmer', 'Buyer', 'Both']),
  message: z.string().trim().min(3).max(600),
});

const userStatusSchema = z.object({
  accountStatus: z.enum(['active', 'deactivated', 'blocked']),
  reason: z.string().trim().max(300).optional(),
});

const buyerVerificationDecisionSchema = z.object({
  decision: z.enum(['approved', 'rejected']),
  note: z.string().trim().max(400).optional(),
});

const buyerFlagSchema = z.object({
  flaggedLowRating: z.boolean(),
  note: z.string().trim().max(300).optional(),
});

const cropFlagSchema = z.object({
  flagged: z.boolean(),
  reportReason: z.string().trim().max(300).optional(),
});

const updatePriceSchema = z.object({
  cropName: z.string().trim().min(2).max(80),
  pricePerKg: z.number().finite().min(1).max(5000),
  unit: z.enum(['per kg', 'per quintal']),
  marketFeePercent: z.number().finite().min(0).max(10).default(1.0),
});

const ttsSchema = z.object({
  text: z.string().trim().min(1, 'Text is required').max(1200, 'Text is too long (max 1200 chars)'),
  lang: z.enum(['en', 'te', 'hi']),
});

function handleRouteError(res: Response, error: unknown, fallbackMessage: string) {
  console.error(fallbackMessage, error);
  const message = error instanceof Error ? error.message : fallbackMessage;
  res.status(500).json({ error: message });
}

const mandiFetchErrors: MandiFetchErrorLog[] = [];
let lastMandiLiveFetchAt: string | undefined;
let lastMandiLiveStatus: 'ok' | 'unconfigured' | 'error' = process.env.DATA_GOV_API_KEY?.trim()
  ? 'ok'
  : 'unconfigured';

function recordMandiFetchError(cropName: string, error: string) {
  lastMandiLiveStatus = 'error';
  mandiFetchErrors.unshift({
    timestamp: new Date().toISOString(),
    cropName,
    source: 'data.gov.in',
    error,
  });
  if (mandiFetchErrors.length > 25) {
    mandiFetchErrors.length = 25;
  }
}

async function tryFetchDataGovMandi(
  cropName: string,
  originLocationText: string,
  originPinCode?: string
): Promise<MandiMarketQuote[] | null> {
  const apiKey = process.env.DATA_GOV_API_KEY?.trim();
  if (!apiKey) {
    lastMandiLiveStatus = 'unconfigured';
    return null;
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1800);
    const commodity = encodeURIComponent(cropName.replace(/\s*\(.*?\)\s*/g, '').trim());
    const url = `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?api-key=${encodeURIComponent(
      apiKey
    )}&format=json&limit=25&filters[commodity]=${commodity}`;

    const resp = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);
    if (!resp.ok) {
      recordMandiFetchError(cropName, `HTTP ${resp.status} from data.gov.in`);
      return null;
    }

    const json = (await resp.json()) as {
      records?: Array<{
        market?: string;
        district?: string;
        state?: string;
        modal_price?: string;
        min_price?: string;
        max_price?: string;
        arrival_date?: string;
      }>;
    };
    if (!json.records || json.records.length === 0) {
      recordMandiFetchError(cropName, 'No live records returned by data.gov.in');
      return null;
    }

    const mapped: Array<MandiMarketQuote | null> = json.records.map((rec, i) => {
      const modalQ = parseFloat(rec.modal_price || '0');
      const minQ = parseFloat(rec.min_price || '0');
      const maxQ = parseFloat(rec.max_price || '0');
      if (!modalQ || modalQ <= 0) return null;

      const city = rec.market || rec.district || 'Mandi';
      const district = rec.district || city;
      const state = rec.state || 'Andhra Pradesh';
      const distanceKm = estimateRoadDistanceKm(
        originLocationText,
        `${city} ${district}`,
        originPinCode
      );

      return {
        marketId: `dgov-${i}-${city.toLowerCase().replace(/\s+/g, '-')}`,
        marketName: `${city} APMC Mandi`,
        city,
        district,
        state,
        distanceKm,
        modalPricePerKg: +(modalQ / 100).toFixed(2),
        minPricePerKg: +((minQ || modalQ * 0.9) / 100).toFixed(2),
        maxPricePerKg: +((maxQ || modalQ * 1.1) / 100).toFixed(2),
        arrivalDate: rec.arrival_date || new Date().toISOString().slice(0, 10),
        source: 'data.gov.in' as const,
      };
    });

    const quotes: MandiMarketQuote[] = mapped
      .filter((x): x is MandiMarketQuote => x !== null)
      .sort((a, b) => a.distanceKm - b.distanceKm)
      .slice(0, 5);

    if (quotes.length > 0) {
      lastMandiLiveFetchAt = new Date().toISOString();
      lastMandiLiveStatus = 'ok';
      return quotes;
    }
    recordMandiFetchError(cropName, 'Live records had missing modal prices');
    return null;
  } catch (err) {
    recordMandiFetchError(
      cropName,
      err instanceof Error ? err.message : 'Network timeout contacting data.gov.in'
    );
    return null;
  }
}

export function createApp(options?: AppOptions): { app: express.Express; store: DataStore } {
  const app = express();
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '8mb' }));

  const store = createDataStore({
    persist: options?.persist ?? false,
    useDatabase: options?.useDatabase,
  });

  const generalLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: options?.rateLimitMax ?? Number(process.env.RATE_LIMIT_MAX || 120),
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        error: 'Rate limit exceeded (HTTP 429). Please wait a minute before trying again.',
        code: 'RATE_LIMITED',
      });
    },
  });

  const authAndBurstLimiter = rateLimit({
    windowMs: 60 * 1000,
    max: options?.authRateLimitMax ?? Number(process.env.AUTH_RATE_LIMIT_MAX || 30),
    standardHeaders: true,
    legacyHeaders: false,
    handler: (_req, res) => {
      res.status(429).json({
        error: 'Too many authentication or burst requests (HTTP 429). Please wait before retrying.',
        code: 'RATE_LIMITED',
      });
    },
  });

  app.use('/api', generalLimiter);

  const requireAuth = async (req: AuthedRequest, res: Response, next: NextFunction) => {
    try {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      if (!token) {
        res.status(401).json({ error: 'Authentication required. Please sign in.' });
        return;
      }

      const hmacPayload = verifyToken(token);
      if (hmacPayload) {
        const user = await store.repo.getUserById(hmacPayload.userId);
        if (!user) {
          res.status(401).json({ error: 'User account not found.' });
          return;
        }
        if (user.accountStatus === 'blocked' || user.accountStatus === 'deactivated') {
          res.status(403).json({
            error: `Account is ${user.accountStatus}. Please contact an administrator.`,
            code: 'ACCOUNT_RESTRICTED',
          });
          return;
        }
        req.authUser = user;
        req.tokenPayload = hmacPayload;
        next();
        return;
      }

      const decodedFirebase = await verifyFirebaseBearerToken(token);
      if (decodedFirebase) {
        const fbEmail = decodedFirebase.email || `${decodedFirebase.uid}@firebase.local`;
        const fbName =
          typeof decodedFirebase.name === 'string' && decodedFirebase.name.trim()
            ? decodedFirebase.name.trim()
            : fbEmail.split('@')[0];
        let user = await store.repo.getUserByUid(decodedFirebase.uid);
        if (!user) {
          user = await store.repo.upsertFirebaseUser({
            uid: decodedFirebase.uid,
            email: fbEmail,
            fullName: fbName,
          });
        }
        if (user.accountStatus === 'blocked' || user.accountStatus === 'deactivated') {
          res.status(403).json({
            error: `Account is ${user.accountStatus}. Please contact an administrator.`,
            code: 'ACCOUNT_RESTRICTED',
          });
          return;
        }
        req.authUser = user;
        next();
        return;
      }

      res.status(401).json({ error: 'Invalid or expired session token.' });
    } catch (error) {
      handleRouteError(res, error, 'Authentication verification failed');
    }
  };

  const requireRole = (...allowedRoles: UserRole[]) => {
    return async (req: AuthedRequest, res: Response, next: NextFunction) => {
      try {
        const user = req.authUser;
        if (!user) {
          res.status(401).json({ error: 'Authentication required.' });
          return;
        }
        if (!allowedRoles.includes(user.role)) {
          await store.repo.addAuditLog({
            userId: user.id,
            actorName: user.fullName,
            actorRole: user.role,
            action: `Blocked unauthorized role access (${user.role}) to ${req.method} ${req.path}`,
            method: req.method,
            path: req.path,
            statusCode: 403,
          });
          res.status(403).json({
            error: `Forbidden (HTTP 403): Role "${user.role}" is not permitted to access this resource.`,
            requiredRoles: allowedRoles,
          });
          return;
        }
        next();
      } catch (error) {
        handleRouteError(res, error, 'Role check failed');
      }
    };
  };

  // Health endpoint (no startup DB probe; lightweight status response)
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, status: 'healthy', timestamp: new Date().toISOString() });
  });

  // Auth: Firebase Google OAuth Sign-In (verifies Firebase ID Token and atomically syncs user in PostgreSQL)
  app.post('/api/auth/firebase', authAndBurstLimiter, async (req, res) => {
    try {
      const authHeader = req.headers.authorization || '';
      const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
      if (!token) {
        res.status(401).json({ error: 'Missing Firebase ID token.' });
        return;
      }
      const decoded = await verifyFirebaseBearerToken(token);
      if (!decoded) {
        res.status(401).json({ error: 'Invalid or expired Firebase ID token.' });
        return;
      }
      const parsed = firebaseLoginSchema.safeParse(req.body ?? {});
      const role = parsed.success ? parsed.data.role : undefined;
      const email = decoded.email || `${decoded.uid}@firebase.local`;
      const fullName =
        typeof decoded.name === 'string' && decoded.name.trim()
          ? decoded.name.trim()
          : email.split('@')[0];

      const user = await store.repo.upsertFirebaseUser({
        uid: decoded.uid,
        email,
        fullName,
        role,
      });

      await store.repo.addAuditLog({
        userId: user.id,
        actorName: user.fullName,
        actorRole: user.role,
        action: `Signed in via Google Firebase Auth as ${user.role}`,
        method: 'POST',
        path: '/api/auth/firebase',
        statusCode: 200,
      });

      res.json({ user: sanitizeUser(user) });
    } catch (error) {
      handleRouteError(res, error, 'Firebase sign-in failed');
    }
  });

  // Auth: Password Login
  app.post('/api/auth/login', authAndBurstLimiter, async (req, res) => {
    try {
      const parsed = loginSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid login payload', details: parsed.error.flatten() });
        return;
      }
      const { identifier, password, role } = parsed.data;
      const user = await store.repo.findUserByIdentifier(identifier, role);

      if (!user) {
        const anyRoleUser = await store.repo.findUserByIdentifier(identifier);
        if (anyRoleUser && anyRoleUser.passwordHash === 'firebase-oauth') {
          res.status(401).json({
            error:
              'This account was created with Google Sign-In and has no password yet. Please click "Continue with Google" to sign in.',
            code: 'GOOGLE_ONLY_ACCOUNT',
            suggestedRole: anyRoleUser.role,
          });
          return;
        }
        if (anyRoleUser && verifyPassword(password, anyRoleUser.passwordHash)) {
          const roleLabel =
            anyRoleUser.role === 'farmer'
              ? 'Farmer'
              : anyRoleUser.role === 'buyer'
              ? 'Buyer'
              : 'Market Admin';
          res.status(401).json({
            error: `This account is registered as a ${roleLabel}. Please switch to the ${roleLabel} role tab and sign in again.`,
            code: 'ROLE_MISMATCH',
            suggestedRole: anyRoleUser.role,
          });
          return;
        }
        await store.repo.addAuditLog({
          userId: 'anonymous',
          actorName: identifier,
          actorRole: 'anonymous',
          action: `Failed login attempt for identifier "${identifier}"`,
          method: 'POST',
          path: '/api/auth/login',
          statusCode: 401,
        });
        res.status(401).json({ error: 'Invalid credentials for the selected role.' });
        return;
      }

      if (user.passwordHash === 'firebase-oauth') {
        res.status(401).json({
          error:
            'This account was created with Google Sign-In and has no password yet. Please click "Continue with Google" to sign in.',
          code: 'GOOGLE_ONLY_ACCOUNT',
        });
        return;
      }

      if (!verifyPassword(password, user.passwordHash)) {
        await store.repo.addAuditLog({
          userId: 'anonymous',
          actorName: identifier,
          actorRole: 'anonymous',
          action: `Failed login attempt for identifier "${identifier}"`,
          method: 'POST',
          path: '/api/auth/login',
          statusCode: 401,
        });
        res.status(401).json({ error: 'Invalid credentials for the selected role.' });
        return;
      }

      if (user.accountStatus === 'blocked' || user.accountStatus === 'deactivated') {
        await store.repo.addAuditLog({
          userId: user.id,
          actorName: user.fullName,
          actorRole: user.role,
          action: `Blocked sign-in attempt on ${user.accountStatus} account (${user.username})`,
          method: 'POST',
          path: '/api/auth/login',
          statusCode: 403,
        });
        res.status(403).json({
          error: `Your account is ${user.accountStatus}${user.blockReason ? `: ${user.blockReason}` : ''}. Please contact an administrator.`,
          code: 'ACCOUNT_RESTRICTED',
        });
        return;
      }

      const token = signToken({
        userId: user.id,
        role: user.role,
        username: user.username,
      });

      await store.repo.addAuditLog({
        userId: user.id,
        actorName: user.fullName,
        actorRole: user.role,
        action: `Signed in successfully as ${user.role}`,
        method: 'POST',
        path: '/api/auth/login',
        statusCode: 200,
      });

      res.json({ token, user: sanitizeUser(user) });
    } catch (error) {
      handleRouteError(res, error, 'Login failed');
    }
  });

  // Auth: Register
  app.post('/api/auth/register', authAndBurstLimiter, async (req, res) => {
    try {
      const parsed = registerSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid registration input', details: parsed.error.flatten() });
        return;
      }
      const data = parsed.data;
      const dup = await store.repo.hasDuplicateUser(data.username, data.email);
      if (dup) {
        res.status(409).json({ error: 'Username or email already registered.' });
        return;
      }

      const newUser: StoredUserRecord = {
        id: `usr-${data.role}-${Date.now()}`,
        fullName: data.fullName,
        username: data.username,
        email: data.email,
        phone: data.phone,
        passwordHash: hashPassword(data.password),
        role: data.role,
        address: data.address,
        approved: data.role !== 'market_admin',
        createdAt: new Date().toISOString().slice(0, 10),
        verification:
          data.role === 'buyer'
            ? { phoneVerified: false, tradeLicenceVerified: false }
            : undefined,
        ratingAvg: data.role === 'buyer' ? 0 : undefined,
        ratingCount: data.role === 'buyer' ? 0 : undefined,
        flaggedLowRating: false,
      };

      const created = await store.repo.createUser(newUser);
      await store.repo.addAuditLog({
        userId: created.id,
        actorName: created.fullName,
        actorRole: created.role,
        action: `Registered new ${created.role} account in ${created.address.city}`,
        method: 'POST',
        path: '/api/auth/register',
        statusCode: 201,
      });

      const token = signToken({
        userId: created.id,
        role: created.role,
        username: created.username,
      });
      res.status(201).json({ token, user: sanitizeUser(created) });
    } catch (error) {
      handleRouteError(res, error, 'Registration failed');
    }
  });

  app.get('/api/auth/me', requireAuth, (req: AuthedRequest, res) => {
    res.json({ user: sanitizeUser(req.authUser!) });
  });

  // Rate limit probe endpoint
  app.get('/api/rate-limit-probe', authAndBurstLimiter, (_req, res) => {
    res.json({ ok: true, timestamp: Date.now() });
  });

  // Bootstrap market catalog (sanitized)
  app.get('/api/bootstrap', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const user = req.authUser!;
      const [
        allUsers,
        allMarkets,
        allFarmerCrops,
        allBuyerReqs,
        allOrders,
        allDisputes,
        allActivityLogs,
        allCustomCrops,
      ] = await Promise.all([
        store.repo.listUsers(),
        store.repo.listMarkets(),
        store.repo.listFarmerCrops(),
        store.repo.listBuyerRequirements(),
        store.repo.listTradeRequests(),
        store.repo.listDisputes(),
        store.repo.listActivityLogs(),
        store.repo.listCustomCrops(),
      ]);

      const buyerMap = new Map(
        allUsers.filter((u) => u.role === 'buyer').map((u) => [u.id, u])
      );
      const enrichedReqs = allBuyerReqs.map((br) => {
        const bUser = buyerMap.get(br.buyerId);
        return {
          ...br,
          buyerVerified: Boolean(
            bUser?.verification?.phoneVerified && bUser?.verification?.tradeLicenceVerified
          ),
          buyerRatingAvg: bUser?.ratingAvg ?? br.buyerRatingAvg,
          buyerFlaggedLowRating: bUser?.flaggedLowRating ?? br.buyerFlaggedLowRating ?? false,
        };
      });

      const scopedOrders = isAdminRole(user.role)
        ? allOrders
        : allOrders.filter((r) => r.senderId === user.id || r.receiverId === user.id);

      const scopedDisputes = isAdminRole(user.role)
        ? allDisputes
        : allDisputes.filter((d) => {
            const ord = allOrders.find((o) => o.id === d.orderId);
            return ord && (ord.senderId === user.id || ord.receiverId === user.id);
          });

      res.json({
        user: sanitizeUser(user),
        users: isAdminRole(user.role)
          ? allUsers.map(sanitizeUser)
          : allUsers.map((u) => ({
              id: u.id,
              fullName: u.fullName,
              username: u.username,
              role: u.role,
              approved: u.approved,
              address: {
                houseNumber: '',
                streetName: '',
                villageOrTown: u.address.villageOrTown,
                city: u.address.city,
                district: u.address.district,
                state: u.address.state,
                pinCode: u.address.pinCode,
              },
              email: '',
              phone: '',
              createdAt: u.createdAt,
              verification: u.verification,
              ratingAvg: u.ratingAvg,
              ratingCount: u.ratingCount,
              flaggedLowRating: u.flaggedLowRating,
            })),
        markets: allMarkets,
        farmerCrops: allFarmerCrops,
        buyerRequirements: enrichedReqs,
        tradeRequests: scopedOrders,
        disputes: scopedDisputes,
        activityLogs: allActivityLogs,
        customCrops: allCustomCrops,
      });
    } catch (error) {
      handleRouteError(res, error, 'Failed to load marketplace data');
    }
  });

  // Fast Search (< 2s NFR)
  app.get('/api/search', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const startMs = Date.now();
      const user = req.authUser!;
      const cropQuery = String(req.query.crop || '').trim().toLowerCase();
      const maxDistanceKm = req.query.maxDistanceKm ? Number(req.query.maxDistanceKm) : null;
      const qualityFilter = String(req.query.quality || '').trim();
      const originText = `${user.address.villageOrTown} ${user.address.city} ${user.address.district}`;

      const listings = await store.repo.listFarmerCrops();
      const crops = listings
        .map((fc) => {
          const distanceKm = estimateRoadDistanceKm(
            originText,
            `${fc.farmLocation} ${fc.city} ${fc.district}`,
            user.address.pinCode,
            fc.farmerAddress.pinCode
          );
          return { ...fc, distanceKm };
        })
        .filter((fc) => {
          if (cropQuery && !fc.cropName.toLowerCase().includes(cropQuery)) return false;
          if (qualityFilter && qualityFilter !== 'all' && fc.quality !== qualityFilter) return false;
          if (
            maxDistanceKm !== null &&
            !Number.isNaN(maxDistanceKm) &&
            maxDistanceKm > 0 &&
            fc.distanceKm > maxDistanceKm
          ) {
            return false;
          }
          return true;
        })
        .sort((a, b) => a.distanceKm - b.distanceKm);

      res.json({
        results: crops,
        count: crops.length,
        durationMs: Date.now() - startMs,
      });
    } catch (error) {
      handleRouteError(res, error, 'Crop search failed');
    }
  });

  // R2: Fair Price Guidance
  app.get('/api/guidance/mandi', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const user = req.authUser!;
      const cropName = String(req.query.crop || 'Tomatoes').trim() || 'Tomatoes';
      const quality = (String(req.query.quality || 'Grade A') as CropQuality) || 'Grade A';
      const originText = `${user.address.villageOrTown} ${user.address.city} ${user.address.district}`;

      const [externalQuotes, allMarkets, allReqs] = await Promise.all([
        tryFetchDataGovMandi(cropName, originText, user.address.pinCode),
        store.repo.listMarkets(),
        store.repo.listBuyerRequirements(),
      ]);

      const guidance = buildPriceGuidance({
        cropName,
        quality,
        originLocationText: originText,
        originPinCode: user.address.pinCode,
        markets: allMarkets,
        buyers: allReqs,
        externalQuotes: externalQuotes || undefined,
      });

      res.json(guidance);
    } catch (error) {
      handleRouteError(res, error, 'Failed to build mandi price guidance');
    }
  });

  // Live official data.gov.in Agmarknet yards & daily prices sync (server-side API key only)
  app.get('/api/markets/data-gov', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const apiKey = process.env.DATA_GOV_API_KEY?.trim();
      const stateParam = typeof req.query.state === 'string' && req.query.state.trim()
        ? req.query.state.trim()
        : 'Andhra Pradesh';
      const districtParam = typeof req.query.district === 'string' && req.query.district.trim()
        ? req.query.district.trim()
        : '';
      const rawLimit = Number(req.query.limit || 100);
      const limit = Number.isFinite(rawLimit) ? Math.min(200, Math.max(10, Math.round(rawLimit))) : 100;

      const allMarkets = await store.repo.listMarkets();
      if (!apiKey) {
        lastMandiLiveStatus = 'unconfigured';
        res.json({
          source: 'snapshot-data-gov',
          configured: false,
          syncedRecords: 0,
          syncedMarkets: 0,
          marketCount: allMarkets.length,
          fetchedAt: new Date().toISOString(),
          message:
            'Showing verified data.gov.in / Agmarknet AP yard snapshot (98 APMC yards). Add DATA_GOV_API_KEY in server Secrets to pull live daily updates directly from data.gov.in.',
          markets: allMarkets,
        });
        return;
      }

      const params = new URLSearchParams({
        'api-key': apiKey,
        format: 'json',
        limit: String(limit),
      });
      if (stateParam && stateParam.toLowerCase() !== 'all') {
        params.set('filters[state]', stateParam);
      }
      if (districtParam) {
        params.set('filters[district]', districtParam);
      }

      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);
      const url = `https://api.data.gov.in/resource/9ef84268-d588-465a-a308-a864a43d0070?${params.toString()}`;

      let resp: globalThis.Response;
      try {
        resp = await fetch(url, { signal: controller.signal });
      } finally {
        clearTimeout(timeout);
      }

      if (!resp.ok) {
        recordMandiFetchError(`markets:${stateParam}`, `HTTP ${resp.status} from data.gov.in`);
        res.json({
          source: 'snapshot-data-gov',
          configured: true,
          syncedRecords: 0,
          syncedMarkets: 0,
          marketCount: allMarkets.length,
          fetchedAt: new Date().toISOString(),
          message: `data.gov.in returned HTTP ${resp.status}. Keeping verified snapshot yards.`,
          markets: allMarkets,
        });
        return;
      }

      const json = (await resp.json()) as {
        records?: Array<{
          state?: string;
          district?: string;
          market?: string;
          commodity?: string;
          variety?: string;
          grade?: string;
          arrival_date?: string;
          min_price?: string;
          max_price?: string;
          modal_price?: string;
        }>;
      };

      const records = Array.isArray(json.records) ? json.records : [];
      if (records.length === 0) {
        recordMandiFetchError(`markets:${stateParam}`, 'No live market records returned by data.gov.in');
        res.json({
          source: 'snapshot-data-gov',
          configured: true,
          syncedRecords: 0,
          syncedMarkets: 0,
          marketCount: allMarkets.length,
          fetchedAt: new Date().toISOString(),
          message: `No live records returned by data.gov.in for ${stateParam}${districtParam ? ` / ${districtParam}` : ''}. Keeping verified snapshot yards.`,
          markets: allMarkets,
        });
        return;
      }

      let syncedRecords = 0;
      const touchedMarketIds = new Set<string>();
      const grouped = new Map<
        string,
        {
          state: string;
          district: string;
          rawMarket: string;
          cleanName: string;
          town: string;
          rows: Array<{
            cropName: string;
            modalQ: number;
            arrivalDate: string;
          }>;
        }
      >();

      for (const rec of records) {
        const rawMarket = rec.market?.trim();
        const modalQ = parseFloat(rec.modal_price || '0');
        const rawCommodity = rec.commodity?.trim();
        if (!rawMarket || !rawCommodity || !Number.isFinite(modalQ) || modalQ <= 0) continue;

        const state = rec.state?.trim() || stateParam;
        const district = normalizeDistrictName(rec.district?.trim() || rawMarket);
        const cleanName = normalizeYardName(rawMarket);
        const town = extractYardTown(rawMarket, district);
        const cropName = mapCsvCommodityToCanonicalCrop(rawCommodity);
        const arrivalDate = rec.arrival_date?.trim() || new Date().toISOString().slice(0, 10);
        const key = `${state.toLowerCase()}|${district.toLowerCase()}|${town.toLowerCase()}`;

        const bucket = grouped.get(key) || {
          state,
          district,
          rawMarket,
          cleanName,
          town,
          rows: [],
        };
        bucket.rows.push({ cropName, modalQ, arrivalDate });
        grouped.set(key, bucket);
        syncedRecords += 1;
      }

      const normToken = (v: string) => v.toLowerCase().replace(/[^a-z0-9]/g, '');

      for (const group of grouped.values()) {
        const groupTownTok = normToken(group.town);
        const groupDistTok = normToken(group.district);
        const existing = allMarkets.find((m) => {
          const mTownTok = normToken(extractYardTown(m.marketName, m.city));
          const mDistTok = normToken(normalizeDistrictName(m.district));
          return (
            m.state.toLowerCase() === group.state.toLowerCase() &&
            mTownTok === groupTownTok &&
            (mDistTok === groupDistTok || mDistTok.includes(groupDistTok) || groupDistTok.includes(mDistTok))
          );
        });

        if (existing) {
          const nextCrops: MarketCropPrice[] = existing.crops.map((c) => ({ ...c, history: [...c.history] }));
          for (const row of group.rows) {
            const pricePerKg = +(row.modalQ / 100).toFixed(2);
            const pricePerQuintal = Math.round(row.modalQ);
            const idx = nextCrops.findIndex(
              (c) => normToken(c.cropName) === normToken(row.cropName)
            );
            const updatedLabel = `${row.arrivalDate} (data.gov.in LIVE)`;
            if (idx >= 0) {
              const prev = nextCrops[idx];
              if (prev.pricePerQuintal !== pricePerQuintal) {
                nextCrops[idx].history.unshift({
                  pricePerKg: prev.pricePerKg,
                  pricePerQuintal: prev.pricePerQuintal,
                  updatedAt: prev.lastUpdated,
                  updatedBy: 'Previous Snapshot',
                });
              }
              nextCrops[idx].pricePerKg = pricePerKg;
              nextCrops[idx].pricePerQuintal = pricePerQuintal;
              nextCrops[idx].lastUpdated = updatedLabel;
            } else {
              nextCrops.push({
                id: `dgov-${existing.id}-${normToken(row.cropName)}`,
                cropName: row.cropName,
                pricePerKg,
                pricePerQuintal,
                unit: 'per quintal',
                qualityAccepted: ['Grade A', 'Grade B', 'Grade C'],
                maxCapacityKg: 30000,
                marketFeePercent: 1.0,
                lastUpdated: updatedLabel,
                updatedByAdminId: 'usr-mktadmin-1',
                history: [],
              });
            }
          }
          await store.repo.updateMarketCrops(existing.id, nextCrops);
          touchedMarketIds.add(existing.id);
        } else {
          const slug = `${normToken(group.town)}-${normToken(group.district)}`.slice(0, 48);
          const newId = `mkt-dgov-${slug}`;
          const cropMap = new Map<string, MarketCropPrice>();
          for (const row of group.rows) {
            const ck = normToken(row.cropName);
            cropMap.set(ck, {
              id: `dgov-${slug}-${ck}`,
              cropName: row.cropName,
              pricePerKg: +(row.modalQ / 100).toFixed(2),
              pricePerQuintal: Math.round(row.modalQ),
              unit: 'per quintal',
              qualityAccepted: ['Grade A', 'Grade B', 'Grade C'],
              maxCapacityKg: 30000,
              marketFeePercent: 1.0,
              lastUpdated: `${row.arrivalDate} (data.gov.in LIVE)`,
              updatedByAdminId: 'usr-mktadmin-1',
              history: [],
            });
          }
          const created: MarketRecord = {
            id: newId,
            marketName: /\b(APMC|AMC|Mandi|Yard)\b/i.test(group.cleanName)
              ? group.cleanName
              : `${group.cleanName} APMC`,
            marketLocation: `${group.town} Agricultural Market Yard`,
            city: group.town,
            district: group.district,
            state: group.state,
            pinCode: '',
            adminId: 'usr-mktadmin-1',
            crops: Array.from(cropMap.values()),
          };
          await store.repo.createMarket(created);
          touchedMarketIds.add(newId);
        }
      }

      lastMandiLiveFetchAt = new Date().toISOString();
      lastMandiLiveStatus = 'ok';
      const updatedMarkets = await store.repo.listMarkets();
      res.json({
        source: 'live-data-gov',
        configured: true,
        syncedRecords,
        syncedMarkets: touchedMarketIds.size,
        marketCount: updatedMarkets.length,
        fetchedAt: lastMandiLiveFetchAt,
        message: `Synced ${syncedRecords} live quotes across ${touchedMarketIds.size} real yards from data.gov.in (${stateParam}).`,
        markets: updatedMarkets,
      });
    } catch (error) {
      const msg =
        error instanceof Error ? error.message : 'Network timeout contacting data.gov.in';
      recordMandiFetchError('markets:sync', msg);
      const fallbackMarkets = await store.repo.listMarkets();
      res.json({
        source: 'snapshot-data-gov',
        configured: Boolean(process.env.DATA_GOV_API_KEY?.trim()),
        syncedRecords: 0,
        syncedMarkets: 0,
        marketCount: fallbackMarkets.length,
        fetchedAt: new Date().toISOString(),
        message: `Could not reach data.gov.in right now (${msg}). Showing verified snapshot yards.`,
        markets: fallbackMarkets,
      });
    }
  });

  // R1 / R4: Farmer Lists Crop
  app.post('/api/crops', requireAuth, requireRole('farmer'), async (req: AuthedRequest, res) => {
    try {
      const parsed = createCropSchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid crop listing data', details: parsed.error.flatten() });
        return;
      }
      const user = req.authUser!;
      const data = parsed.data;
      const allMarkets = await store.repo.listMarkets();
      const qualityPricing = getVarietyQualityPricing(
        data.cropName,
        data.variety,
        data.quality,
        allMarkets
      );

      if (
        qualityPricing.requiresDecrease &&
        data.expectedPricePerKg > qualityPricing.maxAllowedPricePerKg
      ) {
        const varietyLabel = data.variety ? ` (${data.variety})` : '';
        res.status(400).json({
          code: 'QUALITY_PRICE_CAP_EXCEEDED',
          error: `Because quality is ${data.quality} for ${data.cropName}${varietyLabel}, please decrease your price to ₹${qualityPricing.maxAllowedPricePerKg}/kg or lower (recommended ₹${qualityPricing.recommendedPricePerKg}/kg vs Grade A ₹${qualityPricing.benchmarkGradeAPerKg}/kg).`,
          qualityPricing,
        });
        return;
      }

      const listing: FarmerCropListing = {
        id: `crop-${Date.now()}`,
        farmerId: user.id,
        farmerName: user.fullName,
        farmerPhone: user.phone,
        farmerAddress: user.address,
        cropName: data.cropName,
        variety: data.variety,
        quantityKg: data.quantityKg,
        quality: data.quality,
        expectedPricePerKg: data.expectedPricePerKg,
        harvestDate: data.harvestDate,
        farmLocation:
          data.farmLocation || `${user.address.villageOrTown}, ${user.address.city}`,
        city: user.address.city,
        district: user.address.district,
        createdAt: new Date().toISOString().slice(0, 10),
        photoGrade: data.photoGrade,
        photoConfidence: data.photoConfidence,
      };

      const created = await store.repo.createFarmerCrop(listing);
      await store.repo.addCustomCrop(data.cropName);

      await store.repo.addAuditLog({
        userId: user.id,
        actorName: user.fullName,
        actorRole: user.role,
        action: `Listed ${created.quantityKg} kg ${created.quality} ${created.cropName}${created.variety ? ` (${created.variety})` : ''} at ₹${created.expectedPricePerKg}/kg`,
        method: 'POST',
        path: '/api/crops',
        statusCode: 201,
      });

      res.status(201).json({ crop: created, qualityPricing });
    } catch (error) {
      handleRouteError(res, error, 'Failed to create crop listing');
    }
  });

  app.delete(
    '/api/crops/:id',
    requireAuth,
    requireRole('farmer', 'market_admin'),
    async (req: AuthedRequest, res) => {
      try {
        const user = req.authUser!;
        const target = await store.repo.getFarmerCropById(String(req.params.id));
        if (!target) {
          res.status(404).json({ error: 'Crop listing not found.' });
          return;
        }
        if (user.role === 'farmer' && target.farmerId !== user.id) {
          res.status(403).json({ error: 'Forbidden: cannot delete another farmer listing.' });
          return;
        }
        await store.repo.deleteFarmerCrop(target.id);
        await store.repo.addAuditLog({
          userId: user.id,
          actorName: user.fullName,
          actorRole: user.role,
          action: `Removed crop listing ${target.id} (${target.cropName})`,
          method: 'DELETE',
          path: req.path,
          statusCode: 200,
        });
        res.json({ ok: true });
      } catch (error) {
        handleRouteError(res, error, 'Failed to delete crop listing');
      }
    }
  );

  // Flag / report a crop listing or clear report (Admin)
  app.patch(
    '/api/crops/:id/flag',
    requireAuth,
    requireRole('farmer', 'buyer', 'market_admin'),
    async (req: AuthedRequest, res) => {
      try {
        const parsed = cropFlagSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid report payload', details: parsed.error.flatten() });
          return;
        }
        const user = req.authUser!;
        if (!parsed.data.flagged && !isAdminRole(user.role)) {
          res.status(403).json({ error: 'Only administrators can clear a reported listing.' });
          return;
        }
        const target = await store.repo.getFarmerCropById(String(req.params.id));
        if (!target) {
          res.status(404).json({ error: 'Crop listing not found.' });
          return;
        }
        const updated = await store.repo.updateFarmerCrop(target.id, {
          flagged: parsed.data.flagged,
          reportReason: parsed.data.flagged
            ? parsed.data.reportReason || 'Flagged for admin review'
            : undefined,
        });
        await store.repo.addAuditLog({
          userId: user.id,
          actorName: user.fullName,
          actorRole: user.role,
          action: parsed.data.flagged
            ? `Reported crop listing ${target.id} (${target.cropName}): ${parsed.data.reportReason || 'Review requested'}`
            : `Cleared report flag on crop listing ${target.id} (${target.cropName})`,
          method: 'PATCH',
          path: req.path,
          statusCode: 200,
        });
        res.json({ crop: updated });
      } catch (error) {
        handleRouteError(res, error, 'Failed to update listing report status');
      }
    }
  );

  // Buyer publishes requirement
  app.post(
    '/api/requirements',
    requireAuth,
    requireRole('buyer'),
    async (req: AuthedRequest, res) => {
      try {
        const parsed = createRequirementSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid requirement payload', details: parsed.error.flatten() });
          return;
        }
        const user = req.authUser!;
        const data = parsed.data;
        const reqRecord: BuyerRequirement = {
          id: `req-buy-${Date.now()}`,
          buyerId: user.id,
          buyerName: user.fullName,
          buyerOrganization: user.fullName,
          buyerPhone: user.phone,
          buyerAddress: user.address,
          cropName: data.cropName,
          variety: data.variety,
          requiredQuantityKg: data.requiredQuantityKg,
          requiredQuality: data.requiredQuality,
          expectedPricePerKg: data.expectedPricePerKg,
          buyerLocation:
            data.buyerLocation || `${user.address.villageOrTown}, ${user.address.city}`,
          city: user.address.city,
          district: user.address.district,
          deliveryDate: data.deliveryDate,
          additionalRequirements:
            data.additionalRequirements || 'Direct weighbridge settlement upon quality verification.',
          createdAt: new Date().toISOString().slice(0, 10),
          buyerVerified: Boolean(
            user.verification?.phoneVerified && user.verification?.tradeLicenceVerified
          ),
          buyerRatingAvg: user.ratingAvg,
          buyerFlaggedLowRating: user.flaggedLowRating,
        };
        const created = await store.repo.createBuyerRequirement(reqRecord);
        await store.repo.addAuditLog({
          userId: user.id,
          actorName: user.fullName,
          actorRole: user.role,
          action: `Published buyer requirement for ${created.requiredQuantityKg} kg ${created.cropName} at ₹${created.expectedPricePerKg}/kg`,
          method: 'POST',
          path: '/api/requirements',
          statusCode: 201,
        });
        res.status(201).json({ requirement: created });
      } catch (error) {
        handleRouteError(res, error, 'Failed to create buyer requirement');
      }
    }
  );

  app.delete(
    '/api/requirements/:id',
    requireAuth,
    requireRole('buyer', 'market_admin'),
    async (req: AuthedRequest, res) => {
      try {
        const user = req.authUser!;
        const target = await store.repo.getBuyerRequirementById(String(req.params.id));
        if (!target) {
          res.status(404).json({ error: 'Buyer requirement not found.' });
          return;
        }
        if (user.role === 'buyer' && target.buyerId !== user.id) {
          res.status(403).json({ error: 'Forbidden: cannot delete another buyer requirement.' });
          return;
        }
        await store.repo.deleteBuyerRequirement(target.id);
        await store.repo.addAuditLog({
          userId: user.id,
          actorName: user.fullName,
          actorRole: user.role,
          action: `Removed buyer requirement ${target.id} (${target.cropName})`,
          method: 'DELETE',
          path: req.path,
          statusCode: 200,
        });
        res.json({ ok: true });
      } catch (error) {
        handleRouteError(res, error, 'Failed to delete buyer requirement');
      }
    }
  );

  // R1 / R2: Create Offer / Trade Request
  app.post(
    '/api/offers',
    requireAuth,
    requireRole('farmer', 'buyer'),
    async (req: AuthedRequest, res) => {
      try {
        const parsed = createOfferSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid offer payload', details: parsed.error.flatten() });
          return;
        }
        const user = req.authUser!;
        const data = parsed.data;
        const receiver = await store.repo.getUserById(data.receiverId);
        if (!receiver || (receiver.role !== 'farmer' && receiver.role !== 'buyer')) {
          res.status(404).json({ error: 'Counterparty user not found.' });
          return;
        }

        const [allMarkets, allReqs] = await Promise.all([
          store.repo.listMarkets(),
          store.repo.listBuyerRequirements(),
        ]);

        const guidance = buildPriceGuidance({
          cropName: data.cropName,
          quality: data.quality,
          originLocationText: `${user.address.villageOrTown} ${user.address.city}`,
          originPinCode: user.address.pinCode,
          markets: allMarkets,
          buyers: allReqs,
        });
        const fairness = evaluateOfferFairness(data.offeredPricePerKg, guidance.fairPriceRange);

        const newOrder: TradeRequest = {
          id: `TR-2026-${Math.floor(1000 + Math.random() * 9000)}`,
          senderId: user.id,
          senderName: user.fullName,
          senderRole: user.role as 'farmer' | 'buyer',
          senderAddress: user.address,
          receiverId: receiver.id,
          receiverName: receiver.fullName,
          receiverRole: receiver.role as 'farmer' | 'buyer',
          receiverAddress: receiver.address,
          cropName: data.cropName,
          variety: data.variety,
          quantityKg: data.quantityKg,
          quality: data.quality,
          offeredPricePerKg: data.offeredPricePerKg,
          relatedListingId: data.relatedListingId,
          dateOfRequest: new Date().toLocaleString('en-IN', {
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          }),
          status: 'Pending',
          notes:
            data.notes ||
            `Direct offer for ${data.quantityKg} kg ${data.quality} ${data.cropName} at ₹${data.offeredPricePerKg}/kg.`,
          lowOfferWarning: fairness.isBelowFairRange,
          messages: [
            {
              id: `msg-${Date.now()}`,
              senderId: user.id,
              senderName: user.fullName,
              text:
                data.notes ||
                `Offer submitted for ${data.quantityKg} kg ${data.quality} ${data.cropName} at ₹${data.offeredPricePerKg}/kg.`,
              timestamp: new Date().toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
              }),
            },
          ],
        };

        const created = await store.repo.createTradeRequest(newOrder);
        await store.repo.addAuditLog({
          userId: user.id,
          actorName: user.fullName,
          actorRole: user.role,
          action: `Created offer ${created.id} for ${created.quantityKg} kg ${created.cropName} @ ₹${created.offeredPricePerKg}/kg${
            fairness.isBelowFairRange ? ' [LOW OFFER WARNING]' : ''
          }`,
          method: 'POST',
          path: '/api/offers',
          statusCode: 201,
        });

        res.status(201).json({ order: created, fairness });
      } catch (error) {
        handleRouteError(res, error, 'Failed to create trade offer');
      }
    }
  );

  // R1: Order lifecycle transitions
  app.patch(
    '/api/orders/:id/status',
    requireAuth,
    requireRole('farmer', 'buyer'),
    async (req: AuthedRequest, res) => {
      try {
        const parsed = updateStatusSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid status update', details: parsed.error.flatten() });
          return;
        }
        const user = req.authUser!;
        const order = await store.repo.getTradeRequestById(String(req.params.id));
        if (!order) {
          res.status(404).json({ error: 'Order not found.' });
          return;
        }
        if (order.senderId !== user.id && order.receiverId !== user.id) {
          res.status(403).json({ error: 'Forbidden: you are not a party to this order.' });
          return;
        }

        const nextStatus: RequestStatus = parsed.data.status;
        const validTransitions: Record<RequestStatus, RequestStatus[]> = {
          Pending: ['Accepted', 'Rejected', 'Cancelled'],
          Accepted: ['Picked Up', 'Cancelled'],
          'Picked Up': ['Delivered', 'Cancelled'],
          Delivered: ['Cancelled'],
          Paid: [],
          Rejected: [],
          Cancelled: [],
        };

        if (!validTransitions[order.status].includes(nextStatus)) {
          res.status(400).json({
            error: `Cannot transition order from "${order.status}" to "${nextStatus}".`,
          });
          return;
        }

        if (
          order.status === 'Pending' &&
          (nextStatus === 'Accepted' || nextStatus === 'Rejected') &&
          order.receiverId !== user.id
        ) {
          res.status(403).json({ error: 'Only the offer recipient can accept or reject a pending offer.' });
          return;
        }

        if (
          (nextStatus === 'Picked Up' || nextStatus === 'Delivered') &&
          user.role !== 'farmer'
        ) {
          res.status(403).json({
            error: 'Only the farmer can mark an order as Picked Up or Delivered.',
          });
          return;
        }

        const nowIso = new Date().toISOString();
        const patch: Partial<TradeRequest> = { status: nextStatus };
        if (nextStatus === 'Accepted') patch.acceptedAt = nowIso;
        if (nextStatus === 'Picked Up') patch.pickedUpAt = nowIso;
        if (nextStatus === 'Delivered') patch.deliveredAt = nowIso;

        if (nextStatus === 'Cancelled') {
          const refundNote = order.advanceReceipt
            ? ` Advance of ₹${order.advanceReceipt.amountInr.toLocaleString('en-IN')} is flagged for refund review.`
            : '';
          patch.messages = [
            ...order.messages,
            {
              id: `msg-${Date.now()}`,
              senderId: user.id,
              senderName: user.fullName,
              text: `Order cancelled by ${user.role === 'buyer' ? 'Buyer' : 'Farmer'} (${user.fullName}).${refundNote}`,
              timestamp: new Date().toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
              }),
            },
          ];
        } else if (nextStatus === 'Accepted') {
          const totalInr = Math.round(order.quantityKg * order.offeredPricePerKg);
          const suggestedAdvance = Math.round(totalInr * 0.25);
          patch.messages = [
            ...order.messages,
            {
              id: `msg-${Date.now()}`,
              senderId: user.id,
              senderName: user.fullName,
              text: `Order accepted! Buyer can now pay an advance (e.g., 25% = ₹${suggestedAdvance.toLocaleString('en-IN')}) to confirm dispatch.`,
              timestamp: new Date().toLocaleTimeString('en-IN', {
                hour: '2-digit',
                minute: '2-digit',
              }),
            },
          ];
        }

        const updated = await store.repo.updateTradeRequest(order.id, patch);

        await store.repo.addAuditLog({
          userId: user.id,
          actorName: user.fullName,
          actorRole: user.role,
          action: `Updated order ${order.id} status to ${nextStatus}${
            nextStatus === 'Cancelled' && order.advanceReceipt
              ? ` (advance refund pending ₹${order.advanceReceipt.amountInr})`
              : ''
          }`,
          method: 'PATCH',
          path: req.path,
          statusCode: 200,
        });

        res.json({ order: updated });
      } catch (error) {
        handleRouteError(res, error, 'Failed to update order status');
      }
    }
  );

  // Advance Payment by Buyer once Order is Accepted
  app.post(
    '/api/orders/:id/pay-advance',
    requireAuth,
    requireRole('buyer'),
    async (req: AuthedRequest, res) => {
      try {
        const parsed = payAdvanceSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid advance payment payload', details: parsed.error.flatten() });
          return;
        }
        const user = req.authUser!;
        const order = await store.repo.getTradeRequestById(String(req.params.id));
        if (!order) {
          res.status(404).json({ error: 'Order not found.' });
          return;
        }
        const buyerIdInOrder = order.senderRole === 'buyer' ? order.senderId : order.receiverId;
        if (buyerIdInOrder !== user.id) {
          res.status(403).json({ error: 'Forbidden: only the assigned buyer can pay advance for this order.' });
          return;
        }
        if (order.status !== 'Accepted' && order.status !== 'Picked Up') {
          res.status(400).json({
            error: 'Order must be in "Accepted" or "Picked Up" status before paying advance money.',
          });
          return;
        }
        if (order.advanceReceipt) {
          res.status(400).json({ error: 'Advance payment has already been recorded for this order.' });
          return;
        }

        const farmerName = order.senderRole === 'farmer' ? order.senderName : order.receiverName;
        const totalOrderAmountInr = Math.round(order.quantityKg * order.offeredPricePerKg);
        const advancePercent = Math.round(parsed.data.advancePercent);
        const advanceAmountInr = Math.round((totalOrderAmountInr * advancePercent) / 100);
        const balanceOnDelivery = Math.max(0, totalOrderAmountInr - advanceAmountInr);
        const nowIso = new Date().toISOString();

        const advanceReceipt: PaymentReceipt = {
          receiptId: `ADV-${Date.now().toString().slice(-6)}`,
          razorpayOrderId: `order_adv_${crypto.randomBytes(4).toString('hex')}`,
          razorpayPaymentId:
            parsed.data.razorpayPaymentId || `pay_adv_${crypto.randomBytes(5).toString('hex')}`,
          amountInr: advanceAmountInr,
          method: parsed.data.method,
          paidAt: nowIso,
          buyerName: user.fullName,
          farmerName,
          cropName: order.variety ? `${order.cropName} (${order.variety})` : order.cropName,
          quantityKg: order.quantityKg,
          mode: 'sandbox',
          type: 'advance',
          advancePercent,
          totalOrderAmountInr,
        };

        const chatMsg = {
          id: `msg-${Date.now()}`,
          senderId: user.id,
          senderName: user.fullName,
          text: `Advance payment received: ₹${advanceAmountInr.toLocaleString('en-IN')} (${advancePercent}% via ${parsed.data.method}). Remaining balance on delivery: ₹${balanceOnDelivery.toLocaleString('en-IN')}.`,
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        };

        const updated = await store.repo.updateTradeRequest(order.id, {
          advancePaidAt: nowIso,
          advanceReceipt,
          messages: [...order.messages, chatMsg],
        });

        await store.repo.addAuditLog({
          userId: user.id,
          actorName: user.fullName,
          actorRole: user.role,
          action: `Paid ${advancePercent}% advance ₹${advanceAmountInr} (${advanceReceipt.razorpayPaymentId}) for ${order.status.toLowerCase()} order ${order.id}`,
          method: 'POST',
          path: req.path,
          statusCode: 200,
        });

        res.json({ order: updated, advanceReceipt });
      } catch (error) {
        handleRouteError(res, error, 'Advance payment processing failed');
      }
    }
  );

  // R1: Razorpay Sandbox Payment & Receipt
  app.post(
    '/api/orders/:id/pay',
    requireAuth,
    requireRole('buyer'),
    async (req: AuthedRequest, res) => {
      try {
        const parsed = payOrderSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid payment payload', details: parsed.error.flatten() });
          return;
        }
        const user = req.authUser!;
        const order = await store.repo.getTradeRequestById(String(req.params.id));
        if (!order) {
          res.status(404).json({ error: 'Order not found.' });
          return;
        }
        const buyerIdInOrder = order.senderRole === 'buyer' ? order.senderId : order.receiverId;
        if (buyerIdInOrder !== user.id) {
          res.status(403).json({ error: 'Forbidden: only the assigned buyer can pay for this order.' });
          return;
        }
        if (order.status !== 'Delivered') {
          res.status(400).json({
            error: 'Order must be in "Delivered" status before recording sandbox payment.',
          });
          return;
        }

        const farmerName = order.senderRole === 'farmer' ? order.senderName : order.receiverName;
        const totalOrderAmountInr = Math.round(order.quantityKg * order.offeredPricePerKg);
        const advanceDeductedInr = order.advanceReceipt?.amountInr || 0;
        const balanceAmountInr = Math.max(0, totalOrderAmountInr - advanceDeductedInr);
        const nowIso = new Date().toISOString();
        const receipt: PaymentReceipt = {
          receiptId: `RCPT-${Date.now().toString().slice(-6)}`,
          razorpayOrderId: `order_sbx_${crypto.randomBytes(4).toString('hex')}`,
          razorpayPaymentId:
            parsed.data.razorpayPaymentId || `pay_sbx_${crypto.randomBytes(5).toString('hex')}`,
          amountInr: balanceAmountInr,
          method: parsed.data.method,
          paidAt: nowIso,
          buyerName: user.fullName,
          farmerName,
          cropName: order.variety ? `${order.cropName} (${order.variety})` : order.cropName,
          quantityKg: order.quantityKg,
          mode: 'sandbox',
          type: 'final',
          advanceDeductedInr,
          totalOrderAmountInr,
        };

        const chatMsg = {
          id: `msg-${Date.now()}`,
          senderId: user.id,
          senderName: user.fullName,
          text:
            advanceDeductedInr > 0
              ? `Final balance paid: ₹${balanceAmountInr.toLocaleString('en-IN')} (Total ₹${totalOrderAmountInr.toLocaleString('en-IN')} − Advance ₹${advanceDeductedInr.toLocaleString('en-IN')}).`
              : `Full payment completed: ₹${balanceAmountInr.toLocaleString('en-IN')} via ${parsed.data.method}.`,
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        };

        const updated = await store.repo.updateTradeRequest(order.id, {
          status: 'Paid',
          paidAt: nowIso,
          paymentReceipt: receipt,
          messages: [...order.messages, chatMsg],
        });

        await store.repo.addAuditLog({
          userId: user.id,
          actorName: user.fullName,
          actorRole: user.role,
          action: `Recorded Razorpay sandbox final payment ${receipt.razorpayPaymentId} (₹${balanceAmountInr}${advanceDeductedInr ? `, advance deducted ₹${advanceDeductedInr}` : ''}) for order ${order.id}`,
          method: 'POST',
          path: req.path,
          statusCode: 200,
        });

        res.json({ order: updated, receipt });
      } catch (error) {
        handleRouteError(res, error, 'Payment processing failed');
      }
    }
  );

  // Order chat messages
  app.post(
    '/api/orders/:id/messages',
    requireAuth,
    requireRole('farmer', 'buyer'),
    async (req: AuthedRequest, res) => {
      try {
        const textSchema = z.object({ text: z.string().trim().min(1).max(600) });
        const parsed = textSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Message text is required.' });
          return;
        }
        const user = req.authUser!;
        const order = await store.repo.getTradeRequestById(String(req.params.id));
        if (!order) {
          res.status(404).json({ error: 'Order not found.' });
          return;
        }
        if (order.senderId !== user.id && order.receiverId !== user.id) {
          res.status(403).json({ error: 'Forbidden: cannot message on unrelated order.' });
          return;
        }

        const msg = {
          id: `msg-${Date.now()}`,
          senderId: user.id,
          senderName: user.fullName,
          text: parsed.data.text,
          timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
        };
        const updated = await store.repo.updateTradeRequest(order.id, {
          messages: [...order.messages, msg],
        });
        res.status(201).json({ message: msg, order: updated });
      } catch (error) {
        handleRouteError(res, error, 'Failed to send order message');
      }
    }
  );

  // R3: Rating after order + auto-flagging buyers below 3 stars
  app.post(
    '/api/orders/:id/rate',
    requireAuth,
    requireRole('farmer'),
    async (req: AuthedRequest, res) => {
      try {
        const parsed = rateOrderSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid rating input', details: parsed.error.flatten() });
          return;
        }
        const user = req.authUser!;
        const order = await store.repo.getTradeRequestById(String(req.params.id));
        if (!order) {
          res.status(404).json({ error: 'Order not found.' });
          return;
        }
        const farmerIdInOrder = order.senderRole === 'farmer' ? order.senderId : order.receiverId;
        if (farmerIdInOrder !== user.id) {
          res.status(403).json({ error: 'Forbidden: only the farmer on this order can rate the buyer.' });
          return;
        }
        if (order.status !== 'Delivered' && order.status !== 'Paid') {
          res.status(400).json({ error: 'Orders can only be rated after delivery or payment.' });
          return;
        }

        const buyerId = order.senderRole === 'buyer' ? order.senderId : order.receiverId;
        const buyerUser = await store.repo.getUserById(buyerId);
        if (!buyerUser) {
          res.status(404).json({ error: 'Buyer account not found.' });
          return;
        }

        const rating = {
          stars: parsed.data.stars,
          comment: parsed.data.comment || '',
          ratedByUserId: user.id,
          ratedAt: new Date().toISOString(),
        };

        const prevCount = buyerUser.ratingCount || 0;
        const prevAvg = buyerUser.ratingAvg || 0;
        const newCount = prevCount + 1;
        const newAvg = +((prevAvg * prevCount + parsed.data.stars) / newCount).toFixed(2);
        const flaggedLowRating = newAvg < 3.0;

        const [updatedOrder, updatedBuyer] = await Promise.all([
          store.repo.updateTradeRequest(order.id, { rating }),
          store.repo.updateUser(buyerUser.id, {
            ratingCount: newCount,
            ratingAvg: newAvg,
            flaggedLowRating,
          }),
        ]);

        await store.repo.addAuditLog({
          userId: user.id,
          actorName: user.fullName,
          actorRole: user.role,
          action: `Rated buyer ${buyerUser.fullName} ${parsed.data.stars}★ on order ${order.id} (Avg: ${newAvg}★${
            flaggedLowRating ? ' — AUTO-FLAGGED < 3★' : ''
          })`,
          method: 'POST',
          path: req.path,
          statusCode: 200,
        });

        res.json({
          order: updatedOrder,
          buyer: sanitizeUser(updatedBuyer || buyerUser),
        });
      } catch (error) {
        handleRouteError(res, error, 'Failed to submit order rating');
      }
    }
  );

  // R3: Buyer Phone OTP & GSTIN / Trade Licence Verification
  app.post(
    '/api/buyers/verify/send-otp',
    requireAuth,
    requireRole('buyer'),
    authAndBurstLimiter,
    async (req: AuthedRequest, res) => {
      try {
        const allowSandboxOtp = process.env.ALLOW_SANDBOX_OTP === 'true';
        if (!allowSandboxOtp) {
          res.status(503).json({
            error: 'Sandbox OTP is disabled. Use real Firebase Phone Auth SMS OTP verification.',
            code: 'USE_FIREBASE_PHONE_AUTH',
          });
          return;
        }
        const parsed = sendOtpSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid phone number.' });
          return;
        }
        const user = req.authUser!;
        const otp = String(Math.floor(100000 + Math.random() * 900000));
        await store.repo.updateUser(user.id, {
          pendingOtp: otp,
          otpExpiresAt: Date.now() + 10 * 60 * 1000,
          phone: parsed.data.phone,
        });

        await store.repo.addAuditLog({
          userId: user.id,
          actorName: user.fullName,
          actorRole: user.role,
          action: `Requested sandbox OTP verification for phone ${parsed.data.phone}`,
          method: 'POST',
          path: '/api/buyers/verify/send-otp',
          statusCode: 200,
        });

        res.json({
          ok: true,
          sandboxOtp: otp,
          message: 'Sandbox OTP generated for verification.',
        });
      } catch (error) {
        handleRouteError(res, error, 'Failed to send verification OTP');
      }
    }
  );

  app.post(
    '/api/buyers/verify/confirm',
    requireAuth,
    requireRole('buyer'),
    authAndBurstLimiter,
    async (req: AuthedRequest, res) => {
      try {
        const parsed = verifyBuyerSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid verification details', details: parsed.error.flatten() });
          return;
        }
        const user = req.authUser!;
        let verifiedPhone = user.phone;
        let emailVerified = Boolean(user.verification?.emailVerified);
        let verificationMethod: 'email-password' | 'firebase-sms-otp' | 'sandbox-otp' =
          'sandbox-otp';
        let auditSubject = verifiedPhone;

        let newPasswordHash: string | undefined;

        if (parsed.data.email || parsed.data.password) {
          if (!parsed.data.email || !parsed.data.password) {
            res.status(400).json({
              error: 'Both email address and password are required for buyer verification.',
            });
            return;
          }
          if (parsed.data.email.trim().toLowerCase() !== user.email.trim().toLowerCase()) {
            res.status(400).json({
              error: 'Entered email does not match your registered buyer account email.',
            });
            return;
          }
          if (user.passwordHash === 'firebase-oauth') {
            // Authenticated via Google Sign-In with no local password yet: save this hashed password for future logins too
            newPasswordHash = hashPassword(parsed.data.password);
          } else if (!verifyPassword(parsed.data.password, user.passwordHash)) {
            res.status(401).json({
              error: 'Incorrect account password. Please check your password and try again.',
            });
            return;
          }
          emailVerified = true;
          verificationMethod = 'email-password';
          auditSubject = user.email;
        } else if (parsed.data.firebasePhoneIdToken) {
          const decodedPhone = await verifyFirebaseBearerToken(parsed.data.firebasePhoneIdToken);
          if (!decodedPhone || !decodedPhone.phone_number) {
            res.status(401).json({
              error: 'Phone OTP token is invalid or expired. Please verify your phone number again.',
            });
            return;
          }
          if (parsed.data.phone) {
            const reqDigits = parsed.data.phone.replace(/\D/g, '').slice(-10);
            const tokenDigits = decodedPhone.phone_number.replace(/\D/g, '').slice(-10);
            if (reqDigits && tokenDigits && reqDigits !== tokenDigits) {
              res.status(400).json({
                error: 'Verified OTP phone number does not match the entered phone number.',
              });
              return;
            }
          }
          verifiedPhone = decodedPhone.phone_number;
          verificationMethod = 'firebase-sms-otp';
          auditSubject = verifiedPhone;
        } else {
          const allowSandboxOtp = process.env.ALLOW_SANDBOX_OTP === 'true';
          if (!allowSandboxOtp) {
            res.status(400).json({
              error: 'Please enter your registered email address and password to complete verification.',
            });
            return;
          }
          if (!parsed.data.otp) {
            res.status(400).json({ error: '6-digit OTP is required.' });
            return;
          }
          if (!user.pendingOtp || !user.otpExpiresAt || Date.now() > user.otpExpiresAt) {
            res.status(400).json({ error: 'OTP not requested or expired. Please request a new OTP.' });
            return;
          }
          if (user.pendingOtp !== parsed.data.otp) {
            res.status(400).json({ error: 'Incorrect OTP code.' });
            return;
          }
        }

        // Government Licence Document Reading & Verification
        let verifiedDocType: string | undefined;
        let verifiedAuthority: string | undefined;
        let verifiedDocLicenceNumber: string | undefined;
        let docVerificationMeta:
          | {
              documentType: string;
              issuingAuthority: string;
              licenceNumber: string;
              reason: string;
            }
          | undefined;

        const hasUploadedDoc = Boolean(
          parsed.data.tradeLicenceBase64 && parsed.data.tradeLicenceMimeType
        );
        const allowSandboxBypass =
          verificationMethod === 'sandbox-otp' && process.env.ALLOW_SANDBOX_OTP === 'true';

        if (!hasUploadedDoc && !allowSandboxBypass) {
          res.status(400).json({
            code: 'INVALID_LICENCE',
            error:
              'Invalid licence: Please upload your actual government trade licence, GST certificate, or APMC mandi licence (PDF, JPG, PNG, or WEBP).',
          });
          return;
        }

        if (hasUploadedDoc) {
          const mimeType = parsed.data.tradeLicenceMimeType as AllowedLicenceMimeType;
          if (!ALLOWED_LICENCE_MIME_TYPES.includes(mimeType)) {
            res.status(400).json({
              code: 'INVALID_LICENCE',
              error: 'Invalid licence: Only PDF, JPG, PNG, and WEBP documents are supported.',
            });
            return;
          }

          const docResult = await verifyGovernmentLicenceDocument({
            fileName: parsed.data.tradeLicenceFileName,
            mimeType,
            base64Data: parsed.data.tradeLicenceBase64!,
            enteredGstin: parsed.data.gstin,
            buyerName: user.fullName,
          });

          if (!docResult.accepted) {
            await store.repo.addAuditLog({
              userId: user.id,
              actorName: user.fullName,
              actorRole: user.role,
              action: `Rejected buyer licence upload (${parsed.data.tradeLicenceFileName} · detected: ${docResult.documentType})`,
              method: 'POST',
              path: '/api/buyers/verify/confirm',
              statusCode: 400,
            });
            res.status(400).json({
              code: 'INVALID_LICENCE',
              error: docResult.reason,
              documentVerification: {
                documentType: docResult.documentType,
                issuingAuthority: docResult.issuingAuthority,
                licenceNumber: docResult.licenceNumber,
                reason: docResult.reason,
              },
            });
            return;
          }

          verifiedDocType = docResult.documentType;
          verifiedAuthority = docResult.issuingAuthority || undefined;
          verifiedDocLicenceNumber = docResult.licenceNumber || undefined;
          docVerificationMeta = {
            documentType: docResult.documentType,
            issuingAuthority: docResult.issuingAuthority,
            licenceNumber: docResult.licenceNumber,
            reason: docResult.reason,
          };
        }

        const updatedUser = await store.repo.updateUser(user.id, {
          phone: verifiedPhone,
          ...(newPasswordHash ? { passwordHash: newPasswordHash } : {}),
          pendingOtp: undefined,
          otpExpiresAt: undefined,
          verification: {
            phoneVerified: true,
            emailVerified,
            verifiedMethod: verificationMethod,
            gstin: parsed.data.gstin,
            tradeLicenceFileName: parsed.data.tradeLicenceFileName,
            tradeLicenceVerified: true,
            documentType: verifiedDocType,
            issuingAuthority: verifiedAuthority,
            documentLicenceNumber: verifiedDocLicenceNumber,
            verifiedAt: new Date().toISOString(),
            adminStatus: 'pending',
          },
        });

        await store.repo.addAuditLog({
          userId: user.id,
          actorName: user.fullName,
          actorRole: user.role,
          action: `Completed buyer verification (${verificationMethod} ${auditSubject} + GSTIN ${parsed.data.gstin} + ${verifiedDocType || 'Trade Licence'} ${parsed.data.tradeLicenceFileName})`,
          method: 'POST',
          path: '/api/buyers/verify/confirm',
          statusCode: 200,
        });

        res.json({
          user: sanitizeUser(updatedUser || user),
          ...(docVerificationMeta ? { documentVerification: docVerificationMeta } : {}),
        });
      } catch (error) {
        handleRouteError(res, error, 'Buyer verification failed');
      }
    }
  );

  // R3: Disputes within 48 hours of delivery
  app.post(
    '/api/disputes',
    requireAuth,
    requireRole('farmer', 'buyer'),
    async (req: AuthedRequest, res) => {
      try {
        const parsed = createDisputeSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid dispute payload', details: parsed.error.flatten() });
          return;
        }
        const user = req.authUser!;
        const order = await store.repo.getTradeRequestById(parsed.data.orderId);
        if (!order) {
          res.status(404).json({ error: 'Order not found.' });
          return;
        }
        if (order.senderId !== user.id && order.receiverId !== user.id) {
          res.status(403).json({ error: 'Forbidden: you are not a party to this order.' });
          return;
        }
        if (order.status !== 'Delivered' && order.status !== 'Paid') {
          res.status(400).json({ error: 'Disputes can only be raised on delivered or paid orders.' });
          return;
        }

        const deliveredMs = order.deliveredAt ? Date.parse(order.deliveredAt) : Date.now();
        const hoursElapsed = (Date.now() - deliveredMs) / (1000 * 60 * 60);
        if (hoursElapsed > 48) {
          res.status(400).json({
            error: 'The 48-hour dispute window after delivery has elapsed for this order.',
          });
          return;
        }

        const nowIso = new Date().toISOString();
        const dispute: DisputeRecord = {
          id: `DSP-${Date.now().toString().slice(-6)}`,
          orderId: order.id,
          raisedByUserId: user.id,
          raisedByName: user.fullName,
          raisedByRole: user.role as 'farmer' | 'buyer',
          reason: parsed.data.reason,
          description: parsed.data.description,
          evidenceUrl: parsed.data.evidenceUrl || undefined,
          adminContactLog: [],
          status: 'Open',
          createdAt: nowIso,
          updatedAt: nowIso,
        };

        const [createdDispute, updatedOrder] = await Promise.all([
          store.repo.createDispute(dispute),
          store.repo.updateTradeRequest(order.id, { disputeId: dispute.id }),
        ]);

        await store.repo.addAuditLog({
          userId: user.id,
          actorName: user.fullName,
          actorRole: user.role,
          action: `Raised dispute ${createdDispute.id} on order ${order.id} (${createdDispute.reason})`,
          method: 'POST',
          path: '/api/disputes',
          statusCode: 201,
        });

        res.status(201).json({ dispute: createdDispute, order: updatedOrder });
      } catch (error) {
        handleRouteError(res, error, 'Failed to submit dispute');
      }
    }
  );

  app.get('/api/disputes', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const user = req.authUser!;
      const [allDisputes, allOrders] = await Promise.all([
        store.repo.listDisputes(),
        isAdminRole(user.role) ? Promise.resolve([]) : store.repo.listTradeRequests(),
      ]);
      const disputes = isAdminRole(user.role)
        ? allDisputes
        : allDisputes.filter((d) => {
            const ord = allOrders.find((o) => o.id === d.orderId);
            return ord && (ord.senderId === user.id || ord.receiverId === user.id);
          });
      res.json({ disputes });
    } catch (error) {
      handleRouteError(res, error, 'Failed to load disputes');
    }
  });

  app.patch(
    '/api/disputes/:id',
    requireAuth,
    requireRole('market_admin'),
    async (req: AuthedRequest, res) => {
      try {
        const parsed = updateDisputeSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid dispute update', details: parsed.error.flatten() });
          return;
        }
        const user = req.authUser!;
        const dispute = await store.repo.getDisputeById(String(req.params.id));
        if (!dispute) {
          res.status(404).json({ error: 'Dispute not found.' });
          return;
        }
        const updatedAt = new Date().toISOString();
        const closedAt =
          parsed.data.status === 'Closed' || parsed.data.status === 'Resolved'
            ? updatedAt
            : dispute.closedAt;

        const updated = await store.repo.updateDispute(dispute.id, {
          status: parsed.data.status as DisputeStatus,
          resolutionNote: parsed.data.resolutionNote,
          updatedAt,
          closedAt,
        });

        await store.repo.addAuditLog({
          userId: user.id,
          actorName: user.fullName,
          actorRole: user.role,
          action: `Updated dispute ${dispute.id} to ${parsed.data.status}`,
          method: 'PATCH',
          path: req.path,
          statusCode: 200,
        });

        res.json({ dispute: updated });
      } catch (error) {
        handleRouteError(res, error, 'Failed to update dispute');
      }
    }
  );

  // Admin: contact parties involved in a dispute (logged in dispute + order chat)
  app.post(
    '/api/disputes/:id/contact',
    requireAuth,
    requireRole('market_admin'),
    async (req: AuthedRequest, res) => {
      try {
        const parsed = disputeContactSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid contact message', details: parsed.error.flatten() });
          return;
        }
        const user = req.authUser!;
        const dispute = await store.repo.getDisputeById(String(req.params.id));
        if (!dispute) {
          res.status(404).json({ error: 'Dispute not found.' });
          return;
        }
        const nowIso = new Date().toISOString();
        const entry: DisputeContactEntry = {
          id: `cnt-${Date.now()}`,
          senderName: user.fullName,
          targetParty: parsed.data.targetParty,
          message: parsed.data.message,
          timestamp: nowIso,
        };
        const updatedDispute = await store.repo.updateDispute(dispute.id, {
          adminContactLog: [...(dispute.adminContactLog || []), entry],
          updatedAt: nowIso,
        });

        const order = await store.repo.getTradeRequestById(dispute.orderId);
        if (order) {
          await store.repo.updateTradeRequest(order.id, {
            messages: [
              ...order.messages,
              {
                id: `msg-${Date.now()}`,
                senderId: user.id,
                senderName: `${user.fullName} (Admin → ${parsed.data.targetParty})`,
                text: `[Dispute ${dispute.id}] ${parsed.data.message}`,
                timestamp: new Date().toLocaleTimeString('en-IN', {
                  hour: '2-digit',
                  minute: '2-digit',
                }),
              },
            ],
          });
        }

        await store.repo.addAuditLog({
          userId: user.id,
          actorName: user.fullName,
          actorRole: user.role,
          action: `Contacted ${parsed.data.targetParty} on dispute ${dispute.id}`,
          method: 'POST',
          path: req.path,
          statusCode: 200,
        });

        res.json({ dispute: updatedDispute, entry });
      } catch (error) {
        handleRouteError(res, error, 'Failed to send dispute outreach message');
      }
    }
  );

  // Market Admin & Main Admin routes
  app.post(
    '/api/markets/:id/prices',
    requireAuth,
    requireRole('market_admin'),
    async (req: AuthedRequest, res) => {
      try {
        const user = req.authUser!;
        if (user.role === 'market_admin' && !user.approved) {
          res.status(403).json({ error: 'Market Administrator account is pending approval.' });
          return;
        }
        const parsed = updatePriceSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid price payload', details: parsed.error.flatten() });
          return;
        }
        const market = await store.repo.getMarketById(String(req.params.id));
        if (!market) {
          res.status(404).json({ error: 'Market not found.' });
          return;
        }
        const { cropName, pricePerKg, unit, marketFeePercent } = parsed.data;
        const nowStr = new Date().toLocaleString('en-IN');
        const pricePerQuintal = Math.round(pricePerKg * 100);
        const updatedCrops = [...market.crops];
        const existingIdx = updatedCrops.findIndex(
          (c) => c.cropName.toLowerCase() === cropName.toLowerCase()
        );
        if (existingIdx !== -1) {
          const existing = updatedCrops[existingIdx];
          updatedCrops[existingIdx] = {
            ...existing,
            history: [
              ...existing.history,
              {
                pricePerKg: existing.pricePerKg,
                pricePerQuintal: existing.pricePerQuintal,
                updatedAt: existing.lastUpdated,
                updatedBy: user.fullName,
              },
            ],
            pricePerKg,
            pricePerQuintal,
            unit,
            marketFeePercent,
            lastUpdated: nowStr,
            updatedByAdminId: user.id,
          };
        } else {
          updatedCrops.push({
            id: `mc-${Date.now()}`,
            cropName,
            pricePerKg,
            pricePerQuintal,
            unit,
            qualityAccepted: ['Grade A', 'Grade B'],
            maxCapacityKg: 25000,
            marketFeePercent,
            lastUpdated: nowStr,
            updatedByAdminId: user.id,
            history: [],
          });
        }

        const updatedMarket = await store.repo.updateMarketCrops(market.id, updatedCrops);

        await store.repo.addAuditLog({
          userId: user.id,
          actorName: user.fullName,
          actorRole: user.role,
          action: `Updated ${cropName} official price at ${market.marketName} to ₹${pricePerKg}/kg`,
          method: 'POST',
          path: req.path,
          statusCode: 200,
        });

        res.json({ market: updatedMarket });
      } catch (error) {
        handleRouteError(res, error, 'Failed to update market price');
      }
    }
  );

  app.post(
    '/api/markets',
    requireAuth,
    requireRole('market_admin'),
    async (req: AuthedRequest, res) => {
      try {
        const user = req.authUser!;
        if (user.role === 'market_admin' && !user.approved) {
          res.status(403).json({ error: 'Market Administrator account is pending approval.' });
          return;
        }
        const schema = z.object({
          marketName: z.string().trim().min(3).max(150),
          marketLocation: z.string().trim().min(2).max(150),
          city: z.string().trim().min(2).max(80),
          district: z.string().trim().min(2).max(80),
          state: z.string().trim().min(2).max(80).default('Andhra Pradesh'),
          pinCode: z.string().trim().regex(/^[0-9]{6}$/),
        });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid market fields', details: parsed.error.flatten() });
          return;
        }
        const market: MarketRecord = {
          id: `mkt-${Date.now()}`,
          ...parsed.data,
          adminId: user.id,
          crops: [
            {
              id: `mc-${Date.now()}`,
              cropName: 'Tomatoes',
              pricePerKg: 24,
              pricePerQuintal: 2400,
              unit: 'per kg',
              qualityAccepted: ['Grade A', 'Grade B'],
              maxCapacityKg: 20000,
              marketFeePercent: 1.0,
              lastUpdated: new Date().toLocaleString('en-IN'),
              updatedByAdminId: user.id,
              history: [],
            },
          ],
        };
        const created = await store.repo.createMarket(market);
        await store.repo.addAuditLog({
          userId: user.id,
          actorName: user.fullName,
          actorRole: user.role,
          action: `Created new market yard ${created.marketName} (${created.city})`,
          method: 'POST',
          path: '/api/markets',
          statusCode: 201,
        });
        res.status(201).json({ market: created });
      } catch (error) {
        handleRouteError(res, error, 'Failed to create market yard');
      }
    }
  );

  app.patch(
    '/api/admin/market-admins/:id/approval',
    requireAuth,
    requireRole('market_admin'),
    async (req: AuthedRequest, res) => {
      try {
        const schema = z.object({ approved: z.boolean() });
        const parsed = schema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'approved boolean is required.' });
          return;
        }
        const target = await store.repo.getUserById(String(req.params.id));
        if (!target || target.role !== 'market_admin') {
          res.status(404).json({ error: 'Market administrator not found.' });
          return;
        }
        const updated = await store.repo.updateUser(target.id, { approved: parsed.data.approved });
        await store.repo.addAuditLog({
          userId: req.authUser!.id,
          actorName: req.authUser!.fullName,
          actorRole: req.authUser!.role,
          action: `${parsed.data.approved ? 'Approved' : 'Revoked'} market admin ${target.fullName}`,
          method: 'PATCH',
          path: req.path,
          statusCode: 200,
        });
        res.json({ user: sanitizeUser(updated || target) });
      } catch (error) {
        handleRouteError(res, error, 'Failed to update market admin approval');
      }
    }
  );

  // Admin: User Management (Activate / Deactivate / Block)
  app.patch(
    '/api/admin/users/:id/status',
    requireAuth,
    requireRole('market_admin'),
    async (req: AuthedRequest, res) => {
      try {
        const parsed = userStatusSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid status payload', details: parsed.error.flatten() });
          return;
        }
        const actor = req.authUser!;
        const target = await store.repo.getUserById(String(req.params.id));
        if (!target) {
          res.status(404).json({ error: 'User not found.' });
          return;
        }
        if (target.id === actor.id && parsed.data.accountStatus !== 'active') {
          res.status(400).json({ error: 'You cannot deactivate or block your own admin account.' });
          return;
        }
        const nextStatus: AccountStatus = parsed.data.accountStatus;
        const updated = await store.repo.updateUser(target.id, {
          accountStatus: nextStatus,
          blockReason:
            nextStatus === 'active'
              ? undefined
              : parsed.data.reason || `Account marked ${nextStatus} by administrator`,
        });

        await store.repo.addAuditLog({
          userId: actor.id,
          actorName: actor.fullName,
          actorRole: actor.role,
          action: `Set account status of ${target.fullName} (${target.role}) to ${nextStatus.toUpperCase()}${
            parsed.data.reason ? ` — ${parsed.data.reason}` : ''
          }`,
          method: 'PATCH',
          path: req.path,
          statusCode: 200,
        });

        res.json({ user: sanitizeUser(updated || target) });
      } catch (error) {
        handleRouteError(res, error, 'Failed to update user account status');
      }
    }
  );

  // Admin: Buyer Verification Approve / Reject
  app.patch(
    '/api/admin/buyers/:id/verification',
    requireAuth,
    requireRole('market_admin'),
    async (req: AuthedRequest, res) => {
      try {
        const parsed = buyerVerificationDecisionSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid verification decision', details: parsed.error.flatten() });
          return;
        }
        const actor = req.authUser!;
        const target = await store.repo.getUserById(String(req.params.id));
        if (!target || target.role !== 'buyer') {
          res.status(404).json({ error: 'Buyer account not found.' });
          return;
        }
        const approved = parsed.data.decision === 'approved';
        const nextVerification = {
          ...(target.verification || { phoneVerified: false, tradeLicenceVerified: false }),
          tradeLicenceVerified: approved,
          adminStatus: parsed.data.decision,
          adminNote: parsed.data.note || (approved ? 'Verified by administrator' : 'Verification rejected'),
          reviewedAt: new Date().toISOString(),
          reviewedBy: actor.fullName,
        };
        const updated = await store.repo.updateUser(target.id, { verification: nextVerification });

        await store.repo.addAuditLog({
          userId: actor.id,
          actorName: actor.fullName,
          actorRole: actor.role,
          action: `${approved ? 'Approved' : 'Rejected'} buyer KYC verification for ${target.fullName}${
            parsed.data.note ? ` (${parsed.data.note})` : ''
          }`,
          method: 'PATCH',
          path: req.path,
          statusCode: 200,
        });

        res.json({ user: sanitizeUser(updated || target) });
      } catch (error) {
        handleRouteError(res, error, 'Failed to update buyer verification status');
      }
    }
  );

  // Admin: Manual Buyer Rating Flag / Unflag
  app.patch(
    '/api/admin/buyers/:id/flag',
    requireAuth,
    requireRole('market_admin'),
    async (req: AuthedRequest, res) => {
      try {
        const parsed = buyerFlagSchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Invalid flag payload', details: parsed.error.flatten() });
          return;
        }
        const actor = req.authUser!;
        const target = await store.repo.getUserById(String(req.params.id));
        if (!target || target.role !== 'buyer') {
          res.status(404).json({ error: 'Buyer account not found.' });
          return;
        }
        const updated = await store.repo.updateUser(target.id, {
          flaggedLowRating: parsed.data.flaggedLowRating,
        });

        await store.repo.addAuditLog({
          userId: actor.id,
          actorName: actor.fullName,
          actorRole: actor.role,
          action: `${parsed.data.flaggedLowRating ? 'Flagged' : 'Unflagged'} buyer ${target.fullName} for rating/review${
            parsed.data.note ? ` (${parsed.data.note})` : ''
          }`,
          method: 'PATCH',
          path: req.path,
          statusCode: 200,
        });

        res.json({ user: sanitizeUser(updated || target) });
      } catch (error) {
        handleRouteError(res, error, 'Failed to update buyer flag');
      }
    }
  );

  // Admin: Mandi Price Health & Fetch Error Monitor
  app.get(
    '/api/admin/mandi-health',
    requireAuth,
    requireRole('market_admin'),
    async (_req: AuthedRequest, res) => {
      try {
        const allMarkets = await store.repo.listMarkets();
        const commoditySet = new Set<string>();
        let totalCropQuotes = 0;
        const emptyMarkets: Array<{ id: string; marketName: string; district: string }> = [];

        for (const m of allMarkets) {
          if (!m.crops || m.crops.length === 0) {
            emptyMarkets.push({ id: m.id, marketName: m.marketName, district: m.district });
          } else {
            totalCropQuotes += m.crops.length;
            for (const c of m.crops) {
              commoditySet.add(c.cropName);
            }
          }
        }

        const report: MandiHealthReport = {
          checkedAt: new Date().toISOString(),
          totalMarkets: allMarkets.length,
          totalCropQuotes,
          marketsWithPrices: allMarkets.length - emptyMarkets.length,
          emptyMarkets,
          uniqueCommodities: Array.from(commoditySet).sort(),
          dataGovKeyConfigured: Boolean(process.env.DATA_GOV_API_KEY?.trim()),
          liveApiStatus: process.env.DATA_GOV_API_KEY?.trim() ? lastMandiLiveStatus : 'unconfigured',
          lastLiveFetchAt: lastMandiLiveFetchAt,
          recentFetchErrors: mandiFetchErrors,
          csvFallbackAvailable: totalCropQuotes > 0,
        };
        res.json(report);
      } catch (error) {
        handleRouteError(res, error, 'Failed to inspect mandi price health');
      }
    }
  );

  // R4: Admin-only Audit Log
  app.get(
    '/api/audit-logs',
    requireAuth,
    requireRole('market_admin'),
    async (_req: AuthedRequest, res) => {
      try {
        const auditLogs = await store.repo.listAuditLogs();
        res.json({ auditLogs });
      } catch (error) {
        handleRouteError(res, error, 'Failed to load audit logs');
      }
    }
  );

  // Update own profile
  app.put('/api/users/me', requireAuth, async (req: AuthedRequest, res) => {
    try {
      const schema = z.object({
        fullName: z.string().trim().min(2).max(120),
        email: z.string().trim().email(),
        phone: z.string().trim().min(8).max(20),
        address: addressSchema,
      });
      const parsed = schema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Invalid profile update', details: parsed.error.flatten() });
        return;
      }
      const user = req.authUser!;
      const updated = await store.repo.updateUser(user.id, {
        fullName: parsed.data.fullName,
        email: parsed.data.email,
        phone: parsed.data.phone,
        address: parsed.data.address,
      });
      await store.repo.addAuditLog({
        userId: user.id,
        actorName: parsed.data.fullName,
        actorRole: user.role,
        action: `Updated profile and registered address (${parsed.data.address.city})`,
        method: 'PUT',
        path: '/api/users/me',
        statusCode: 200,
      });
      res.json({ user: sanitizeUser(updated || user) });
    } catch (error) {
      handleRouteError(res, error, 'Failed to update user profile');
    }
  });

  // Multilingual AI Voice (English / Telugu / Hindi) via Gemini TTS
  app.post('/api/tts', authAndBurstLimiter, requireAuth, async (req: AuthedRequest, res) => {
    const parsed = ttsSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: 'Invalid text-to-speech request.',
        details: parsed.error.flatten(),
      });
      return;
    }

    try {
      const result = await synthesizeSpeech(parsed.data.text, parsed.data.lang);
      res.json(result);
    } catch (error: unknown) {
      const typed = error as { statusCode?: number; status?: number; code?: string; message?: string };
      const status =
        typeof typed?.statusCode === 'number'
          ? typed.statusCode
          : typeof typed?.status === 'number' && typed.status >= 400 && typed.status < 600
          ? typed.status
          : 502;
      console.error('TTS synthesis error', error);
      res.status(status).json({
        error: typed?.message || 'AI voice synthesis failed.',
        code: typed?.code || 'TTS_ERROR',
      });
    }
  });

  // Unhandled Error Safety Net
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    res.status(400).json({
      error: err?.message || 'Bad request or unexpected server error.',
    });
  });

  return { app, store };
}
