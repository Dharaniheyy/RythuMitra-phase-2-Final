import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Activity,
  AlertTriangle,
  BadgeCheck,
  Ban,
  Check,
  CheckCircle2,
  Eye,
  Flag,
  LineChart,
  Lock,
  Mail,
  MessageSquare,
  Package,
  Phone,
  RefreshCw,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  Star,
  Trash2,
  TrendingUp,
  UserCheck,
  UserX,
  Users,
  X,
} from 'lucide-react';
import {
  AccountStatus,
  ActivityLogItem,
  AuditLogEntry,
  BuyerRequirement,
  DisputeRecord,
  DisputeStatus,
  FarmerCropListing,
  Language,
  MandiHealthReport,
  MarketRecord,
  RequestStatus,
  TradeRequest,
  UserAccount,
} from '../types';
import {
  formatFullAddress,
  translateCrop,
  translateGrade,
  translateLocation,
  translateMarketName,
  translateRole,
} from '../i18n';
import { api } from '../api/client';
import { buildPriceGuidance } from '../logic/fairPrice';
import { getSafeExternalUrl } from '../lib/safeUrl';

export type AdminModuleTab =
  | 'users'
  | 'verification'
  | 'listings'
  | 'orders'
  | 'disputes'
  | 'ratings'
  | 'mandi'
  | 'audit';

interface MainAdminViewProps {
  lang: Language;
  currentUser: UserAccount;
  users: UserAccount[];
  farmerCrops: FarmerCropListing[];
  buyerRequirements: BuyerRequirement[];
  tradeRequests: TradeRequest[];
  disputes: DisputeRecord[];
  markets: MarketRecord[];
  activityLogs: ActivityLogItem[];
  availableCrops: string[];
  initialTab?: AdminModuleTab;
  onUserUpdated: (updated: UserAccount) => void;
  onCropUpdated: (updated: FarmerCropListing) => void;
  onDisputeUpdated: (updated: DisputeRecord) => void;
  onToggleApproveMarketAdmin: (userId: string, approved: boolean) => void;
  onRemoveFarmerCrop: (cropId: string) => void;
  onRemoveBuyerRequirement: (reqId: string) => void;
  onNotify: (msg: string) => void;
}

const GSTIN_PATTERN = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;

function isValidGstinClient(gstin?: string): boolean {
  if (!gstin) return false;
  const g = gstin.trim().toUpperCase();
  if (!GSTIN_PATTERN.test(g)) return false;
  const charset = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let sum = 0;
  for (let i = 0; i < 14; i++) {
    const val = charset.indexOf(g[i]);
    if (val < 0) return false;
    const prod = val * (i % 2 === 0 ? 1 : 2);
    sum += Math.floor(prod / 36) + (prod % 36);
  }
  return g[14] === charset[(36 - (sum % 36)) % 36];
}

export const MainAdminView: React.FC<MainAdminViewProps> = ({
  lang,
  currentUser,
  users,
  farmerCrops,
  buyerRequirements,
  tradeRequests,
  disputes,
  markets,
  availableCrops,
  initialTab = 'users',
  onUserUpdated,
  onCropUpdated,
  onDisputeUpdated,
  onToggleApproveMarketAdmin,
  onRemoveFarmerCrop,
  onRemoveBuyerRequirement,
  onNotify,
}) => {
  const tr = (en: string, te: string, hi: string) =>
    lang === 'en' ? en : lang === 'te' ? te : hi;

  const [activeTab, setActiveTab] = useState<AdminModuleTab>(initialTab);

  // Module 1: Users
  const [userRoleFilter, setUserRoleFilter] = useState<'all' | 'farmer' | 'buyer' | 'market_admin' | 'restricted'>('all');
  const [userSearch, setUserSearch] = useState('');
  const [expandedUserId, setExpandedUserId] = useState<string | null>(null);
  const [blockReasonDraft, setBlockReasonDraft] = useState<Record<string, string>>({});

  // Module 2: Buyer Verification
  const [verifyFilter, setVerifyFilter] = useState<'all' | 'pending' | 'approved' | 'rejected' | 'unsubmitted'>('all');
  const [verifyNotes, setVerifyNotes] = useState<Record<string, string>>({});

  // Module 3: Listings
  const [listingFilter, setListingFilter] = useState<'all' | 'suspicious' | 'reported'>('all');
  const [listingSearch, setListingSearch] = useState('');
  const [reportDrafts, setReportDrafts] = useState<Record<string, string>>({});

  // Module 4: Orders
  const [orderFilter, setOrderFilter] = useState<'all' | RequestStatus | 'problematic'>('all');
  const [orderSearch, setOrderSearch] = useState('');
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

  // Module 5: Disputes
  const [disputeFilter, setDisputeFilter] = useState<'all' | DisputeStatus>('all');
  const [resolutionNotes, setResolutionNotes] = useState<Record<string, string>>({});
  const [contactTarget, setContactTarget] = useState<Record<string, 'Farmer' | 'Buyer' | 'Both'>>({});
  const [contactMessage, setContactMessage] = useState<Record<string, string>>({});

  // Module 6: Ratings
  const [ratingFilter, setRatingFilter] = useState<'all' | 'low' | 'flagged'>('all');
  const [flagNotes, setFlagNotes] = useState<Record<string, string>>({});

  // Module 7: Mandi Health & Forecast
  const [mandiHealth, setMandiHealth] = useState<MandiHealthReport | null>(null);
  const [loadingHealth, setLoadingHealth] = useState(false);
  const [mandiSearch, setMandiSearch] = useState('');
  const [forecastCrop, setForecastCrop] = useState('Tomatoes');
  const [showAllMandiRows, setShowAllMandiRows] = useState(false);

  // Module 8: Audit Logs & Security
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [loadingAudit, setLoadingAudit] = useState(false);
  const [auditFilter, setAuditFilter] = useState<'all' | 'security' | 'auth' | 'moderation' | 'orders'>('all');
  const [auditSearch, setAuditSearch] = useState('');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  const loadAuditLogs = useCallback(async () => {
    setLoadingAudit(true);
    try {
      const res = await api.getAuditLogs();
      setAuditLogs(res.auditLogs);
    } catch {
      // Keep current list on transient error
    } finally {
      setLoadingAudit(false);
    }
  }, []);

  const loadMandiHealth = useCallback(async () => {
    setLoadingHealth(true);
    try {
      const report = await api.getMandiHealth();
      setMandiHealth(report);
    } catch {
      // Keep previous report on transient error
    } finally {
      setLoadingHealth(false);
    }
  }, []);

  useEffect(() => {
    loadAuditLogs();
    loadMandiHealth();
  }, [loadAuditLogs, loadMandiHealth]);

  const userMap = useMemo(() => new Map(users.map((u) => [u.id, u])), [users]);
  const farmers = useMemo(() => users.filter((u) => u.role === 'farmer'), [users]);
  const buyers = useMemo(() => users.filter((u) => u.role === 'buyer'), [users]);

  // Compute real fair-price benchmarks for listing anomaly checks
  const cropPriceRanges = useMemo(() => {
    const map = new Map<string, { min: number; max: number; median: number }>();
    const uniqueNames = Array.from(new Set(farmerCrops.map((c) => c.cropName)));
    for (const name of uniqueNames) {
      const g = buildPriceGuidance({
        cropName: name,
        quality: 'Grade A',
        originLocationText: currentUser.address.city,
        originPinCode: currentUser.address.pinCode,
        markets,
        buyers: buyerRequirements,
      });
      map.set(name.toLowerCase(), {
        min: g.fairPriceRange.minPerKg,
        max: g.fairPriceRange.maxPerKg,
        median: g.fairPriceRange.medianPerKg,
      });
    }
    return map;
  }, [farmerCrops, markets, buyerRequirements, currentUser.address]);

  const evaluateListingSuspicion = useCallback(
    (crop: FarmerCropListing): { suspicious: boolean; reason?: string; range?: { min: number; max: number } } => {
      const range = cropPriceRanges.get(crop.cropName.toLowerCase());
      if (!range || range.min <= 0 || range.max <= 0) return { suspicious: false };
      if (crop.expectedPricePerKg < range.min * 0.6) {
        return {
          suspicious: true,
          reason: `Unusually low (<60% of ₹${range.min}/kg mandi min)`,
          range,
        };
      }
      if (crop.expectedPricePerKg > range.max * 1.6) {
        return {
          suspicious: true,
          reason: `Unusually high (>160% of ₹${range.max}/kg mandi max)`,
          range,
        };
      }
      return { suspicious: false, range };
    },
    [cropPriceRanges]
  );

  // Derived metrics for badges
  const restrictedUsersCount = users.filter(
    (u) => u.accountStatus === 'blocked' || u.accountStatus === 'deactivated'
  ).length;
  const pendingVerificationsCount = buyers.filter(
    (b) => b.verification?.phoneVerified && b.verification?.adminStatus === 'pending'
  ).length;
  const suspiciousListingsCount = farmerCrops.filter(
    (c) => evaluateListingSuspicion(c).suspicious || c.flagged
  ).length;
  const openDisputesCount = disputes.filter(
    (d) => d.status === 'Open' || d.status === 'Under Review'
  ).length;
  const lowRatedBuyersCount = buyers.filter(
    (b) => (b.ratingCount || 0) > 0 && (b.ratingAvg || 0) < 3
  ).length;
  const securityEventsCount = auditLogs.filter(
    (l) => l.statusCode >= 400 || /blocked|failed|rate limit/i.test(l.action)
  ).length;

  const problematicOrdersCount = tradeRequests.filter(
    (o) =>
      o.lowOfferWarning ||
      Boolean(o.disputeId) ||
      (o.status === 'Cancelled' && Boolean(o.advanceReceipt))
  ).length;

  // Filtered datasets
  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (userRoleFilter === 'restricted') {
        if (u.accountStatus !== 'blocked' && u.accountStatus !== 'deactivated') return false;
      } else if (userRoleFilter !== 'all' && u.role !== userRoleFilter) {
        return false;
      }
      if (!q) return true;
      return (
        u.fullName.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.phone.toLowerCase().includes(q) ||
        u.address.city.toLowerCase().includes(q) ||
        u.address.district.toLowerCase().includes(q)
      );
    });
  }, [users, userRoleFilter, userSearch]);

  const filteredBuyerVerifications = useMemo(() => {
    return buyers.filter((b) => {
      const hasSubmission = Boolean(b.verification?.gstin || b.verification?.tradeLicenceFileName);
      const adminStatus = b.verification?.adminStatus;
      if (verifyFilter === 'all') return true;
      if (verifyFilter === 'unsubmitted') return !hasSubmission;
      if (verifyFilter === 'pending') return hasSubmission && (!adminStatus || adminStatus === 'pending');
      if (verifyFilter === 'approved') return adminStatus === 'approved' || (!adminStatus && b.verification?.tradeLicenceVerified);
      if (verifyFilter === 'rejected') return adminStatus === 'rejected';
      return true;
    });
  }, [buyers, verifyFilter]);

  const filteredListings = useMemo(() => {
    const q = listingSearch.trim().toLowerCase();
    return farmerCrops.filter((c) => {
      const check = evaluateListingSuspicion(c);
      if (listingFilter === 'suspicious' && !check.suspicious) return false;
      if (listingFilter === 'reported' && !c.flagged) return false;
      if (!q) return true;
      return (
        c.cropName.toLowerCase().includes(q) ||
        (c.variety || '').toLowerCase().includes(q) ||
        c.farmerName.toLowerCase().includes(q) ||
        c.district.toLowerCase().includes(q)
      );
    });
  }, [farmerCrops, listingFilter, listingSearch, evaluateListingSuspicion]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return tradeRequests.filter((o) => {
      if (orderFilter === 'problematic') {
        const isProb =
          o.lowOfferWarning ||
          Boolean(o.disputeId) ||
          (o.status === 'Cancelled' && Boolean(o.advanceReceipt));
        if (!isProb) return false;
      } else if (orderFilter !== 'all' && o.status !== orderFilter) {
        return false;
      }
      if (!q) return true;
      return (
        o.id.toLowerCase().includes(q) ||
        o.cropName.toLowerCase().includes(q) ||
        o.senderName.toLowerCase().includes(q) ||
        o.receiverName.toLowerCase().includes(q)
      );
    });
  }, [tradeRequests, orderFilter, orderSearch]);

  const filteredDisputes = useMemo(() => {
    if (disputeFilter === 'all') return disputes;
    return disputes.filter((d) => d.status === disputeFilter);
  }, [disputes, disputeFilter]);

  const ratedOrders = useMemo(
    () => tradeRequests.filter((o) => Boolean(o.rating)),
    [tradeRequests]
  );

  const filteredBuyersForRatings = useMemo(() => {
    return buyers.filter((b) => {
      if (ratingFilter === 'low') return (b.ratingCount || 0) > 0 && (b.ratingAvg || 0) < 3;
      if (ratingFilter === 'flagged') return Boolean(b.flaggedLowRating);
      return true;
    });
  }, [buyers, ratingFilter]);

  const filteredAuditLogs = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    return auditLogs.filter((l) => {
      if (auditFilter === 'security') {
        if (l.statusCode < 400 && !/blocked|failed|rate limit|forbidden/i.test(l.action)) {
          return false;
        }
      } else if (auditFilter === 'auth') {
        if (!l.path.startsWith('/api/auth')) return false;
      } else if (auditFilter === 'moderation') {
        if (!/flag|report|status|kyc|verification|removed|approved|revoked/i.test(l.action)) {
          return false;
        }
      } else if (auditFilter === 'orders') {
        if (!l.path.startsWith('/api/orders') && !l.path.startsWith('/api/offers') && !l.path.startsWith('/api/disputes')) {
          return false;
        }
      }
      if (!q) return true;
      return (
        l.actorName.toLowerCase().includes(q) ||
        l.actorRole.toLowerCase().includes(q) ||
        l.action.toLowerCase().includes(q) ||
        l.path.toLowerCase().includes(q)
      );
    });
  }, [auditLogs, auditFilter, auditSearch]);

  const mandiGuidancePreview = useMemo(
    () =>
      buildPriceGuidance({
        cropName: forecastCrop,
        quality: 'Grade A',
        originLocationText: currentUser.address.city,
        originPinCode: currentUser.address.pinCode,
        markets,
        buyers: buyerRequirements,
      }),
    [forecastCrop, currentUser.address, markets, buyerRequirements]
  );

  const flattenedMandiRows = useMemo(() => {
    const q = mandiSearch.trim().toLowerCase();
    const rows: Array<{ market: MarketRecord; crop: MarketRecord['crops'][number] }> = [];
    for (const m of markets) {
      for (const c of m.crops) {
        if (
          q &&
          !m.marketName.toLowerCase().includes(q) &&
          !m.district.toLowerCase().includes(q) &&
          !c.cropName.toLowerCase().includes(q)
        ) {
          continue;
        }
        rows.push({ market: m, crop: c });
      }
    }
    return rows;
  }, [markets, mandiSearch]);

  // Action handlers
  const handleUpdateUserStatus = async (userId: string, status: AccountStatus) => {
    try {
      const reason = (blockReasonDraft[userId] || '').trim() || undefined;
      const res = await api.updateUserStatus(userId, status, reason);
      onUserUpdated(res.user);
      setBlockReasonDraft((prev) => ({ ...prev, [userId]: '' }));
      onNotify(`${res.user.fullName} account status set to ${status}.`);
      loadAuditLogs();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update account status.');
    }
  };

  const handleReviewBuyer = async (userId: string, decision: 'approved' | 'rejected') => {
    try {
      const note = (verifyNotes[userId] || '').trim() || undefined;
      const res = await api.reviewBuyerVerification(userId, decision, note);
      onUserUpdated(res.user);
      setVerifyNotes((prev) => ({ ...prev, [userId]: '' }));
      onNotify(`Buyer verification ${decision} for ${res.user.fullName}.`);
      loadAuditLogs();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update buyer verification.');
    }
  };

  const handleToggleCropFlag = async (crop: FarmerCropListing, flagged: boolean) => {
    try {
      const reason = (reportDrafts[crop.id] || '').trim() || (flagged ? 'Flagged for suspicious price/details' : undefined);
      const res = await api.flagCropListing(crop.id, flagged, reason);
      onCropUpdated(res.crop);
      setReportDrafts((prev) => ({ ...prev, [crop.id]: '' }));
      onNotify(flagged ? `Listing ${crop.id} flagged for review.` : `Report cleared for listing ${crop.id}.`);
      loadAuditLogs();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update listing flag.');
    }
  };

  const handleDisputeStatus = async (disputeId: string, status: Exclude<DisputeStatus, 'Open'>) => {
    try {
      const note = (resolutionNotes[disputeId] || '').trim() || `Marked ${status} by administrator.`;
      const res = await api.updateDispute(disputeId, status, note);
      onDisputeUpdated(res.dispute);
      onNotify(`Dispute ${disputeId} updated to ${status}.`);
      loadAuditLogs();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Could not update dispute.');
    }
  };

  const handleContactDispute = async (disputeId: string) => {
    const msg = (contactMessage[disputeId] || '').trim();
    if (!msg) return;
    const target = contactTarget[disputeId] || 'Both';
    try {
      const res = await api.contactDisputeParties(disputeId, target, msg);
      onDisputeUpdated(res.dispute);
      setContactMessage((prev) => ({ ...prev, [disputeId]: '' }));
      onNotify(`Message sent to ${target} on dispute ${disputeId}.`);
      loadAuditLogs();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to contact dispute parties.');
    }
  };

  const handleToggleBuyerFlag = async (userId: string, nextFlag: boolean) => {
    try {
      const note = (flagNotes[userId] || '').trim() || undefined;
      const res = await api.flagBuyer(userId, nextFlag, note);
      onUserUpdated(res.user);
      setFlagNotes((prev) => ({ ...prev, [userId]: '' }));
      onNotify(nextFlag ? `${res.user.fullName} flagged for review.` : `Flag removed for ${res.user.fullName}.`);
      loadAuditLogs();
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Failed to update buyer flag.');
    }
  };

  const tabs: Array<{
    id: AdminModuleTab;
    label: string;
    icon: React.ReactNode;
    badge?: number;
    alert?: boolean;
  }> = [
    {
      id: 'users',
      label: tr('1. Users', '1. వినియోగదారులు', '1. उपयोगकर्ता'),
      icon: <Users className="w-4 h-4" aria-hidden="true" />,
      badge: restrictedUsersCount > 0 ? restrictedUsersCount : users.length,
      alert: restrictedUsersCount > 0,
    },
    {
      id: 'verification',
      label: tr('2. Buyer KYC', '2. కొనుగోలుదారు KYC', '2. खरीदार KYC'),
      icon: <UserCheck className="w-4 h-4" aria-hidden="true" />,
      badge: pendingVerificationsCount,
      alert: pendingVerificationsCount > 0,
    },
    {
      id: 'listings',
      label: tr('3. Listings', '3. పంట జాబితాలు', '3. फसल सूचियाँ'),
      icon: <Package className="w-4 h-4" aria-hidden="true" />,
      badge: suspiciousListingsCount,
      alert: suspiciousListingsCount > 0,
    },
    {
      id: 'orders',
      label: tr('4. Orders', '4. ఆర్డర్లు', '4. ऑर्डर'),
      icon: <Activity className="w-4 h-4" aria-hidden="true" />,
      badge: problematicOrdersCount > 0 ? problematicOrdersCount : tradeRequests.length,
      alert: problematicOrdersCount > 0,
    },
    {
      id: 'disputes',
      label: tr('5. Disputes', '5. వివాదాలు', '5. विवाद'),
      icon: <AlertTriangle className="w-4 h-4" aria-hidden="true" />,
      badge: openDisputesCount,
      alert: openDisputesCount > 0,
    },
    {
      id: 'ratings',
      label: tr('6. Ratings', '6. రేటింగ్‌లు', '6. रेटिंग'),
      icon: <Star className="w-4 h-4" aria-hidden="true" />,
      badge: lowRatedBuyersCount,
      alert: lowRatedBuyersCount > 0,
    },
    {
      id: 'mandi',
      label: tr('7. Mandi Prices', '7. మండి ధరలు', '7. मंडी भाव'),
      icon: <TrendingUp className="w-4 h-4" aria-hidden="true" />,
      badge: markets.length,
    },
    {
      id: 'audit',
      label: tr('8. Audit & Security', '8. ఆడిట్ & భద్రత', '8. ऑडिट व सुरक्षा'),
      icon: <ShieldCheck className="w-4 h-4" aria-hidden="true" />,
      badge: securityEventsCount,
      alert: securityEventsCount > 0,
    },
  ];

  const statusBadgeColor = (status?: AccountStatus) => {
    if (status === 'blocked') return 'bg-red-50 text-[#B4342A] border border-red-200';
    if (status === 'deactivated') return 'bg-amber-50 text-[#C86D24] border border-amber-200';
    return 'bg-[#EEF6F1] text-[#0F3D2A] border border-[#C6DFD1]';
  };

  return (
    <div className="space-y-5">
      {/* Header + 4-Tile KPI Overview */}
      <div className="rm-card rounded-2xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold text-[#17231C] font-display flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#0F3D2A] text-amber-300 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" aria-hidden="true" />
              </div>
              <span>
                {tr(
                  'Admin Control Center — All 8 Operations Modules',
                  'అడ్మిన్ కంట్రోల్ సెంటర్ — 8 నిర్వహణ విభాగాలు',
                  'प्रशासन नियंत्रण केंद्र — सभी 8 प्रबंधन मॉड्यूल'
                )}
              </span>
            </h2>
            <p className="text-xs text-[#5A675E] mt-1">
              {tr(
                'Manage users, buyer verification, crop listings, orders, disputes, ratings, mandi data health, and security logs.',
                'వినియోగదారులు, KYC ధృవీకరణ, పంట జాబితాలు, ఆర్డర్లు, వివాదాలు, రేటింగ్‌లు, మండి ధరలు మరియు ఆడిట్ లాగ్స్ నిర్వహణ.',
                'उपयोगकर्ता, खरीदार सत्यापन, फसल सूचियाँ, ऑर्डर, विवाद, रेटिंग, मंडी डेटा और सुरक्षा लॉग प्रबंधित करें।'
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              loadAuditLogs();
              loadMandiHealth();
            }}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 text-xs font-semibold rounded-xl bg-[#F1EDE2] hover:bg-[#E4DEC9] text-[#17231C] cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loadingAudit || loadingHealth ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{tr('Refresh All', 'అన్నీ రిఫ్రెష్ చేయండి', 'सभी रीफ्रेश करें')}</span>
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9]">
            <div className="text-[11px] font-semibold text-[#5A675E]">
              {tr('Farmers / Buyers', 'రైతులు / కొనుగోలుదారులు', 'किसान / खरीदार')}
            </div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#17231C] mt-0.5">
              {farmers.length} / {buyers.length}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9]">
            <div className="text-[11px] font-semibold text-[#5A675E]">
              {tr('Active Orders / Disputes', 'ఆర్డర్లు / వివాదాలు', 'ऑर्डर / विवाद')}
            </div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#0F3D2A] mt-0.5">
              {tradeRequests.length} / {openDisputesCount}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9]">
            <div className="text-[11px] font-semibold text-[#5A675E]">
              {tr('Pending KYC / Low Rated', 'పెండింగ్ KYC / < 3★', 'लंबित KYC / < 3★')}
            </div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#C86D24] mt-0.5">
              {pendingVerificationsCount} / {lowRatedBuyersCount}
            </div>
          </div>
          <div className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9]">
            <div className="text-[11px] font-semibold text-[#5A675E]">
              {tr('APMC Yards / Alerts', 'మండి యార్డులు / హెచ్చరికలు', 'मंडी यार्ड / सुरक्षा अलर्ट')}
            </div>
            <div className="text-xl font-bold font-mono tabular-nums text-[#17231C] mt-0.5">
              {markets.length} / {securityEventsCount}
            </div>
          </div>
        </div>
      </div>

      {/* 8-Module Navigation Strip */}
      <div
        role="tablist"
        aria-label={tr('Admin modules', 'అడ్మిన్ విభాగాలు', 'प्रशासन मॉड्यूल')}
        className="flex flex-wrap gap-2"
      >
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-2 min-h-[42px] px-3.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer border ${
                isActive
                  ? 'bg-[#0F3D2A] text-white border-[#0F3D2A]'
                  : 'bg-white text-[#17231C] border-[#E4DEC9] hover:bg-[#FAF8F3]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {typeof tab.badge === 'number' && (
                <span
                  className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded-md ${
                    isActive
                      ? 'bg-white/20 text-amber-200'
                      : tab.alert
                      ? 'bg-red-100 text-[#B4342A]'
                      : 'bg-[#F1EDE2] text-[#36443B]'
                  }`}
                >
                  {tab.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* ================================================================
          MODULE 1: USER MANAGEMENT
         ================================================================ */}
      {activeTab === 'users' && (
        <motion.div
          key="tab-users"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          <div className="rm-card rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-[#E4DEC9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#17231C] font-display">
                  {tr('1. User Management', '1. వినియోగదారుల నిర్వహణ', '1. उपयोगकर्ता प्रबंधन')}
                </h3>
                <p className="text-xs text-[#5A675E]">
                  {tr(
                    'View farmers & buyers, inspect registration details, activate/deactivate accounts, or block suspicious users.',
                    'రైతులు మరియు కొనుగోలుదారుల వివరాలు చూడండి, ఖాతాలను యాక్టివేట్/డీయాక్టివేట్ లేదా బ్లాక్ చేయండి.',
                    'किसान व खरीदार देखें, पंजीकरण विवरण जाँचें, खाते सक्रिय/निष्क्रिय या ब्लॉक करें।'
                  )}
                </p>
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#738077]" />
                <input
                  type="text"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder={tr('Search name, email, city...', 'పేరు, నగరం వెతకండి...', 'नाम, ईमेल, शहर खोजें...')}
                  className="w-full h-10 pl-8 pr-3 text-xs rm-input rounded-lg"
                />
              </div>
            </div>

            <div className="px-5 py-3 border-b border-[#E4DEC9] bg-[#FAF8F3] flex flex-wrap gap-2">
              {(
                [
                  ['all', tr(`All (${users.length})`, `అన్నీ (${users.length})`, `सभी (${users.length})`)],
                  ['farmer', tr(`Farmers (${farmers.length})`, `రైతులు (${farmers.length})`, `किसान (${farmers.length})`)],
                  ['buyer', tr(`Buyers (${buyers.length})`, `కొనుగోలుదారులు (${buyers.length})`, `खरीदार (${buyers.length})`)],
                  ['market_admin', tr('Market Admins', 'మార్కెట్ అడ్మిన్లు', 'मंडी प्रशासक')],
                  ['restricted', tr(`Blocked / Inactive (${restrictedUsersCount})`, `బ్లాక్/నిష్క్రియ (${restrictedUsersCount})`, `ब्लॉक/निष्क्रिय (${restrictedUsersCount})`)],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setUserRoleFilter(id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    userRoleFilter === id
                      ? 'bg-[#0F3D2A] text-white'
                      : 'bg-white border border-[#E4DEC9] text-[#36443B] hover:bg-[#F1EDE2]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="divide-y divide-[#E4DEC9]">
              {filteredUsers.map((u) => {
                const status: AccountStatus = u.accountStatus || 'active';
                const isExpanded = expandedUserId === u.id;
                const isSelf = u.id === currentUser.id;
                return (
                  <div key={u.id} className="p-4 sm:p-5 text-xs space-y-3 hover:bg-[#FAF8F3]/60">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-bold text-sm text-[#17231C]">
                            {translateLocation(u.fullName, lang)}
                          </span>
                          <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-[#F1EDE2] text-[#0F3D2A]">
                            {translateRole(u.role, lang)}
                          </span>
                          <span
                            className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded ${statusBadgeColor(
                              status
                            )}`}
                          >
                            {status}
                          </span>
                          {u.flaggedLowRating && (
                            <span className="text-[10px] font-bold text-[#B4342A]">
                              · Low Rating Flag
                            </span>
                          )}
                        </div>
                        <div className="text-[#4A584F] font-mono">
                          @{u.username} · {u.email} · {u.phone}
                        </div>
                        <div className="text-[#5A675E]">
                          {tr('Registered', 'నమోదు తేదీ', 'पंजीकृत')}: <span className="font-mono">{u.createdAt}</span> ·{' '}
                          {u.address.city}, {u.address.district}
                        </div>
                        {u.blockReason && status !== 'active' && (
                          <div className="text-[#B4342A] font-medium">
                            {tr('Reason:', 'కారణం:', 'कारण:')} {u.blockReason}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => setExpandedUserId(isExpanded ? null : u.id)}
                          className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-lg border border-[#E4DEC9] bg-white hover:bg-[#F1EDE2] font-semibold text-[#17231C] cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{isExpanded ? tr('Hide', 'దాచు', 'छिपाएँ') : tr('Details', 'వివరాలు', 'विवरण')}</span>
                        </button>

                        {!isSelf && status !== 'active' && (
                          <button
                            type="button"
                            onClick={() => handleUpdateUserStatus(u.id, 'active')}
                            className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-lg bg-[#0F3D2A] hover:bg-[#155239] text-white font-semibold cursor-pointer"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{tr('Activate', 'యాక్టివేట్', 'सक्रिय करें')}</span>
                          </button>
                        )}
                        {!isSelf && status === 'active' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleUpdateUserStatus(u.id, 'deactivated')}
                              className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-[#C86D24] font-semibold cursor-pointer"
                            >
                              <UserX className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{tr('Deactivate', 'డీయాక్టివేట్', 'निष्क्रिय करें')}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateUserStatus(u.id, 'blocked')}
                              className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-[#B4342A] font-semibold cursor-pointer"
                            >
                              <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{tr('Block', 'బ్లాక్', 'ब्लॉक करें')}</span>
                            </button>
                          </>
                        )}
                        {u.role === 'market_admin' && !isSelf && (
                          <button
                            type="button"
                            onClick={() => onToggleApproveMarketAdmin(u.id, !u.approved)}
                            className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-lg bg-[#F1EDE2] hover:bg-[#E4DEC9] text-[#17231C] font-semibold cursor-pointer"
                          >
                            {u.approved ? <X className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
                            <span>{u.approved ? tr('Revoke Price Access', 'ధర అనుమతి రద్దు', 'अनुमति हटाएँ') : tr('Approve Admin', 'ఆమోదించు', 'स्वीकृत करें')}</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {isExpanded && (
                      <div className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9] space-y-2.5">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="font-semibold text-[#5A675E]">User ID: </span>
                            <span className="font-mono text-[#17231C]">{u.id}</span>
                          </div>
                          <div>
                            <span className="font-semibold text-[#5A675E]">Price Publishing Approved: </span>
                            <span className="font-bold text-[#0F3D2A]">{u.approved ? 'Yes' : 'Pending'}</span>
                          </div>
                          <div className="sm:col-span-2">
                            <span className="font-semibold text-[#5A675E]">
                              {tr('Full Registered Address: ', 'పూర్తి చిరునామా: ', 'पूरा पंजीकृत पता: ')}
                            </span>
                            <span className="text-[#17231C]">{formatFullAddress(u.address, lang)}</span>
                          </div>
                        </div>
                        {!isSelf && (
                          <div className="flex flex-col sm:flex-row gap-2 pt-2 border-t border-[#E4DEC9]">
                            <input
                              type="text"
                              value={blockReasonDraft[u.id] || ''}
                              onChange={(e) =>
                                setBlockReasonDraft((prev) => ({ ...prev, [u.id]: e.target.value }))
                              }
                              placeholder={tr('Optional reason for blocking/deactivating...', 'బ్లాక్ కారణం...', 'ब्लॉक करने का कारण...')}
                              className="flex-1 h-9 px-3 text-xs rm-input rounded-lg"
                            />
                            <button
                              type="button"
                              onClick={() => handleUpdateUserStatus(u.id, 'blocked')}
                              className="h-9 px-3 rounded-lg bg-[#B4342A] hover:bg-red-800 text-white font-semibold cursor-pointer"
                            >
                              {tr('Block with Reason', 'కారణంతో బ్లాక్ చేయండి', 'कारण सहित ब्लॉक करें')}
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
              {filteredUsers.length === 0 && (
                <div className="p-6 text-xs text-[#5A675E]">
                  {tr('No users match the selected filter.', 'వినియోగదారులు కనుగొనబడలేదు.', 'कोई उपयोगकर्ता नहीं मिला।')}
                </div>
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* ================================================================
          MODULE 2: BUYER VERIFICATION
         ================================================================ */}
      {activeTab === 'verification' && (
        <motion.div
          key="tab-verification"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rm-card rounded-2xl overflow-hidden"
        >
          <div className="p-5 border-b border-[#E4DEC9] space-y-3">
            <div>
              <h3 className="text-base font-bold text-[#17231C] font-display">
                {tr('2. Buyer Verification Management', '2. కొనుగోలుదారు ధృవీకరణ నిర్వహణ', '2. खरीदार सत्यापन प्रबंधन')}
              </h3>
              <p className="text-xs text-[#5A675E]">
                {tr(
                  'Inspect uploaded GSTIN and trade licence records, verify checksum validity, and approve or reject buyers.',
                  'GSTIN మరియు ట్రేడ్ లైసెన్స్ వివరాలను పరిశీలించి కొనుగోలుదారులను ఆమోదించండి లేదా తిరస్కరించండి.',
                  'अपलोड किए गए GSTIN और ट्रेड लाइसेंस जांचें और खरीदारों को स्वीकृत या अस्वीकृत करें।'
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ['all', tr('All Buyers', 'అందరూ', 'सभी खरीदार')],
                  ['pending', tr('Pending Review', 'సమీక్ష పెండింగ్', 'समीक्षा लंबित')],
                  ['approved', tr('Verified / Approved', 'ధృవీకరించబడినవి', 'सत्यापित')],
                  ['rejected', tr('Rejected', 'తిరస్కరించినవి', 'अस्वीकृत')],
                  ['unsubmitted', tr('Not Submitted', 'సమర్పించలేదు', 'अपूर्ण')],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setVerifyFilter(id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    verifyFilter === id
                      ? 'bg-[#0F3D2A] text-white'
                      : 'bg-[#FAF8F3] border border-[#E4DEC9] text-[#36443B]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#E4DEC9]">
            {filteredBuyerVerifications.map((b) => {
              const v = b.verification;
              const checksumOk = isValidGstinClient(v?.gstin);
              const kycStatus = v?.adminStatus || (v?.tradeLicenceVerified ? 'approved' : v?.gstin ? 'pending' : 'unsubmitted');
              return (
                <div key={b.id} className="p-5 space-y-3 text-xs">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#17231C]">{b.fullName}</span>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                            kycStatus === 'approved'
                              ? 'bg-[#EEF6F1] text-[#0F3D2A] border-[#C6DFD1]'
                              : kycStatus === 'rejected'
                              ? 'bg-red-50 text-[#B4342A] border-red-200'
                              : kycStatus === 'pending'
                              ? 'bg-amber-50 text-[#C86D24] border-amber-200'
                              : 'bg-[#F1EDE2] text-[#5A675E] border-[#E4DEC9]'
                          }`}
                        >
                          {kycStatus}
                        </span>
                      </div>
                      <div className="text-[#4A584F] font-mono">
                        @{b.username} · {b.phone} · {b.email}
                      </div>
                      <div className="text-[#5A675E]">
                        {b.address.city}, {b.address.district}, {b.address.state}
                      </div>
                    </div>

                    <div className="text-left sm:text-right font-mono space-y-1">
                      <div>
                        {v?.verifiedMethod === 'email-password' || v?.emailVerified
                          ? 'Email & Password:'
                          : 'Identity Check:'}{' '}
                        <span className={v?.phoneVerified || v?.emailVerified ? 'text-[#0F3D2A] font-bold' : 'text-[#C86D24]'}>
                          {v?.phoneVerified || v?.emailVerified ? 'Verified' : 'Unverified'}
                        </span>
                      </div>
                      <div>
                        GSTIN:{' '}
                        <span className="font-bold text-[#17231C]">{v?.gstin || '—'}</span>
                        {v?.gstin && (
                          <span className={`ml-1.5 font-sans font-bold ${checksumOk ? 'text-[#0F3D2A]' : 'text-[#B4342A]'}`}>
                            {checksumOk ? '(Checksum OK)' : '(Invalid Checksum)'}
                          </span>
                        )}
                      </div>
                      <div>
                        Trade Licence:{' '}
                        <span className="text-[#17231C]">{v?.tradeLicenceFileName || 'Not uploaded'}</span>
                      </div>
                      {(v?.documentType || v?.issuingAuthority) && (
                        <div className="text-[11px] font-sans font-semibold text-[#0F3D2A]">
                          Doc Check: {v.documentType}
                          {v.issuingAuthority ? ` · ${v.issuingAuthority}` : ''}
                          {v.documentLicenceNumber ? ` · #${v.documentLicenceNumber}` : ''}
                        </div>
                      )}
                    </div>
                  </div>

                  {v?.adminNote && (
                    <div className="p-2.5 rounded-lg bg-[#FAF8F3] border border-[#E4DEC9] text-[#36443B]">
                      <span className="font-bold">Admin Note:</span> {v.adminNote}{' '}
                      {v.reviewedBy && <span className="text-[#5A675E]">— {v.reviewedBy}</span>}
                    </div>
                  )}

                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <input
                      type="text"
                      value={verifyNotes[b.id] || ''}
                      onChange={(e) => setVerifyNotes((prev) => ({ ...prev, [b.id]: e.target.value }))}
                      placeholder={tr('Verification note (optional)...', 'ధృవీకరణ గమనిక...', 'सत्यापन टिप्पणी...')}
                      className="flex-1 h-9 px-3 text-xs rm-input rounded-lg"
                    />
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => handleReviewBuyer(b.id, 'approved')}
                        className="inline-flex items-center gap-1 h-9 px-3.5 rounded-lg bg-[#0F3D2A] hover:bg-[#155239] text-white font-semibold cursor-pointer"
                      >
                        <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{tr('Approve', 'ఆమోదించు', 'स्वीकृत')}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleReviewBuyer(b.id, 'rejected')}
                        className="inline-flex items-center gap-1 h-9 px-3.5 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-[#B4342A] font-semibold cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{tr('Reject', 'తిరస్కరించు', 'अस्वीकार')}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* ================================================================
          MODULE 3: CROP & LISTING MANAGEMENT
         ================================================================ */}
      {activeTab === 'listings' && (
        <motion.div
          key="tab-listings"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          <div className="rm-card rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-[#E4DEC9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#17231C] font-display">
                  {tr('3. Crop & Listing Management', '3. పంటలు & జాబితాల నిర్వహణ', '3. फसल और सूची प्रबंधन')}
                </h3>
                <p className="text-xs text-[#5A675E]">
                  {tr(
                    'Monitor suspicious prices against data.gov.in ranges, review reported listings, and remove fake entries.',
                    'మండి ధరలతో పోల్చి అనుమానాస్పద ధరలను గుర్తించి, రిపోర్ట్ చేసిన జాబితాలను నిర్వహించండి.',
                    'मंडी भाव सीमा से तुलना कर संदिग्ध मूल्य व रिपोर्ट की गई सूचियाँ हटाएँ या स्पष्ट करें।'
                  )}
                </p>
              </div>
              <div className="relative w-full sm:w-60">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#738077]" />
                <input
                  type="text"
                  value={listingSearch}
                  onChange={(e) => setListingSearch(e.target.value)}
                  placeholder={tr('Search crop, farmer...', 'పంట, రైతు వెతకండి...', 'फसल, किसान खोजें...')}
                  className="w-full h-10 pl-8 pr-3 text-xs rm-input rounded-lg"
                />
              </div>
            </div>

            <div className="px-5 py-3 border-b border-[#E4DEC9] bg-[#FAF8F3] flex flex-wrap gap-2">
              {(
                [
                  ['all', tr(`All Farmer Listings (${farmerCrops.length})`, `అన్నీ (${farmerCrops.length})`, `सभी (${farmerCrops.length})`)],
                  ['suspicious', tr('Suspicious Prices', 'అనుమానాస్పద ధరలు', 'संदिग्ध मूल्य')],
                  ['reported', tr('Reported / Flagged', 'రిపోర్ట్ చేసినవి', 'रिपोर्ट की गई')],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setListingFilter(id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    listingFilter === id
                      ? 'bg-[#0F3D2A] text-white'
                      : 'bg-white border border-[#E4DEC9] text-[#36443B]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            <div className="divide-y divide-[#E4DEC9]">
              {filteredListings.map((c) => {
                const check = evaluateListingSuspicion(c);
                return (
                  <div key={c.id} className="p-4 sm:p-5 text-xs space-y-2.5">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-bold text-[#17231C]">
                            {translateCrop(c.cropName, lang)}
                            {c.variety ? ` · ${c.variety}` : ''}
                          </span>
                          <span className="font-semibold text-[#0F3D2A]">
                            {translateGrade(c.quality, lang)}
                          </span>
                          {check.suspicious && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 border border-amber-200 text-[#C86D24] font-bold text-[10px]">
                              <ShieldAlert className="w-3 h-3" /> {tr('Price Alert', 'ధర హెచ్చరిక', 'मूल्य अलर्ट')}
                            </span>
                          )}
                          {c.flagged && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-red-50 border border-red-200 text-[#B4342A] font-bold text-[10px]">
                              <Flag className="w-3 h-3" /> {tr('Reported', 'రిపోర్ట్', 'रिपोर्टेड')}
                            </span>
                          )}
                        </div>
                        <div className="text-[#4A584F]">
                          {c.farmerName} ({c.district}) ·{' '}
                          <span className="font-mono font-bold text-[#17231C]">
                            {c.quantityKg.toLocaleString('en-IN')} kg @ ₹{c.expectedPricePerKg}/kg
                          </span>
                          {check.range && (
                            <span className="ml-2 text-[#5A675E] font-mono">
                              (Mandi range: ₹{check.range.min}–₹{check.range.max}/kg)
                            </span>
                          )}
                        </div>
                        {check.reason && <div className="text-[#C86D24] font-medium">{check.reason}</div>}
                        {c.flagged && c.reportReason && (
                          <div className="text-[#B4342A] font-medium">
                            {tr('Report reason:', 'రిపోర్ట్ కారణం:', 'रिपोर्ट कारण:')} {c.reportReason}
                          </div>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {c.flagged ? (
                          <button
                            type="button"
                            onClick={() => handleToggleCropFlag(c, false)}
                            className="h-9 px-3 rounded-lg bg-[#EEF6F1] border border-[#C6DFD1] text-[#0F3D2A] font-semibold cursor-pointer"
                          >
                            {tr('Clear Report', 'రిపోర్ట్ తొలగించు', 'रिपोर्ट हटाएँ')}
                          </button>
                        ) : (
                          <>
                            <input
                              type="text"
                              value={reportDrafts[c.id] || ''}
                              onChange={(e) =>
                                setReportDrafts((prev) => ({ ...prev, [c.id]: e.target.value }))
                              }
                              placeholder={tr('Flag reason...', 'ఫ్లాగ్ కారణం...', 'फ्लैग कारण...')}
                              className="w-36 h-9 px-2.5 text-xs rm-input rounded-lg"
                            />
                            <button
                              type="button"
                              onClick={() => handleToggleCropFlag(c, true)}
                              className="inline-flex items-center gap-1 h-9 px-3 rounded-lg bg-amber-50 hover:bg-amber-100 border border-amber-200 text-[#C86D24] font-semibold cursor-pointer"
                            >
                              <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{tr('Flag', 'ఫ్లాగ్', 'फ्लैग')}</span>
                            </button>
                          </>
                        )}
                        <button
                          type="button"
                          onClick={() => onRemoveFarmerCrop(c.id)}
                          className="inline-flex items-center gap-1 h-9 px-3 rounded-lg bg-red-50 hover:bg-red-100 border border-red-200 text-[#B4342A] font-semibold cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{tr('Remove', 'తొలగించు', 'हटाएँ')}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
              {filteredListings.length === 0 && (
                <div className="p-6 text-xs text-[#5A675E]">
                  {tr('No listings found for this filter.', 'జాబితాలు లేవు.', 'इस फ़िल्टर के लिए कोई सूची नहीं मिली।')}
                </div>
              )}
            </div>
          </div>

          <div className="rm-card rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-[#E4DEC9] bg-[#FAF8F3]">
              <h4 className="text-sm font-bold text-[#17231C]">
                {tr(`Buyer Requirements Moderation (${buyerRequirements.length})`, `కొనుగోలు అవసరాలు (${buyerRequirements.length})`, `खरीदार आवश्यकताएँ (${buyerRequirements.length})`)}
              </h4>
            </div>
            <div className="divide-y divide-[#E4DEC9]">
              {buyerRequirements.map((b) => (
                <div key={b.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-bold text-[#17231C]">
                      {translateCrop(b.cropName, lang)}
                      {b.variety ? ` · ${b.variety}` : ''}
                    </span>{' '}
                    · {b.requiredQuantityKg} kg @ ₹{b.expectedPricePerKg}/kg — {b.buyerOrganization} ({b.district})
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveBuyerRequirement(b.id)}
                    className="inline-flex items-center gap-1 text-[#B4342A] hover:underline font-semibold cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{tr('Remove', 'తొలగించు', 'हटाएँ')}</span>
                  </button>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* ================================================================
          MODULE 4: ORDER MANAGEMENT
         ================================================================ */}
      {activeTab === 'orders' && (
        <motion.div
          key="tab-orders"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rm-card rounded-2xl overflow-hidden"
        >
          <div className="p-5 border-b border-[#E4DEC9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#17231C] font-display">
                {tr('4. Order Management & Transaction Oversight', '4. ఆర్డర్ల నిర్వహణ & పర్యవేక్షణ', '4. ऑर्डर प्रबंधन और निगरानी')}
              </h3>
              <p className="text-xs text-[#5A675E]">
                {tr(
                  'Track accepted, picked up, delivered, paid, cancelled, and problematic transactions across the platform.',
                  'ఆమోదించిన, పికప్, డెలివరీ, చెల్లింపు, రద్దు చేసిన మరియు సమస్యాత్మక ఆర్డర్లను పర్యవేక్షించండి.',
                  'स्वीकृत, पिकअप, डिलीवरी, भुगतान, रद्द और समस्याग्रस्त ऑर्डर ट्रैक करें।'
                )}
              </p>
            </div>
            <div className="relative w-full sm:w-56">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#738077]" />
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder={tr('Order ID, crop, party...', 'ఆర్డర్ ID, పంట...', 'ऑर्डर आईडी, फसल...')}
                className="w-full h-10 pl-8 pr-3 text-xs rm-input rounded-lg"
              />
            </div>
          </div>

          <div className="px-5 py-3 border-b border-[#E4DEC9] bg-[#FAF8F3] flex flex-wrap gap-2">
            {(
              [
                ['all', 'All'],
                ['Pending', 'Pending'],
                ['Accepted', 'Accepted'],
                ['Picked Up', 'Picked Up'],
                ['Delivered', 'Delivered'],
                ['Paid', 'Paid'],
                ['Cancelled', 'Cancelled'],
                ['problematic', `Problematic (${problematicOrdersCount})`],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setOrderFilter(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  orderFilter === id
                    ? 'bg-[#0F3D2A] text-white'
                    : 'bg-white border border-[#E4DEC9] text-[#36443B]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="divide-y divide-[#E4DEC9]">
            {filteredOrders.map((o) => {
              const totalInr = Math.round(o.quantityKg * o.offeredPricePerKg);
              const isExpanded = expandedOrderId === o.id;
              return (
                <div key={o.id} className="p-4 sm:p-5 text-xs space-y-2.5">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-[#17231C]">{o.id}</span>
                        <span
                          className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                            o.status === 'Paid'
                              ? 'bg-[#EEF6F1] text-[#0F3D2A] border-[#C6DFD1]'
                              : o.status === 'Cancelled' || o.status === 'Rejected'
                              ? 'bg-red-50 text-[#B4342A] border-red-200'
                              : 'bg-amber-50 text-[#C86D24] border-amber-200'
                          }`}
                        >
                          {o.status}
                        </span>
                        {o.lowOfferWarning && (
                          <span className="text-[10px] font-bold text-[#C86D24]">· Low Offer Warning</span>
                        )}
                        {o.disputeId && (
                          <span className="text-[10px] font-bold text-[#B4342A]">· Dispute {o.disputeId}</span>
                        )}
                        {o.status === 'Cancelled' && o.advanceReceipt && (
                          <span className="text-[10px] font-bold text-[#B4342A]">
                            · Refund Review (Adv ₹{o.advanceReceipt.amountInr.toLocaleString('en-IN')})
                          </span>
                        )}
                      </div>
                      <div className="text-[#17231C] font-semibold">
                        {translateCrop(o.cropName, lang)}
                        {o.variety ? ` (${o.variety})` : ''} · {o.quantityKg} kg @ ₹{o.offeredPricePerKg}/kg ={' '}
                        <span className="font-mono">₹{totalInr.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="text-[#5A675E]">
                        {o.senderName} ({o.senderRole}) → {o.receiverName} ({o.receiverRole})
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setExpandedOrderId(isExpanded ? null : o.id)}
                      className="inline-flex items-center gap-1 min-h-[36px] px-3 rounded-lg border border-[#E4DEC9] bg-white hover:bg-[#F1EDE2] font-semibold text-[#17231C] cursor-pointer self-start"
                    >
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isExpanded ? tr('Hide', 'దాచు', 'छिपाएँ') : tr('Investigate', 'పరిశీలించు', 'जाँच करें')}</span>
                    </button>
                  </div>

                  {isExpanded && (
                    <div className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9] space-y-2">
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 font-mono text-[11px]">
                        <div>Accepted: {o.acceptedAt ? o.acceptedAt.slice(0, 10) : '—'}</div>
                        <div>Picked Up: {o.pickedUpAt ? o.pickedUpAt.slice(0, 10) : '—'}</div>
                        <div>Delivered: {o.deliveredAt ? o.deliveredAt.slice(0, 10) : '—'}</div>
                        <div>Paid: {o.paidAt ? o.paidAt.slice(0, 10) : '—'}</div>
                      </div>
                      {o.advanceReceipt && (
                        <div className="text-[11px] font-mono text-[#0F3D2A]">
                          Advance Receipt: {o.advanceReceipt.receiptId} · ₹{o.advanceReceipt.amountInr.toLocaleString('en-IN')} ({o.advanceReceipt.method})
                        </div>
                      )}
                      {o.paymentReceipt && (
                        <div className="text-[11px] font-mono text-[#0F3D2A]">
                          Final Receipt: {o.paymentReceipt.receiptId} · ₹{o.paymentReceipt.amountInr.toLocaleString('en-IN')} ({o.paymentReceipt.method})
                        </div>
                      )}
                      <div className="pt-2 border-t border-[#E4DEC9] space-y-1 max-h-40 overflow-y-auto">
                        <div className="font-bold text-[#36443B]">Order Message History ({o.messages.length})</div>
                        {o.messages.map((m) => (
                          <div key={m.id} className="text-[11px] text-[#36443B]">
                            <span className="font-semibold">{m.senderName}</span> ({m.timestamp}): {m.text}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
            {filteredOrders.length === 0 && (
              <div className="p-6 text-xs text-[#5A675E]">
                {tr('No orders match this filter.', 'ఆర్డర్లు లేవు.', 'कोई ऑर्डर नहीं मिला।')}
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* ================================================================
          MODULE 5: DISPUTE MANAGEMENT
         ================================================================ */}
      {activeTab === 'disputes' && (
        <motion.div
          key="tab-disputes"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rm-card rounded-2xl overflow-hidden"
        >
          <div className="p-5 border-b border-[#E4DEC9] space-y-3">
            <div>
              <h3 className="text-base font-bold text-[#17231C] font-display">
                {tr('5. Dispute Management & Resolution', '5. వివాదాల నిర్వహణ & పరిష్కారం', '5. विवाद प्रबंधन और समाधान')}
              </h3>
              <p className="text-xs text-[#5A675E]">
                {tr(
                  'Review evidence, contact farmer & buyer directly (also posted to order chat), update status, and close disputes.',
                  'ఆధారాలు పరిశీలించి రైతు & కొనుగోలుదారును సంప్రదించండి, పరిష్కారం నమోదు చేసి వివాదాన్ని ముగించండి.',
                  'साक्ष्य जांचें, किसान व खरीदार से संपर्क करें, स्थिति अपडेट करें और विवाद बंद करें।'
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {(['all', 'Open', 'Under Review', 'Resolved', 'Closed'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setDisputeFilter(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    disputeFilter === s
                      ? 'bg-[#0F3D2A] text-white'
                      : 'bg-[#FAF8F3] border border-[#E4DEC9] text-[#36443B]'
                  }`}
                >
                  {s === 'all' ? `All (${disputes.length})` : s}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-[#E4DEC9]">
            {filteredDisputes.length === 0 ? (
              <div className="p-6 text-xs text-[#5A675E]">
                {tr('No disputes in this status.', 'ఈ స్థితిలో వివాదాలు ఏవీ లేవు.', 'इस स्थिति में कोई विवाद नहीं है।')}
              </div>
            ) : (
              filteredDisputes.map((d) => {
                const ord = tradeRequests.find((o) => o.id === d.orderId);
                const farmerParty = ord
                  ? userMap.get(ord.senderRole === 'farmer' ? ord.senderId : ord.receiverId)
                  : undefined;
                const buyerParty = ord
                  ? userMap.get(ord.senderRole === 'buyer' ? ord.senderId : ord.receiverId)
                  : undefined;
                const safeEvidence = getSafeExternalUrl(d.evidenceUrl);

                return (
                  <div key={d.id} className="p-5 space-y-3 text-xs">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="font-mono font-bold text-[#17231C]">
                        {d.id} · Order {d.orderId} · Raised by {d.raisedByName} ({d.raisedByRole})
                      </div>
                      <span
                        className={`text-[10px] font-bold uppercase px-2 py-0.5 rounded border ${
                          d.status === 'Closed' || d.status === 'Resolved'
                            ? 'bg-[#EEF6F1] text-[#0F3D2A] border-[#C6DFD1]'
                            : 'bg-red-50 text-[#B4342A] border-red-200'
                        }`}
                      >
                        {d.status}
                      </span>
                    </div>

                    <div className="font-bold text-[#17231C]">{d.reason}</div>
                    <p className="text-[#36443B]">{d.description}</p>

                    {safeEvidence && (
                      <div className="p-2.5 rounded-lg bg-[#FAF8F3] border border-[#E4DEC9]">
                        <span className="font-semibold text-[#5A675E]">Evidence: </span>
                        <a
                          href={safeEvidence}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#0F3D2A] font-semibold underline break-all"
                        >
                          {safeEvidence}
                        </a>
                      </div>
                    )}

                    {/* Contact Cards for Involved Parties */}
                    {(farmerParty || buyerParty) && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {farmerParty && (
                          <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9] space-y-1">
                            <div className="text-[10px] font-bold uppercase text-[#5A675E]">Farmer</div>
                            <div className="font-bold text-[#17231C]">{farmerParty.fullName}</div>
                            <div className="flex flex-wrap gap-3 font-mono text-[11px]">
                              <a href={`tel:${farmerParty.phone}`} className="inline-flex items-center gap-1 text-[#0F3D2A] hover:underline">
                                <Phone className="w-3 h-3" /> {farmerParty.phone}
                              </a>
                              <a href={`mailto:${farmerParty.email}`} className="inline-flex items-center gap-1 text-[#0F3D2A] hover:underline">
                                <Mail className="w-3 h-3" /> {farmerParty.email}
                              </a>
                            </div>
                          </div>
                        )}
                        {buyerParty && (
                          <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9] space-y-1">
                            <div className="text-[10px] font-bold uppercase text-[#5A675E]">Buyer</div>
                            <div className="font-bold text-[#17231C]">{buyerParty.fullName}</div>
                            <div className="flex flex-wrap gap-3 font-mono text-[11px]">
                              <a href={`tel:${buyerParty.phone}`} className="inline-flex items-center gap-1 text-[#0F3D2A] hover:underline">
                                <Phone className="w-3 h-3" /> {buyerParty.phone}
                              </a>
                              <a href={`mailto:${buyerParty.email}`} className="inline-flex items-center gap-1 text-[#0F3D2A] hover:underline">
                                <Mail className="w-3 h-3" /> {buyerParty.email}
                              </a>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Admin Outreach Log */}
                    {d.adminContactLog && d.adminContactLog.length > 0 && (
                      <div className="p-3 rounded-xl bg-white border border-[#E4DEC9] space-y-1">
                        <div className="text-[11px] font-bold text-[#36443B] flex items-center gap-1">
                          <MessageSquare className="w-3.5 h-3.5" /> Admin Contact Log
                        </div>
                        {d.adminContactLog.map((entry) => (
                          <div key={entry.id} className="text-[11px] text-[#36443B]">
                            <span className="font-mono text-[#5A675E]">{entry.timestamp.slice(0, 16).replace('T', ' ')}</span>{' '}
                            · <strong>{entry.senderName} → {entry.targetParty}</strong>: {entry.message}
                          </div>
                        ))}
                      </div>
                    )}

                    {d.resolutionNote && (
                      <div className="p-2.5 rounded-lg bg-[#EEF6F1] text-[#0F3D2A] border border-[#C6DFD1]">
                        <strong>Resolution:</strong> {d.resolutionNote}
                        {d.closedAt && <span className="ml-2 font-mono text-[10px]">({d.closedAt.slice(0, 10)})</span>}
                      </div>
                    )}

                    {d.status !== 'Closed' && (
                      <div className="space-y-2 pt-2 border-t border-[#E4DEC9]">
                        <div className="flex flex-col sm:flex-row gap-2">
                          <select
                            value={contactTarget[d.id] || 'Both'}
                            onChange={(e) =>
                              setContactTarget((prev) => ({
                                ...prev,
                                [d.id]: e.target.value as 'Farmer' | 'Buyer' | 'Both',
                              }))
                            }
                            className="h-9 px-2.5 text-xs rm-input rounded-lg sm:w-28"
                          >
                            <option value="Both">Both</option>
                            <option value="Farmer">Farmer</option>
                            <option value="Buyer">Buyer</option>
                          </select>
                          <input
                            type="text"
                            value={contactMessage[d.id] || ''}
                            onChange={(e) =>
                              setContactMessage((prev) => ({ ...prev, [d.id]: e.target.value }))
                            }
                            placeholder={tr('Message to involved parties (posts to order chat)...', 'పక్షాలకు సందేశం...', 'दोनों पक्षों को संदेश...')}
                            className="flex-1 h-9 px-3 text-xs rm-input rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={() => handleContactDispute(d.id)}
                            className="inline-flex items-center justify-center gap-1 h-9 px-3.5 rounded-lg bg-[#17231C] hover:bg-[#0F3D2A] text-white font-semibold cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{tr('Send', 'పంపు', 'भेजें')}</span>
                          </button>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-2">
                          <input
                            type="text"
                            value={resolutionNotes[d.id] || ''}
                            onChange={(e) =>
                              setResolutionNotes((prev) => ({ ...prev, [d.id]: e.target.value }))
                            }
                            placeholder={tr('Record resolution note...', 'పరిష్కార గమనిక...', 'समाधान टिप्पणी दर्ज करें...')}
                            className="flex-1 h-9 px-3 text-xs rm-input rounded-lg"
                          />
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => handleDisputeStatus(d.id, 'Under Review')}
                              className="h-9 px-3 rounded-lg bg-[#F1EDE2] hover:bg-[#E4DEC9] font-semibold cursor-pointer"
                            >
                              Under Review
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDisputeStatus(d.id, 'Resolved')}
                              className="h-9 px-3 rounded-lg bg-[#0F3D2A] hover:bg-[#155239] text-white font-semibold cursor-pointer"
                            >
                              Resolve
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDisputeStatus(d.id, 'Closed')}
                              className="h-9 px-3 rounded-lg bg-[#36443B] hover:bg-[#17231C] text-white font-semibold cursor-pointer"
                            >
                              Close
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      )}

      {/* ================================================================
          MODULE 6: RATINGS MANAGEMENT
         ================================================================ */}
      {activeTab === 'ratings' && (
        <motion.div
          key="tab-ratings"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          <div className="rm-card rounded-2xl overflow-hidden">
            <div className="p-5 border-b border-[#E4DEC9] space-y-3">
              <div>
                <h3 className="text-base font-bold text-[#17231C] font-display">
                  {tr('6. Buyer Ratings & Low-Rating Flags', '6. కొనుగోలుదారు రేటింగ్‌లు & ఫ్లాగింగ్', '6. खरीदार रेटिंग और फ़्लैगिंग')}
                </h3>
                <p className="text-xs text-[#5A675E]">
                  {tr(
                    'Identify buyers below 3 stars and flag or clear them for review.',
                    '3 స్టార్ల కంటే తక్కువ రేటింగ్ ఉన్న కొనుగోలుదారులను గుర్తించి ఫ్లాగ్ చేయండి.',
                    '3 स्टार से कम रेटिंग वाले खरीदारों को पहचानें और समीक्षा के लिए फ़्लैग करें।'
                  )}
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    ['all', `All Buyers (${buyers.length})`],
                    ['low', `Below 3★ (${lowRatedBuyersCount})`],
                    ['flagged', `Flagged (${buyers.filter((b) => b.flaggedLowRating).length})`],
                  ] as const
                ).map(([id, label]) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setRatingFilter(id)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                      ratingFilter === id
                        ? 'bg-[#0F3D2A] text-white'
                        : 'bg-[#FAF8F3] border border-[#E4DEC9] text-[#36443B]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-[#E4DEC9]">
              {filteredBuyersForRatings.map((b) => {
                const isLow = (b.ratingCount || 0) > 0 && (b.ratingAvg || 0) < 3;
                return (
                  <div key={b.id} className="p-4 sm:p-5 text-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-bold text-[#17231C]">{b.fullName}</span>
                        <span className={`font-mono font-bold inline-flex items-center gap-1 ${isLow ? 'text-[#B4342A]' : 'text-[#0F3D2A]'}`}>
                          <Star className="w-3.5 h-3.5 fill-current" />
                          {(b.ratingAvg ?? 0).toFixed(1)} ({b.ratingCount ?? 0} reviews)
                        </span>
                        {b.flaggedLowRating && (
                          <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-red-50 border border-red-200 text-[#B4342A]">
                            Flagged for Review
                          </span>
                        )}
                      </div>
                      <div className="text-[#5A675E] font-mono">@{b.username} · {b.phone}</div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={flagNotes[b.id] || ''}
                        onChange={(e) => setFlagNotes((prev) => ({ ...prev, [b.id]: e.target.value }))}
                        placeholder={tr('Review note...', 'గమనిక...', 'समीक्षा टिप्पणी...')}
                        className="w-40 h-9 px-2.5 text-xs rm-input rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => handleToggleBuyerFlag(b.id, !b.flaggedLowRating)}
                        className={`inline-flex items-center gap-1 h-9 px-3 rounded-lg font-semibold cursor-pointer ${
                          b.flaggedLowRating
                            ? 'bg-[#EEF6F1] border border-[#C6DFD1] text-[#0F3D2A]'
                            : 'bg-red-50 border border-red-200 text-[#B4342A]'
                        }`}
                      >
                        <Flag className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{b.flaggedLowRating ? tr('Clear Flag', 'ఫ్లాగ్ తొలగించు', 'फ़्लैग हटाएँ') : tr('Flag Buyer', 'ఫ్లాగ్ చేయి', 'फ़्लैग करें')}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rm-card rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-[#E4DEC9] bg-[#FAF8F3]">
              <h4 className="text-sm font-bold text-[#17231C]">
                {tr(`Completed Order Ratings (${ratedOrders.length})`, `పూర్తయిన ఆర్డర్ రేటింగ్‌లు (${ratedOrders.length})`, `पूर्ण ऑर्डर रेटिंग (${ratedOrders.length})`)}
              </h4>
            </div>
            <div className="divide-y divide-[#E4DEC9]">
              {ratedOrders.length === 0 ? (
                <div className="p-5 text-xs text-[#5A675E]">
                  {tr('No completed order ratings recorded yet.', 'ఇంకా ఆర్డర్ రేటింగ్‌లు నమోదు కాలేదు.', 'अभी तक कोई ऑर्डर रेटिंग दर्ज नहीं है।')}
                </div>
              ) : (
                ratedOrders.map((o) => (
                  <div key={o.id} className="p-4 text-xs flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="font-mono font-bold">{o.id}</span> · {o.cropName} ·{' '}
                      <span className="font-semibold">Buyer: {o.senderRole === 'buyer' ? o.senderName : o.receiverName}</span>
                      {o.rating?.comment && <div className="text-[#4A584F] mt-0.5">“{o.rating.comment}”</div>}
                    </div>
                    <div className={`font-mono font-bold ${(o.rating?.stars || 0) < 3 ? 'text-[#B4342A]' : 'text-[#0F3D2A]'}`}>
                      {'★'.repeat(o.rating?.stars || 0)} ({o.rating?.stars}/5)
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </motion.div>
      )}

      {/* ================================================================
          MODULE 7: MANDI PRICE MANAGEMENT & HEALTH
         ================================================================ */}
      {activeTab === 'mandi' && (
        <motion.div
          key="tab-mandi"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          {/* Data Availability & Fetch Errors */}
          <div className="rm-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-bold text-[#17231C] font-display">
                  {tr('7. Mandi Price Data Health & Forecast Monitor', '7. మండి ధరల ఆరోగ్యం & అంచనా పర్యవేక్షణ', '7. मंडी भाव स्वास्थ्य और पूर्वानुमान निगरानी')}
                </h3>
                <p className="text-xs text-[#5A675E]">
                  {tr(
                    'Verify APMC yard price availability, check data.gov.in fetch status, and inspect forecast accuracy.',
                    'APMC ధరల లభ్యత, data.gov.in స్థితి మరియు అంచనా ఖచ్చితత్వాన్ని పర్యవేక్షించండి.',
                    'APMC भाव उपलब्धता, data.gov.in स्थिति और पूर्वानुमान सटीकता जांचें।'
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={loadMandiHealth}
                className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#F1EDE2] hover:bg-[#E4DEC9] text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingHealth ? 'animate-spin' : ''}`} />
                <span>Check Health</span>
              </button>
            </div>

            {mandiHealth && (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9]">
                  <div className="text-[#5A675E]">Yards with Prices</div>
                  <div className="text-lg font-bold font-mono text-[#0F3D2A]">
                    {mandiHealth.marketsWithPrices} / {mandiHealth.totalMarkets}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9]">
                  <div className="text-[#5A675E]">Total Price Quotes</div>
                  <div className="text-lg font-bold font-mono text-[#17231C]">
                    {mandiHealth.totalCropQuotes}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9]">
                  <div className="text-[#5A675E]">Live data.gov.in API</div>
                  <div
                    className={`text-sm font-bold uppercase mt-1 ${
                      mandiHealth.liveApiStatus === 'ok'
                        ? 'text-[#0F3D2A]'
                        : mandiHealth.liveApiStatus === 'error'
                        ? 'text-[#B4342A]'
                        : 'text-[#C86D24]'
                    }`}
                  >
                    {mandiHealth.liveApiStatus}
                  </div>
                </div>
                <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9]">
                  <div className="text-[#5A675E]">CSV Data Available</div>
                  <div className="text-sm font-bold text-[#0F3D2A] mt-1">
                    {mandiHealth.csvFallbackAvailable ? 'Available' : 'Missing'}
                  </div>
                </div>
              </div>
            )}

            {mandiHealth && !mandiHealth.dataGovKeyConfigured && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-[#C86D24]">
                DATA_GOV_API_KEY is not configured in server environment — guidance is currently served from verified AP DATASETT.csv &amp; YARD.csv datasets.
              </div>
            )}

            {mandiHealth && mandiHealth.recentFetchErrors.length > 0 && (
              <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 space-y-1.5 text-xs">
                <div className="font-bold text-[#B4342A]">
                  Recent Data-Fetching Errors ({mandiHealth.recentFetchErrors.length})
                </div>
                {mandiHealth.recentFetchErrors.slice(0, 6).map((err, i) => (
                  <div key={`${err.timestamp}-${i}`} className="font-mono text-[11px] text-red-900">
                    {err.timestamp.slice(0, 19).replace('T', ' ')} · {err.cropName} — {err.error}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Forecast & Fair Price Guidance Monitor */}
          <div className="rm-card rounded-2xl p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 font-bold text-sm text-[#17231C]">
                <LineChart className="w-4 h-4 text-[#0F3D2A]" />
                <span>Price Guidance &amp; 7-Day Forecast Monitor</span>
              </div>
              <select
                value={forecastCrop}
                onChange={(e) => setForecastCrop(e.target.value)}
                className="h-9 px-3 text-xs rm-input rounded-lg"
              >
                {availableCrops.map((crop) => (
                  <option key={crop} value={crop}>
                    {translateCrop(crop, lang)}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9]">
                <div className="text-[#5A675E]">Fair Range</div>
                <div className="font-mono font-bold text-[#0F3D2A] mt-0.5">
                  ₹{mandiGuidancePreview.fairPriceRange.minPerKg}–₹{mandiGuidancePreview.fairPriceRange.maxPerKg}/kg
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9]">
                <div className="text-[#5A675E]">Median Price</div>
                <div className="font-mono font-bold text-[#17231C] mt-0.5">
                  ₹{mandiGuidancePreview.fairPriceRange.medianPerKg}/kg
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9]">
                <div className="text-[#5A675E]">Forecast MAPE</div>
                <div className="font-mono font-bold text-[#17231C] mt-0.5">
                  {mandiGuidancePreview.mapePercent}%
                </div>
              </div>
              <div className="p-3 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9]">
                <div className="text-[#5A675E]">Source</div>
                <div className="font-mono font-bold text-[#0F3D2A] mt-0.5">
                  {mandiGuidancePreview.dataSource}
                </div>
              </div>
            </div>

            <div className="overflow-x-auto">
              <div className="grid grid-cols-7 gap-2 min-w-[520px] text-xs">
                {mandiGuidancePreview.forecast7Day.map((d) => (
                  <div key={d.dayIndex} className="p-2.5 rounded-lg bg-[#FAF8F3] border border-[#E4DEC9] text-center">
                    <div className="text-[10px] font-semibold text-[#5A675E]">{d.dateLabel}</div>
                    <div className="font-mono font-bold text-[#0F3D2A] mt-0.5">₹{d.predictedPricePerKg}</div>
                    <div className="text-[10px] font-mono text-[#738077]">
                      {d.lowerBound}–{d.upperBound}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Market Price Table */}
          <div className="rm-card rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-[#E4DEC9] flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm font-bold text-[#17231C]">
                Persisted APMC Yard Prices ({flattenedMandiRows.length} entries)
              </div>
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#738077]" />
                <input
                  type="text"
                  value={mandiSearch}
                  onChange={(e) => setMandiSearch(e.target.value)}
                  placeholder="Search yard, district, crop..."
                  className="w-full h-9 pl-8 pr-3 text-xs rm-input rounded-lg"
                />
              </div>
            </div>
            <div className="overflow-x-auto max-h-96 overflow-y-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#E4DEC9] bg-[#F1EDE2]/70 text-[11px] font-bold text-[#36443B] uppercase">
                    <th className="py-3 px-4">APMC Yard</th>
                    <th className="py-3 px-4">District</th>
                    <th className="py-3 px-4">Crop</th>
                    <th className="py-3 px-4 text-right">Rate (kg / q)</th>
                    <th className="py-3 px-4">Updated</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4DEC9] text-xs">
                  {(showAllMandiRows ? flattenedMandiRows : flattenedMandiRows.slice(0, 25)).map(({ market, crop }) => (
                    <tr key={`${market.id}-${crop.id}`} className="hover:bg-[#FAF8F3]">
                      <td className="py-2.5 px-4 font-bold text-[#17231C]">
                        {translateMarketName(market.marketName, lang)}
                      </td>
                      <td className="py-2.5 px-4 text-[#4A584F]">{translateLocation(market.district, lang)}</td>
                      <td className="py-2.5 px-4 font-semibold text-[#17231C]">
                        {translateCrop(crop.cropName, lang)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-mono tabular-nums font-bold text-[#0F3D2A]">
                        ₹{crop.pricePerKg}/kg (₹{crop.pricePerQuintal}/q)
                      </td>
                      <td className="py-2.5 px-4 font-mono text-[11px] text-[#5A675E] whitespace-nowrap">
                        {crop.lastUpdated}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {flattenedMandiRows.length > 25 && (
              <div className="p-3 border-t border-[#E4DEC9] text-center">
                <button
                  type="button"
                  onClick={() => setShowAllMandiRows((prev) => !prev)}
                  className="text-xs font-semibold text-[#0F3D2A] hover:underline cursor-pointer"
                >
                  {showAllMandiRows ? 'Show Less' : `Show All ${flattenedMandiRows.length} Price Entries`}
                </button>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* ================================================================
          MODULE 8: AUDIT LOGS & SECURITY
         ================================================================ */}
      {activeTab === 'audit' && (
        <motion.div
          key="tab-audit"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="rm-card rounded-2xl overflow-hidden"
        >
          <div className="p-5 border-b border-[#E4DEC9] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-[#17231C] font-display flex items-center gap-2">
                <Lock className="w-4 h-4 text-[#0F3D2A]" />
                <span>
                  {tr('8. Audit Logs & Security Events', '8. ఆడిట్ లాగ్స్ & భద్రతా సంఘటనలు', '8. ऑडिट लॉग और सुरक्षा घटनाएँ')}
                </span>
              </h3>
              <p className="text-xs text-[#5A675E]">
                {tr(
                  'Track every critical action with actor, role, timestamp, HTTP status, and blocked security attempts.',
                  'ప్రతి ముఖ్యమైన చర్య, సమయం, వినియోగదారు మరియు 401/403/429 భద్రతా సంఘటనలను ట్రాక్ చేయండి.',
                  'प्रत्येक महत्वपूर्ण गतिविधि, उपयोगकर्ता, समय और 401/403/429 सुरक्षा ब्लॉक ट्रैक करें।'
                )}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <div className="relative w-48 sm:w-56">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#738077]" />
                <input
                  type="text"
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder="Search user, action..."
                  className="w-full h-9 pl-8 pr-3 text-xs rm-input rounded-lg"
                />
              </div>
              <button
                type="button"
                onClick={loadAuditLogs}
                className="inline-flex items-center gap-1 h-9 px-3 rounded-lg bg-[#F1EDE2] hover:bg-[#E4DEC9] text-xs font-semibold cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loadingAudit ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          <div className="px-5 py-3 border-b border-[#E4DEC9] bg-[#FAF8F3] flex flex-wrap gap-2">
            {(
              [
                ['all', `All (${auditLogs.length})`],
                ['security', `Security / Errors (${securityEventsCount})`],
                ['auth', 'Sign-ins'],
                ['moderation', 'Moderation & KYC'],
                ['orders', 'Orders & Disputes'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                onClick={() => setAuditFilter(id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  auditFilter === id
                    ? 'bg-[#0F3D2A] text-white'
                    : 'bg-white border border-[#E4DEC9] text-[#36443B]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="overflow-x-auto max-h-[520px] overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4DEC9] bg-[#F1EDE2]/70 text-[11px] font-bold text-[#36443B] uppercase">
                  <th className="py-3 px-4">Date &amp; Time</th>
                  <th className="py-3 px-4">Actor &amp; Role</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Endpoint</th>
                  <th className="py-3 px-4 text-right">HTTP</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4DEC9] text-xs">
                {filteredAuditLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-[#FAF8F3]">
                    <td className="py-2.5 px-4 font-mono text-[11px] text-[#5A675E] whitespace-nowrap">
                      {log.timestamp.slice(0, 19).replace('T', ' ')}
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="font-semibold text-[#17231C]">{log.actorName}</div>
                      <div className="text-[11px] font-mono text-[#5A675E]">{log.actorRole}</div>
                    </td>
                    <td className="py-2.5 px-4 text-[#17231C]">{log.action}</td>
                    <td className="py-2.5 px-4 font-mono text-[11px] text-[#5A675E]">
                      {log.method} {log.path}
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono font-bold">
                      <span className={log.statusCode >= 400 ? 'text-[#B4342A]' : 'text-[#0F3D2A]'}>
                        {log.statusCode}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </div>
  );
};
