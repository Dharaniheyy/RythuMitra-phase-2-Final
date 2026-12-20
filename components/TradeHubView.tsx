import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Ban,
  Bell,
  Check,
  CreditCard,
  Download,
  Inbox,
  MapPin,
  MessageSquare,
  Package,
  PackageCheck,
  Receipt,
  RefreshCw,
  Send,
  Star,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import cropTomatoes from '../assets/images/crop_tomatoes_1797744345428.jpg';
import cropRedChilli from '../assets/images/crop_chilli_1797744345045.jpg';
import cropGreenChilli from '../assets/images/crop_green_chilli_1797744347071.jpg';
import cropOnions from '../assets/images/crop_onions_1797744347097.jpg';
import cropPaddy from '../assets/images/crop_paddy_1797744345981.jpg';
import cropHarvestBasket from '../assets/images/crop_harvest_basket_1797744368683.jpg';
import type {
  Language,
  MarketRecord,
  PaymentReceipt,
  RequestStatus,
  TradeRequest,
  UserAccount,
} from '../types';
import {
  formatCurrency,
  formatFullAddress,
  translateCrop,
  translateGrade,
  translateLocation,
  translateRole,
  UI_TEXT,
} from '../i18n';
import { getVarietyQualityPricing, translateVariety } from '../data/cropVarieties';
import { SpeakButton } from './SpeakButton';
import type { MapLocationItem } from './LocationMapExplorer';

export function getCropProductImage(cropName: string): string {
  const c = cropName.trim().toLowerCase();
  if (c.includes('tomato')) return cropTomatoes;
  if (c.includes('green chilli') || c.includes('green chili')) return cropGreenChilli;
  if (c.includes('red chilli') || c.includes('guntur') || c.includes('chilli') || c.includes('chili')) {
    return cropRedChilli;
  }
  if (c.includes('onion')) return cropOnions;
  if (c.includes('paddy') || c.includes('rice')) return cropPaddy;
  return cropHarvestBasket;
}

interface TradeHubViewProps {
  lang: Language;
  currentUser: UserAccount;
  requests: TradeRequest[];
  markets?: MarketRecord[];
  highlightedOrderId?: string;
  loading?: boolean;
  onRefresh?: () => Promise<void>;
  onUpdateStatus: (
    requestId: string,
    newStatus: 'Accepted' | 'Picked Up' | 'Delivered' | 'Rejected' | 'Cancelled'
  ) => void;
  onPayOrder: (orderId: string, method: PaymentReceipt['method']) => Promise<void>;
  onPayAdvance: (
    orderId: string,
    method: PaymentReceipt['method'],
    advancePercent: number
  ) => Promise<void>;
  onRateOrder: (orderId: string, stars: number, comment: string) => Promise<void>;
  onRaiseDispute: (
    orderId: string,
    reason: string,
    description: string,
    evidenceUrl?: string
  ) => Promise<void>;
  onSendMessage: (requestId: string, text: string) => Promise<void> | void;
  onViewLocation?: (item: MapLocationItem) => void;
}

const FOUR_STAGE_STEPS: Array<{
  key: 'Accepted' | 'Picked Up' | 'Delivered' | 'Paid';
  rank: number;
  en: string;
  te: string;
  hi: string;
}> = [
  { key: 'Accepted', rank: 1, en: 'Accepted', te: 'ఆమోదం', hi: 'स्वीकृत' },
  { key: 'Picked Up', rank: 2, en: 'Picked Up', te: 'పికప్', hi: 'पिकअप' },
  { key: 'Delivered', rank: 3, en: 'Delivered', te: 'డెలివరీ', hi: 'डिलीवरी' },
  { key: 'Paid', rank: 4, en: 'Paid', te: 'చెల్లింపు', hi: 'भुगतान' },
];

const statusRankForFourStep = (status: RequestStatus): number => {
  if (status === 'Accepted') return 1;
  if (status === 'Picked Up') return 2;
  if (status === 'Delivered') return 3;
  if (status === 'Paid') return 4;
  return 0;
};

const OrderTrackingTimeline: React.FC<{ req: TradeRequest; lang: Language }> = ({ req, lang }) => {
  const tr = (en: string, te: string, hi: string) =>
    lang === 'en' ? en : lang === 'te' ? te : hi;

  const currentRank = statusRankForFourStep(req.status);
  const isTerminated = req.status === 'Cancelled' || req.status === 'Rejected';
  const shortDate = (iso?: string) => (iso ? iso.slice(0, 10) : undefined);

  const stageDates: Record<'Accepted' | 'Picked Up' | 'Delivered' | 'Paid', string | undefined> = {
    Accepted: shortDate(req.acceptedAt),
    'Picked Up': shortDate(req.pickedUpAt),
    Delivered: shortDate(req.deliveredAt),
    Paid: shortDate(req.paidAt),
  };

  return (
    <div
      className="p-3.5 sm:p-4 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9] space-y-2.5"
      aria-label={tr('Order tracking timeline', 'ఆర్డర్ ట్రాకింగ్ టైమ్‌లైన్', 'ऑर्डर ट्रैकिंग टाइमलाइन')}
    >
      {isTerminated && (
        <div className="flex items-center gap-2 text-xs font-semibold text-[#B4342A] bg-red-50 border border-red-200 rounded-lg px-3 py-1.5">
          <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>
            {req.status === 'Cancelled'
              ? tr('Order Cancelled', 'ఆర్డర్ రద్దు చేయబడింది', 'ऑर्डर रद्द कर दिया गया')
              : tr('Request Rejected', 'అభ్యర్థన తిరస్కరించబడింది', 'अनुरोध अस्वीकृत')}
          </span>
        </div>
      )}
      {req.status === 'Pending' && (
        <div className="flex items-center gap-2 text-[11px] font-semibold text-[#9A4E12] bg-amber-50 border border-amber-200 rounded-lg px-3 py-1.5">
          <span>
            {tr(
              'Awaiting acceptance — timeline begins once accepted.',
              'ఆమోదం కోసం వేచి ఉంది — ఆమోదించిన తర్వాత టైమ్‌లైన్ ప్రారంభమవుతుంది.',
              'स्वीकृति की प्रतीक्षा है — स्वीकार होने पर टाइमलाइन शुरू होगी।'
            )}
          </span>
        </div>
      )}

      {/* Responsive Horizontal 4-Stage Timeline */}
      <ol className="grid grid-cols-4 gap-0 items-start w-full">
        {FOUR_STAGE_STEPS.map((step, idx) => {
          const isCompleted = !isTerminated && currentRank >= step.rank;
          const isCurrent = !isTerminated && currentRank === step.rank;
          const isLast = idx === FOUR_STAGE_STEPS.length - 1;
          const nextCompleted = !isTerminated && currentRank >= FOUR_STAGE_STEPS[idx + 1]?.rank;

          return (
            <li key={step.key} className="relative flex flex-col items-center min-w-0 px-0.5">
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={`absolute top-[13px] sm:top-[15px] left-[calc(50%+15px)] sm:left-[calc(50%+17px)] right-[calc(-50%+15px)] sm:right-[calc(-50%+17px)] h-[3px] rounded-full transition-colors ${
                    nextCompleted ? 'bg-[#16A34A]' : 'bg-[#D6DCD8]'
                  }`}
                />
              )}

              <span
                className={`relative z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                  isCompleted
                    ? `bg-[#16A34A] border-[#16A34A] text-white ${
                        isCurrent ? 'ring-4 ring-emerald-200 scale-105 shadow-xs' : ''
                      }`
                    : 'bg-[#F1F3F2] border-[#C5CCC7] text-[#7A847E]'
                }`}
              >
                {isCompleted ? (
                  <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" aria-hidden="true" />
                ) : (
                  <span className="text-[11px] font-bold">{idx + 1}</span>
                )}
              </span>

              <span
                className={`mt-1.5 text-[10px] sm:text-xs text-center leading-tight font-semibold break-words ${
                  isCurrent
                    ? 'text-[#0F3D2A] font-bold'
                    : isCompleted
                    ? 'text-[#166534]'
                    : 'text-[#6D7771]'
                }`}
              >
                {lang === 'te' ? step.te : lang === 'hi' ? step.hi : step.en}
              </span>

              {stageDates[step.key] && (
                <span className="mt-0.5 hidden sm:block text-[10px] font-mono text-[#5A675E] truncate max-w-full">
                  {stageDates[step.key]}
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
};

type OrderFilterTab = 'all' | 'active' | 'completed' | 'pending' | 'closed';

export const TradeHubView: React.FC<TradeHubViewProps> = ({
  lang,
  currentUser,
  requests,
  markets,
  highlightedOrderId,
  loading = false,
  onRefresh,
  onUpdateStatus,
  onPayOrder,
  onPayAdvance,
  onRateOrder,
  onRaiseDispute,
  onSendMessage,
  onViewLocation,
}) => {
  const t = UI_TEXT[lang];
  const tr = (en: string, te: string, hi: string) =>
    lang === 'en' ? en : lang === 'te' ? te : hi;

  // Strictly scope all data to the authenticated user (sender or receiver)
  const myAllRecords = useMemo(
    () =>
      requests.filter(
        (r) => r.senderId === currentUser.id || r.receiverId === currentUser.id
      ),
    [requests, currentUser.id]
  );

  const myReceived = useMemo(
    () => myAllRecords.filter((r) => r.receiverId === currentUser.id),
    [myAllRecords, currentUser.id]
  );

  const mySent = useMemo(
    () => myAllRecords.filter((r) => r.senderId === currentUser.id),
    [myAllRecords, currentUser.id]
  );

  const pendingReceivedCount = myReceived.filter((r) => r.status === 'Pending').length;
  const pendingSentCount = mySent.filter((r) => r.status === 'Pending').length;
  const unreadBadgeCount = pendingReceivedCount > 0 ? pendingReceivedCount : pendingSentCount;

  const [bellOpen, setBellOpen] = useState(false);
  const bellWrapperRef = useRef<HTMLDivElement | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const [filterTab, setFilterTab] = useState<OrderFilterTab>('all');
  const [expandedChatOrderId, setExpandedChatOrderId] = useState<string | null>(
    highlightedOrderId || null
  );
  const [trackedOrderId, setTrackedOrderId] = useState<string | null>(
    highlightedOrderId || null
  );
  const [chatDrafts, setChatDrafts] = useState<Record<string, string>>({});
  const [sendingChatId, setSendingChatId] = useState<string | null>(null);

  // Payment / Advance / Cancel / Rating / Dispute states (reusing existing logic)
  const [payOrderTarget, setPayOrderTarget] = useState<TradeRequest | null>(null);
  const [payMethod, setPayMethod] = useState<PaymentReceipt['method']>('UPI (Sandbox)');
  const [paying, setPaying] = useState(false);

  const [advanceOrderTarget, setAdvanceOrderTarget] = useState<TradeRequest | null>(null);
  const [advancePercent, setAdvancePercent] = useState<number>(25);
  const [advanceMethod, setAdvanceMethod] = useState<PaymentReceipt['method']>('UPI (Sandbox)');
  const [payingAdvance, setPayingAdvance] = useState(false);

  const [cancelConfirmOrderId, setCancelConfirmOrderId] = useState<string | null>(null);

  const [ratingOrderId, setRatingOrderId] = useState<string | null>(null);
  const [ratingStars, setRatingStars] = useState<number>(5);
  const [ratingComment, setRatingComment] = useState<string>('');

  const [disputeOrderId, setDisputeOrderId] = useState<string | null>(null);
  const [disputeReason, setDisputeReason] = useState<string>('Weight or quality discrepancy');
  const [disputeDesc, setDisputeDesc] = useState<string>('');
  const [disputeEvidenceUrl, setDisputeEvidenceUrl] = useState<string>('');

  // Close notification dropdown on outside click or Escape
  useEffect(() => {
    if (!bellOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (bellWrapperRef.current && !bellWrapperRef.current.contains(e.target as Node)) {
        setBellOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setBellOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      window.removeEventListener('keydown', handleKey);
    };
  }, [bellOpen]);

  const jumpToOrder = (orderId: string, openChat = false) => {
    setFilterTab('all');
    setBellOpen(false);
    setTrackedOrderId(orderId);
    if (openChat) {
      setExpandedChatOrderId(orderId);
    }
    window.setTimeout(() => {
      const el = document.getElementById(`trade-order-card-${orderId}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  useEffect(() => {
    if (highlightedOrderId && myAllRecords.some((r) => r.id === highlightedOrderId)) {
      jumpToOrder(highlightedOrderId, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [highlightedOrderId]);

  const filteredOrders = useMemo(() => {
    const list = myAllRecords.filter((r) => {
      if (filterTab === 'active') {
        return r.status === 'Accepted' || r.status === 'Picked Up' || r.status === 'Delivered';
      }
      if (filterTab === 'completed') return r.status === 'Paid';
      if (filterTab === 'pending') return r.status === 'Pending';
      if (filterTab === 'closed') return r.status === 'Cancelled' || r.status === 'Rejected';
      return true;
    });
    // Sort active & pending first, preserving recency
    const weight = (s: RequestStatus) => {
      if (s === 'Accepted' || s === 'Picked Up' || s === 'Delivered') return 0;
      if (s === 'Pending') return 1;
      if (s === 'Paid') return 2;
      return 3;
    };
    return [...list].sort((a, b) => weight(a.status) - weight(b.status));
  }, [myAllRecords, filterTab]);

  const handleManualRefresh = async () => {
    if (!onRefresh || refreshing) return;
    setRefreshing(true);
    try {
      await onRefresh();
    } finally {
      setRefreshing(false);
    }
  };

  const renderStatusPill = (status: RequestStatus) => {
    if (status === 'Paid') {
      return (
        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-100 text-[#0F3D2A] border border-emerald-200">
          {tr('Paid', 'చెల్లింపు పూర్తయింది', 'भुगतान पूर्ण')}
        </span>
      );
    }
    if (status === 'Delivered') {
      return (
        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-[#EEF6F1] text-[#156042] border border-[#B7D7C4]">
          {tr('Delivered', 'డెలివరీ పూర్తయింది', 'डिलीवरी पूर्ण')}
        </span>
      );
    }
    if (status === 'Picked Up') {
      return (
        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-sky-50 text-sky-900 border border-sky-200">
          {tr('Picked Up', 'పికప్ పూర్తయింది', 'पिकअप हो गया')}
        </span>
      );
    }
    if (status === 'Accepted') {
      return (
        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-50 text-[#0F3D2A] border border-amber-300">
          {t.statusAccepted}
        </span>
      );
    }
    if (status === 'Rejected') {
      return (
        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-red-50 text-[#B4342A] border border-red-200">
          {t.statusRejected}
        </span>
      );
    }
    if (status === 'Cancelled') {
      return (
        <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-[#F1EDE2] text-[#627067] border border-[#DFD7C2]">
          {t.statusCancelled}
        </span>
      );
    }
    return (
      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-100 text-[#9A4E12] border border-amber-300">
        {t.statusPending}
      </span>
    );
  };

  const getOrderPriceBounds = (req: TradeRequest) => {
    const pricing = getVarietyQualityPricing(req.cropName, req.variety, req.quality, markets);
    const isAboveMax = req.offeredPricePerKg > pricing.maxAllowedPricePerKg;
    const isBelowMin = Boolean(req.lowOfferWarning) || req.offeredPricePerKg < pricing.minFairPricePerKg;
    return { pricing, isAboveMax, isBelowMin };
  };

  const downloadReceipt = (receipt: PaymentReceipt) => {
    const lines = [
      receipt.type === 'advance'
        ? 'RYTHUMITRA ADVANCE PAYMENT RECEIPT (SANDBOX)'
        : 'RYTHUMITRA FINAL PAYMENT RECEIPT (SANDBOX)',
      '====================================',
      `Receipt ID       : ${receipt.receiptId}`,
      `Type             : ${receipt.type === 'advance' ? 'ADVANCE PAYMENT' : 'FINAL SETTLEMENT'}`,
      `Razorpay Order   : ${receipt.razorpayOrderId}`,
      `Razorpay Payment : ${receipt.razorpayPaymentId}`,
      `Mode             : ${receipt.mode.toUpperCase()}`,
      `Payment Method   : ${receipt.method}`,
      `Paid At          : ${receipt.paidAt}`,
      `Crop             : ${receipt.cropName}`,
      `Quantity         : ${receipt.quantityKg} kg`,
    ];
    if (receipt.totalOrderAmountInr !== undefined) {
      lines.push(`Order Total      : INR ${receipt.totalOrderAmountInr}`);
    }
    if (receipt.type === 'advance' && receipt.advancePercent !== undefined) {
      lines.push(`Advance Percent  : ${receipt.advancePercent}%`);
    }
    if (receipt.advanceDeductedInr && receipt.advanceDeductedInr > 0) {
      lines.push(`Advance Deducted : - INR ${receipt.advanceDeductedInr}`);
    }
    lines.push(
      `Amount Paid Now  : INR ${receipt.amountInr}`,
      `Buyer            : ${receipt.buyerName}`,
      `Farmer           : ${receipt.farmerName}`,
      '===================================='
    );
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${receipt.receiptId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleChatSubmit = async (e: React.FormEvent, req: TradeRequest) => {
    e.preventDefault();
    // Enforce order ownership before sending
    if (req.senderId !== currentUser.id && req.receiverId !== currentUser.id) return;
    const text = (chatDrafts[req.id] || '').trim();
    if (!text) return;
    setSendingChatId(req.id);
    try {
      await onSendMessage(req.id, text);
      setChatDrafts((prev) => ({ ...prev, [req.id]: '' }));
    } finally {
      setSendingChatId(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* TRADE PAGE HEADER with Notification Bell in top-right */}
      <div className="rm-card rounded-2xl p-4 sm:p-6 flex items-center justify-between gap-4 relative z-20">
        <div className="min-w-0">
          <h2 className="text-xl sm:text-2xl font-bold text-[#17231C] font-display flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#0F3D2A] text-amber-300 flex items-center justify-center shrink-0">
              <Package className="w-5 h-5" aria-hidden="true" />
            </span>
            <span>{tr('Trade', 'వ్యాపారం', 'व्यापार')}</span>
          </h2>
          <p className="text-xs text-[#5A675E] mt-1">
            {tr(
              'Requests, live order tracking, order chat, and payments in one unified workspace.',
              'అభ్యర్థనలు, ఆర్డర్ ట్రాకింగ్, చాట్ మరియు చెల్లింపులు అన్నీ ఒకే చోట.',
              'अनुरोध, लाइव ऑर्डर ट्रैकिंग, चैट और भुगतान एक ही स्थान पर।'
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {onRefresh && (
            <button
              type="button"
              onClick={handleManualRefresh}
              aria-label={tr('Refresh orders', 'ఆర్డర్లను రిఫ్రెష్ చేయండి', 'ऑर्डर ताज़ा करें')}
              disabled={refreshing}
              className="w-10 h-10 rounded-xl border border-[#DFD7C2] bg-[#FAF8F3] hover:bg-[#F1EDE2] text-[#0F3D2A] flex items-center justify-center transition-colors cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>
          )}

          {/* Notification Bell + Dropdown Panel */}
          <div className="relative" ref={bellWrapperRef}>
            <button
              type="button"
              onClick={() => setBellOpen((prev) => !prev)}
              aria-expanded={bellOpen}
              aria-controls="trade-notifications-panel"
              aria-label={tr(
                `Requests notifications (${unreadBadgeCount} pending)`,
                `అభ్యర్థనల నోటిఫికేషన్లు (${unreadBadgeCount} పెండింగ్)`,
                `अनुरोध सूचनाएँ (${unreadBadgeCount} लंबित)`
              )}
              className={`relative w-11 h-11 rounded-xl border flex items-center justify-center transition-colors cursor-pointer ${
                bellOpen
                  ? 'bg-[#0F3D2A] text-white border-[#0F3D2A] shadow-sm'
                  : 'bg-[#FAF8F3] hover:bg-[#EEF6F1] text-[#0F3D2A] border-[#DFD7C2]'
              }`}
            >
              <Bell className="w-5 h-5" aria-hidden="true" />
              {unreadBadgeCount > 0 && (
                <span className="absolute -top-1.5 -right-1.5 min-w-[20px] h-5 px-1 rounded-full bg-[#C86D24] text-white text-[11px] font-bold font-mono flex items-center justify-center shadow-sm ring-2 ring-white">
                  {unreadBadgeCount}
                </span>
              )}
            </button>

            <AnimatePresence>
              {bellOpen && (
                <motion.div
                  id="trade-notifications-panel"
                  role="region"
                  aria-label={tr('Trade Requests Notifications', 'వ్యాపార అభ్యర్థనల నోటిఫికేషన్లు', 'व्यापार अनुरोध सूचनाएँ')}
                  initial={{ opacity: 0, y: 8, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 6, scale: 0.98 }}
                  transition={{ duration: 0.16 }}
                  className="fixed sm:absolute right-3 sm:right-0 top-[76px] sm:top-[52px] w-[min(94vw,420px)] max-h-[78vh] bg-white rounded-2xl border border-[#DFD7C2] shadow-2xl overflow-hidden flex flex-col z-50"
                >
                  <div className="px-4 py-3 border-b border-[#E4DEC9] bg-[#FAF8F3] flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Bell className="w-4 h-4 text-[#0F3D2A]" aria-hidden="true" />
                      <span className="text-sm font-bold text-[#17231C] font-display">
                        {tr('Requests & Notifications', 'అభ్యర్థనలు & నోటిఫికేషన్లు', 'अनुरोध एवं सूचनाएँ')}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setBellOpen(false)}
                      aria-label={tr('Close notifications', 'మూసివేయండి', 'बंद करें')}
                      className="p-1.5 rounded-lg hover:bg-[#EAE3D2] text-[#4A584F] cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="overflow-y-auto divide-y divide-[#E4DEC9] flex-1">
                    {/* Section 1: Received Requests */}
                    <section className="p-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#0F3D2A] flex items-center gap-1.5">
                          <Inbox className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.receivedRequests}</span>
                        </h3>
                        <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#EEF6F1] text-[#0F3D2A]">
                          {myReceived.length}
                        </span>
                      </div>

                      {myReceived.length === 0 ? (
                        <p className="text-xs text-[#5A675E] py-3 text-center bg-[#FAF8F3] rounded-xl border border-dashed border-[#DFD7C2]">
                          {tr(
                            'No received requests yet.',
                            'ప్రస్తుతం మీకు వచ్చిన అభ్యర్థనలు లేవు.',
                            'अभी कोई प्राप्त अनुरोध नहीं है।'
                          )}
                        </p>
                      ) : (
                        <div className="space-y-2.5">
                          {myReceived.map((req) => {
                            const { isAboveMax, isBelowMin } = getOrderPriceBounds(req);
                            return (
                              <div
                                key={`bell-rx-${req.id}`}
                                className="p-3 rounded-xl border border-[#E4DEC9] bg-[#FAF8F3] hover:bg-[#F3EFE4] transition-colors space-y-2"
                              >
                                <div className="flex items-start gap-2.5">
                                  <img
                                    src={getCropProductImage(req.cropName)}
                                    alt={translateCrop(req.cropName, lang)}
                                    className="w-11 h-11 rounded-lg object-cover border border-[#DFD7C2] shrink-0"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-xs font-bold text-[#17231C] truncate">
                                        {translateCrop(req.cropName, lang)} · {req.quantityKg.toLocaleString('en-IN')} kg
                                      </span>
                                      {renderStatusPill(req.status)}
                                    </div>
                                    <div className="text-[11px] text-[#4A584F] truncate">
                                      {translateLocation(req.senderName, lang)} ({translateRole(req.senderRole, lang)})
                                    </div>
                                    <div className="text-[11px] font-mono text-[#0F3D2A] font-semibold">
                                      ₹{req.offeredPricePerKg}/kg · {formatCurrency(req.quantityKg * req.offeredPricePerKg)}
                                    </div>
                                    {(isBelowMin || isAboveMax) && (
                                      <div className={`text-[10px] font-semibold mt-0.5 flex items-center gap-1 ${isBelowMin ? 'text-[#B4342A]' : 'text-amber-800'}`}>
                                        <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
                                        <span>
                                          {isBelowMin
                                            ? tr('Below fair market price', 'కనీస ధర కంటే తక్కువ', 'उचित भाव से कम')
                                            : tr('Above fair market maximum', 'గరిష్ట ధరను దాటింది', 'अधिकतम सीमा से ऊपर')}
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                  {req.status === 'Pending' && (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => onUpdateStatus(req.id, 'Accepted')}
                                        className="inline-flex items-center gap-1 h-8 px-2.5 text-[11px] font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-lg cursor-pointer"
                                      >
                                        <Check className="w-3 h-3" aria-hidden="true" />
                                        <span>{t.acceptBtn}</span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => onUpdateStatus(req.id, 'Rejected')}
                                        className="inline-flex items-center gap-1 h-8 px-2.5 text-[11px] font-semibold text-[#B4342A] bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer"
                                      >
                                        <X className="w-3 h-3" aria-hidden="true" />
                                        <span>{t.rejectBtn}</span>
                                      </button>
                                    </>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => jumpToOrder(req.id, false)}
                                    className="ml-auto text-[11px] font-semibold text-[#0F3D2A] hover:underline cursor-pointer"
                                  >
                                    {tr('View Order', 'ఆర్డర్ చూడండి', 'ऑर्डर देखें')} →
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </section>

                    {/* Section 2: Sent Requests */}
                    <section className="p-4 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-bold uppercase tracking-wider text-[#9A4E12] flex items-center gap-1.5">
                          <Send className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.sentRequests}</span>
                        </h3>
                        <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-100 text-[#9A4E12]">
                          {mySent.length}
                        </span>
                      </div>

                      {mySent.length === 0 ? (
                        <p className="text-xs text-[#5A675E] py-3 text-center bg-[#FAF8F3] rounded-xl border border-dashed border-[#DFD7C2]">
                          {tr(
                            'No sent requests yet.',
                            'ప్రస్తుతం మీరు పంపిన అభ్యర్థనలు లేవు.',
                            'अभी कोई भेजा गया अनुरोध नहीं है।'
                          )}
                        </p>
                      ) : (
                        <div className="space-y-2.5">
                          {mySent.map((req) => (
                            <div
                              key={`bell-tx-${req.id}`}
                              className="p-3 rounded-xl border border-[#E4DEC9] bg-[#FAF8F3] hover:bg-[#F3EFE4] transition-colors space-y-2"
                            >
                              <div className="flex items-start gap-2.5">
                                <img
                                  src={getCropProductImage(req.cropName)}
                                  alt={translateCrop(req.cropName, lang)}
                                  className="w-11 h-11 rounded-lg object-cover border border-[#DFD7C2] shrink-0"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-bold text-[#17231C] truncate">
                                      {translateCrop(req.cropName, lang)} · {req.quantityKg.toLocaleString('en-IN')} kg
                                    </span>
                                    {renderStatusPill(req.status)}
                                  </div>
                                  <div className="text-[11px] text-[#4A584F] truncate">
                                    {tr('To:', 'కు:', 'को:')} {translateLocation(req.receiverName, lang)} ({translateRole(req.receiverRole, lang)})
                                  </div>
                                  <div className="text-[11px] font-mono text-[#0F3D2A] font-semibold">
                                    ₹{req.offeredPricePerKg}/kg · {formatCurrency(req.quantityKg * req.offeredPricePerKg)}
                                  </div>
                                </div>
                              </div>

                              <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                {req.status === 'Pending' && (
                                  <button
                                    type="button"
                                    onClick={() => onUpdateStatus(req.id, 'Cancelled')}
                                    className="inline-flex items-center gap-1 h-8 px-2.5 text-[11px] font-semibold text-[#B4342A] bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer"
                                  >
                                    <Ban className="w-3 h-3" aria-hidden="true" />
                                    <span>{t.cancelBtn}</span>
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => jumpToOrder(req.id, false)}
                                  className="ml-auto text-[11px] font-semibold text-[#0F3D2A] hover:underline cursor-pointer"
                                >
                                  {tr('View Order', 'ఆర్డర్ చూడండి', 'ऑर्डर देखें')} →
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </section>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* SECTION B: MY ORDERS */}
      <section aria-labelledby="my-orders-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <h3
              id="my-orders-heading"
              className="text-lg font-bold text-[#17231C] font-display"
            >
              {tr('My Orders', 'నా ఆర్డర్లు', 'मेरे ऑर्डर')}
            </h3>
            <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-[#EEF6F1] text-[#0F3D2A] border border-[#C6DFCF]">
              {myAllRecords.length}
            </span>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F1EDE2] border border-[#DFD7C2] rounded-xl self-start">
            {(
              [
                { id: 'all', label: tr('All', 'అన్నీ', 'सभी') },
                { id: 'active', label: tr('Active', 'యాక్టివ్', 'सक्रिय') },
                { id: 'pending', label: tr('Pending', 'పెండింగ్', 'लंबित') },
                { id: 'completed', label: tr('Paid', 'పూర్తి', 'पूर्ण') },
                { id: 'closed', label: tr('Cancelled', 'రద్దు', 'रद्द') },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                  filterTab === tab.id
                    ? 'bg-[#0F3D2A] text-white shadow-xs'
                    : 'text-[#4A584F] hover:text-[#17231C]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Loading Skeleton */}
        {loading ? (
          <div className="grid grid-cols-1 gap-4">
            {[1, 2].map((n) => (
              <div key={n} className="rm-card rounded-2xl p-5 animate-pulse space-y-4">
                <div className="flex gap-4">
                  <div className="w-20 h-20 rounded-xl bg-[#E9E4D6]" />
                  <div className="flex-1 space-y-2.5 py-1">
                    <div className="h-4 w-48 bg-[#E9E4D6] rounded" />
                    <div className="h-3 w-64 bg-[#EFEBE0] rounded" />
                    <div className="h-3 w-36 bg-[#EFEBE0] rounded" />
                  </div>
                </div>
                <div className="h-16 bg-[#F3EFE4] rounded-xl" />
              </div>
            ))}
          </div>
        ) : filteredOrders.length === 0 ? (
          <div className="rm-card rounded-2xl p-10 text-center space-y-2">
            <Package className="w-10 h-10 text-[#9EA8A1] mx-auto" aria-hidden="true" />
            <h4 className="text-sm font-bold text-[#17231C]">
              {tr(
                'No orders found in this view',
                'ఈ విభాగంలో ఆర్డర్లు లేవు',
                'इस श्रेणी में कोई ऑर्डर नहीं मिला'
              )}
            </h4>
            <p className="text-xs text-[#5A675E] max-w-md mx-auto">
              {tr(
                'Check the notification bell above for incoming or sent requests, or create a new offer from Find Buyers / Find Farmers.',
                'వచ్చిన లేదా పంపిన అభ్యర్థనల కోసం పైన ఉన్న నోటిఫికేషన్ బెల్‌ను తనిఖీ చేయండి.',
                'आए या भेजे गए अनुरोधों के लिए ऊपर सूचना घंटी देखें, या नया प्रस्ताव भेजें।'
              )}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((req) => {
              const isReceived = req.receiverId === currentUser.id;
              const counterpartyName = isReceived ? req.senderName : req.receiverName;
              const counterpartyRole = isReceived ? req.senderRole : req.receiverRole;
              const counterpartyAddress = isReceived ? req.senderAddress : req.receiverAddress;
              const isBuyerInOrder =
                (req.senderRole === 'buyer' && req.senderId === currentUser.id) ||
                (req.receiverRole === 'buyer' && req.receiverId === currentUser.id);
              const isFarmerInOrder =
                (req.senderRole === 'farmer' && req.senderId === currentUser.id) ||
                (req.receiverRole === 'farmer' && req.receiverId === currentUser.id);
              const { pricing: orderPricing, isAboveMax, isBelowMin } = getOrderPriceBounds(req);
              const totalAmount = Math.round(req.quantityKg * req.offeredPricePerKg);
              const isChatOpen = expandedChatOrderId === req.id;
              const isTrackHighlighted = trackedOrderId === req.id;

              const speechSummary =
                lang === 'te'
                  ? `ఆర్డర్ ${req.id}. పంట ${translateCrop(req.cropName, 'te')}, ${req.quantityKg} కిలోలు, మొత్తం ${totalAmount} రూపాయలు. స్థితి ${req.status}.`
                  : lang === 'hi'
                  ? `ऑर्डर ${req.id}। फसल ${translateCrop(req.cropName, 'hi')}, ${req.quantityKg} किलोग्राम, कुल राशि ${totalAmount} रुपये। स्थिति ${req.status}।`
                  : `Order ${req.id} for ${req.quantityKg} kg ${req.cropName}, total ${totalAmount} rupees. Status is ${req.status}.`;

              return (
                <motion.article
                  id={`trade-order-card-${req.id}`}
                  key={req.id}
                  layout="position"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`rm-card rounded-2xl overflow-hidden transition-shadow ${
                    isTrackHighlighted ? 'ring-2 ring-[#0F3D2A]/40 shadow-md' : ''
                  }`}
                >
                  <div className="p-4 sm:p-6 space-y-4">
                    {/* Top Row: Product Image FIRST + Core Details + Amount */}
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="flex items-start gap-3.5 sm:gap-4 min-w-0 flex-1">
                        {/* Crop / Product Image */}
                        <img
                          src={getCropProductImage(req.cropName)}
                          alt={translateCrop(req.cropName, lang)}
                          className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl object-cover border border-[#DFD7C2] shadow-xs shrink-0"
                        />

                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-xs font-bold text-[#0F3D2A]">
                              {req.id}
                            </span>
                            {renderStatusPill(req.status)}
                            <span className="text-[11px] font-mono text-[#6D7771]">
                              {req.dateOfRequest}
                            </span>
                          </div>

                          <h4 className="text-base sm:text-lg font-bold text-[#17231C] font-display leading-snug">
                            {translateCrop(req.cropName, lang)}
                            {req.variety ? (
                              <span className="text-[#0F3D2A] font-semibold">
                                {' '}· {translateVariety(req.variety, lang)}
                              </span>
                            ) : null}
                          </h4>

                          <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 text-xs text-[#36443B]">
                            <span className="font-mono font-semibold tabular-nums">
                              {req.quantityKg.toLocaleString('en-IN')} kg
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>{translateGrade(req.quality, lang)}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono">₹{req.offeredPricePerKg}/kg</span>
                          </div>

                          <div className="text-xs text-[#36443B] pt-0.5">
                            <span className="font-semibold">
                              {counterpartyRole === 'buyer'
                                ? tr('Buyer:', 'కొనుగోలుదారు:', 'खरीदार:')
                                : tr('Farmer:', 'రైతు:', 'किसान:')}{' '}
                            </span>
                            {translateLocation(counterpartyName, lang)}
                          </div>
                          <div className="text-[11px] text-[#5A675E]">
                            {formatFullAddress(counterpartyAddress, lang)}
                          </div>

                          {onViewLocation && (
                            <button
                              type="button"
                              onClick={() => {
                                const addrParts = [
                                  counterpartyAddress.villageOrTown,
                                  counterpartyAddress.streetName,
                                  counterpartyAddress.city,
                                  counterpartyAddress.district,
                                  counterpartyAddress.state,
                                  counterpartyAddress.pinCode,
                                  'India',
                                ].filter(Boolean);
                                onViewLocation({
                                  id: `req-${req.id}-${counterpartyRole}`,
                                  kind: counterpartyRole === 'buyer' ? 'buyer' : 'farmer',
                                  name: translateLocation(counterpartyName, lang),
                                  subtitle: `${translateRole(counterpartyRole, lang)} · ${req.id}`,
                                  addressQuery: addrParts.join(', '),
                                  displayAddress: formatFullAddress(counterpartyAddress, lang),
                                  metaText: `${translateCrop(req.cropName, lang)} · ${req.quantityKg.toLocaleString('en-IN')} kg`,
                                });
                              }}
                              className="mt-1 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#0F3D2A] bg-[#EEF6F1] hover:bg-[#DCECE2] border border-[#C6DFCF] rounded-lg transition-colors cursor-pointer"
                            >
                              <MapPin className="w-3 h-3" aria-hidden="true" />
                              <span>{tr('View on Map', 'మ్యాప్‌లో చూడండి', 'मैप पर देखें')}</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Order Amount + Prominent Track Order + Chat */}
                      <div className="flex flex-col sm:flex-row md:flex-col items-start sm:items-center md:items-end justify-between gap-3 md:min-w-[200px] shrink-0">
                        <div className="text-left md:text-right">
                          <div className="text-[11px] uppercase tracking-wider text-[#5A675E] font-semibold">
                            {tr('Order Amount', 'ఆర్డర్ మొత్తం', 'ऑर्डर राशि')}
                          </div>
                          <div className="text-xl font-bold font-mono tabular-nums text-[#0F3D2A]">
                            {formatCurrency(totalAmount)}
                          </div>
                          {req.advanceReceipt && (
                            <div className="text-[11px] font-semibold text-[#156042]">
                              {tr('Advance paid:', 'అడ్వాన్స్ చెల్లింపు:', 'अग्रिम भुगतान:')}{' '}
                              {formatCurrency(req.advanceReceipt.amountInr)}
                            </div>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <SpeakButton lang={lang} text={speechSummary} />
                          <button
                            type="button"
                            onClick={() =>
                              setTrackedOrderId((prev) => (prev === req.id ? null : req.id))
                            }
                            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-lg transition-colors whitespace-nowrap cursor-pointer shadow-xs"
                          >
                            <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{tr('Track Order', 'ఆర్డర్ ట్రాక్', 'ऑर्डर ट्रैक')}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              setExpandedChatOrderId((prev) => (prev === req.id ? null : req.id))
                            }
                            aria-expanded={isChatOpen}
                            className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 text-xs font-semibold rounded-lg border transition-colors whitespace-nowrap cursor-pointer ${
                              isChatOpen
                                ? 'bg-[#C86D24] text-white border-[#C86D24]'
                                : 'bg-[#EEF6F1] hover:bg-[#DCECE2] text-[#0F3D2A] border-[#C6DFCF]'
                            }`}
                          >
                            <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{tr('Chat', 'చాట్', 'चैट')}</span>
                            <span
                              className={`font-mono text-[10px] px-1.5 py-0.5 rounded-full ${
                                isChatOpen ? 'bg-white/25 text-white' : 'bg-white text-[#0F3D2A]'
                              }`}
                            >
                              {req.messages.length}
                            </span>
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Price crossing warnings */}
                    {isBelowMin && (
                      <div
                        role="alert"
                        className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900 flex items-center gap-2 font-semibold"
                      >
                        <AlertTriangle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
                        <span>
                          {tr(
                            `Low Offer Warning: ₹${req.offeredPricePerKg}/kg is below the fair market minimum (₹${orderPricing.minFairPricePerKg}/kg).`,
                            `తక్కువ ధర హెచ్చరిక: ₹${req.offeredPricePerKg}/కిలో సమీప మార్కెట్ల కనీస ధర (₹${orderPricing.minFairPricePerKg}/కిలో) కంటే తక్కువగా ఉంది.`,
                            `कम बोली चेतावनी: ₹${req.offeredPricePerKg}/किग्रा नजदीकी मंडी न्यूनतम (₹${orderPricing.minFairPricePerKg}/किग्रा) से कम है।`
                          )}
                        </span>
                      </div>
                    )}
                    {!isBelowMin && isAboveMax && (
                      <div
                        role="alert"
                        className="p-3 rounded-lg bg-amber-50 border border-amber-300 text-xs text-amber-950 flex items-center gap-2 font-semibold"
                      >
                        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                        <span>
                          {tr(
                            `Price Warning: ₹${req.offeredPricePerKg}/kg crosses above the fair market maximum (₹${orderPricing.maxAllowedPricePerKg}/kg).`,
                            `అధిక ధర హెచ్చరిక: ₹${req.offeredPricePerKg}/కిలో మార్కెట్ గరిష్ట ధర (₹${orderPricing.maxAllowedPricePerKg}/కిలో) ను దాటింది.`,
                            `अधिक भाव चेतावनी: ₹${req.offeredPricePerKg}/किग्रा मंडी अधिकतम (₹${orderPricing.maxAllowedPricePerKg}/किग्रा) को पार कर गया है।`
                          )}
                        </span>
                      </div>
                    )}

                    {/* 4-Stage Horizontal Order Tracking Timeline */}
                    <OrderTrackingTimeline req={req} lang={lang} />

                    {/* Receipts */}
                    {req.advanceReceipt && (
                      <div
                        className={`p-3 rounded-xl border text-xs flex flex-wrap items-center justify-between gap-2 ${
                          req.status === 'Cancelled'
                            ? 'bg-amber-50 border-amber-200'
                            : 'bg-[#EEF6F1] border-[#B7D7C4]'
                        }`}
                      >
                        <div className="flex items-center gap-2 text-[#0F3D2A] font-semibold">
                          <Wallet className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>
                            {tr('Advance Receipt', 'అడ్వాన్స్ రసీదు', 'अग्रिम रसीद')} · {req.advanceReceipt.receiptId} ·{' '}
                            {formatCurrency(req.advanceReceipt.amountInr)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => downloadReceipt(req.advanceReceipt!)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3D2A] hover:underline cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{tr('Download', 'డౌన్‌లోడ్', 'डाउनलोड')}</span>
                        </button>
                      </div>
                    )}
                    {req.paymentReceipt && (
                      <div className="p-3 rounded-xl bg-white border border-[#B7D7C4] text-xs flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2 text-[#0F3D2A] font-semibold">
                          <Receipt className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>
                            {tr('Final Receipt', 'తుది రసీదు', 'अंतिम रसीद')} · {req.paymentReceipt.receiptId} ·{' '}
                            {formatCurrency(req.paymentReceipt.amountInr)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => downloadReceipt(req.paymentReceipt!)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3D2A] hover:underline cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{tr('Download Receipt', 'రసీదు డౌన్‌లోడ్', 'रसीद डाउनलोड')}</span>
                        </button>
                      </div>
                    )}

                    {/* Action Controls */}
                    <div className="pt-2 border-t border-[#E4DEC9] flex flex-wrap items-center gap-2">
                      {req.status === 'Pending' && isReceived && (
                        <>
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(req.id, 'Accepted')}
                            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-lg cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.acceptBtn}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(req.id, 'Rejected')}
                            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 text-xs font-semibold text-[#B4342A] bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.rejectBtn}</span>
                          </button>
                        </>
                      )}

                      {req.status === 'Pending' && !isReceived && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(req.id, 'Cancelled')}
                          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 text-xs font-semibold text-[#B4342A] bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer"
                        >
                          <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{t.cancelBtn}</span>
                        </button>
                      )}

                      {(req.status === 'Accepted' || req.status === 'Picked Up') &&
                        isBuyerInOrder &&
                        !req.advanceReceipt && (
                          <button
                            type="button"
                            onClick={() => {
                              setAdvanceOrderTarget(req);
                              setAdvancePercent(25);
                            }}
                            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 text-xs font-semibold text-[#0F3D2A] bg-amber-300 hover:bg-amber-200 rounded-lg cursor-pointer"
                          >
                            <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{tr('Pay Advance', 'అడ్వాన్స్ చెల్లించండి', 'अग्रिम भुगतान करें')}</span>
                          </button>
                        )}

                      {req.status === 'Accepted' && isFarmerInOrder && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(req.id, 'Picked Up')}
                          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-lg cursor-pointer"
                        >
                          <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{tr('Mark Picked Up', 'పికప్ పూర్తయింది', 'पिकअप चिह्नित करें')}</span>
                        </button>
                      )}

                      {req.status === 'Picked Up' && isFarmerInOrder && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(req.id, 'Delivered')}
                          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-lg cursor-pointer"
                        >
                          <PackageCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{tr('Mark Delivered', 'డెలివరీ పూర్తయింది', 'डिलीवरी पूर्ण')}</span>
                        </button>
                      )}

                      {req.status === 'Delivered' && isBuyerInOrder && (
                        <button
                          type="button"
                          onClick={() => setPayOrderTarget(req)}
                          className="inline-flex items-center gap-1.5 min-h-[38px] px-4 text-xs font-semibold text-[#0F3D2A] bg-amber-300 hover:bg-amber-200 rounded-lg cursor-pointer"
                        >
                          <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {req.advanceReceipt
                              ? `${tr('Pay Balance', 'మిగిలిన మొత్తం', 'शेष भुगतान')} (${formatCurrency(
                                  Math.max(0, totalAmount - req.advanceReceipt.amountInr)
                                )})`
                              : tr('Pay Now (Sandbox)', 'చెల్లింపు చేయండి', 'भुगतान करें')}
                          </span>
                        </button>
                      )}

                      {(req.status === 'Accepted' ||
                        req.status === 'Picked Up' ||
                        req.status === 'Delivered') && (
                        <button
                          type="button"
                          onClick={() => setCancelConfirmOrderId(req.id)}
                          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 text-xs font-semibold text-[#B4342A] bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer"
                        >
                          <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{tr('Cancel Order', 'ఆర్డర్ రద్దు', 'ऑर्डर रद्द करें')}</span>
                        </button>
                      )}

                      {(req.status === 'Delivered' || req.status === 'Paid') &&
                        isFarmerInOrder &&
                        !req.rating && (
                          <button
                            type="button"
                            onClick={() => setRatingOrderId(req.id)}
                            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 text-xs font-semibold text-[#0F3D2A] bg-[#E3EFE8] hover:bg-[#D4E7DC] rounded-lg cursor-pointer"
                          >
                            <Star className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{tr('Rate Buyer', 'రేటింగ్ ఇవ్వండి', 'खरीदार रेट करें')}</span>
                          </button>
                        )}

                      {req.rating && (
                        <span className="text-xs font-mono font-bold text-[#C86D24]">
                          Rated {req.rating.stars}★
                        </span>
                      )}

                      {(req.status === 'Delivered' || req.status === 'Paid') && !req.disputeId && (
                        <button
                          type="button"
                          onClick={() => setDisputeOrderId(req.id)}
                          className="inline-flex items-center gap-1.5 min-h-[38px] px-3 text-xs font-semibold text-[#B4342A] bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>{tr('Raise Dispute', 'వివాదం నమోదు', 'विवाद दर्ज करें')}</span>
                        </button>
                      )}

                      {req.disputeId && (
                        <span className="text-xs font-mono font-semibold text-[#B4342A]">
                          Dispute: {req.disputeId}
                        </span>
                      )}
                    </div>

                    {/* Inline Cancel Confirmation */}
                    {cancelConfirmOrderId === req.id && (
                      <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 space-y-2 text-xs">
                        <div className="font-bold text-[#B4342A]">
                          {tr(
                            `Confirm cancelling order ${req.id} before final payment?`,
                            `ఆర్డర్ ${req.id} ను రద్దు చేయాలనుకుంటున్నారా?`,
                            `क्या आप ऑर्डर ${req.id} रद्द करना चाहते हैं?`
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateStatus(req.id, 'Cancelled');
                              setCancelConfirmOrderId(null);
                            }}
                            className="h-9 px-3.5 font-semibold text-white bg-[#B4342A] hover:bg-[#96281F] rounded-lg cursor-pointer"
                          >
                            {tr('Yes, Cancel', 'అవును, రద్దు చేయండి', 'हाँ, रद्द करें')}
                          </button>
                          <button
                            type="button"
                            onClick={() => setCancelConfirmOrderId(null)}
                            className="h-9 px-3 font-semibold bg-white border border-[#E4DEC9] rounded-lg cursor-pointer"
                          >
                            {tr('Keep Order', 'వద్దు, ఉంచండి', 'जारी रखें')}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Inline Rating Box */}
                    {ratingOrderId === req.id && (
                      <div className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9] space-y-2.5 text-xs">
                        <div className="flex items-center gap-2 font-bold">
                          <span>{tr('Rate Buyer:', 'రేటింగ్ ఎంచుకోండి:', 'रेटिंग चुनें:')}</span>
                          <select
                            aria-label="Star rating"
                            value={ratingStars}
                            onChange={(e) => setRatingStars(Number(e.target.value))}
                            className="h-9 px-2 rm-input rounded-lg font-mono"
                          >
                            <option value={5}>5 ★</option>
                            <option value={4}>4 ★</option>
                            <option value={3}>3 ★</option>
                            <option value={2}>2 ★</option>
                            <option value={1}>1 ★</option>
                          </select>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={ratingComment}
                            onChange={(e) => setRatingComment(e.target.value)}
                            placeholder={tr('Short review...', 'చిన్న సమీక్ష...', 'संक्षिप्त समीक्षा...')}
                            className="flex-1 h-9 px-3 rm-input rounded-lg bg-white"
                          />
                          <button
                            type="button"
                            onClick={async () => {
                              await onRateOrder(req.id, ratingStars, ratingComment);
                              setRatingOrderId(null);
                              setRatingComment('');
                            }}
                            className="h-9 px-3.5 font-semibold text-white bg-[#0F3D2A] rounded-lg cursor-pointer"
                          >
                            {tr('Submit', 'సబ్మిట్', 'सबमिट')}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Inline Dispute Box */}
                    {disputeOrderId === req.id && (
                      <div className="p-3.5 rounded-xl bg-white border border-red-200 space-y-2.5 text-xs">
                        <div className="font-bold text-[#B4342A]">
                          {tr('Raise Order Dispute (within 48h)', 'వివాదం నమోదు (48గం లోపు)', 'विवाद दर्ज करें (48 घंटे)')}
                        </div>
                        <input
                          type="text"
                          value={disputeReason}
                          onChange={(e) => setDisputeReason(e.target.value)}
                          placeholder="Reason"
                          className="w-full h-9 px-3 rm-input rounded-lg"
                        />
                        <textarea
                          value={disputeDesc}
                          onChange={(e) => setDisputeDesc(e.target.value)}
                          placeholder={tr('Describe the issue clearly...', 'సమస్యను వివరించండి...', 'समस्या का विवरण लिखें...')}
                          rows={2}
                          className="w-full p-2.5 rm-input rounded-lg"
                        />
                        <input
                          type="url"
                          value={disputeEvidenceUrl}
                          onChange={(e) => setDisputeEvidenceUrl(e.target.value)}
                          placeholder="Optional evidence URL (https://...)"
                          className="w-full h-9 px-3 rm-input rounded-lg"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={async () => {
                              if (!disputeDesc.trim()) return;
                              await onRaiseDispute(
                                req.id,
                                disputeReason,
                                disputeDesc,
                                disputeEvidenceUrl.trim() || undefined
                              );
                              setDisputeOrderId(null);
                              setDisputeDesc('');
                              setDisputeEvidenceUrl('');
                            }}
                            className="h-9 px-3.5 font-semibold text-white bg-[#B4342A] rounded-lg cursor-pointer"
                          >
                            {tr('Submit Dispute', 'నమోదు చేయండి', 'विवाद भेजें')}
                          </button>
                          <button
                            type="button"
                            onClick={() => setDisputeOrderId(null)}
                            className="h-9 px-3 font-semibold bg-[#F1EDE2] rounded-lg cursor-pointer"
                          >
                            {tr('Cancel', 'రద్దు', 'रद्द करें')}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Per-Order Scoped Inline Chat Drawer */}
                  <AnimatePresence initial={false}>
                    {isChatOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="border-t border-[#E4DEC9] bg-[#F7F4EE] overflow-hidden"
                      >
                        <div className="p-4 sm:p-5 space-y-3">
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 text-xs font-bold text-[#0F3D2A]">
                              <MessageSquare className="w-4 h-4" aria-hidden="true" />
                              <span>
                                {tr('Order Chat', 'ఆర్డర్ చాట్', 'ऑर्डर चैट')} · {req.id} ·{' '}
                                {translateLocation(counterpartyName, lang)}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => setExpandedChatOrderId(null)}
                              aria-label={tr('Close chat', 'చాట్ మూసివేయండి', 'चैट बंद करें')}
                              className="p-1 rounded-lg hover:bg-[#E7E1D1] text-[#4A584F] cursor-pointer"
                            >
                              <X className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="max-h-64 overflow-y-auto space-y-2.5 pr-1">
                            {req.messages.length === 0 ? (
                              <p className="text-xs text-[#5A675E] text-center py-5">
                                {tr(
                                  'No messages for this order yet. Start the conversation below.',
                                  'ఈ ఆర్డర్‌కు ఇంకా సందేశాలు లేవు. క్రింద సందేశం పంపండి.',
                                  'इस ऑर्डर के लिए अभी कोई संदेश नहीं है। नीचे संदेश लिखें।'
                                )}
                              </p>
                            ) : (
                              req.messages.map((msg) => {
                                const isMine = msg.senderId === currentUser.id;
                                return (
                                  <div
                                    key={msg.id}
                                    className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                                  >
                                    <div className="text-[10px] text-[#5A675E] mb-0.5">
                                      {translateLocation(msg.senderName, lang)} · {msg.timestamp}
                                    </div>
                                    <div
                                      className={`max-w-[85%] rounded-xl px-3.5 py-2 text-xs leading-relaxed ${
                                        isMine
                                          ? 'bg-[#0F3D2A] text-white'
                                          : 'bg-white text-[#17231C] border border-[#E4DEC9]'
                                      }`}
                                    >
                                      {msg.text}
                                    </div>
                                  </div>
                                );
                              })
                            )}
                          </div>

                          <form
                            onSubmit={(e) => handleChatSubmit(e, req)}
                            className="flex items-center gap-2"
                          >
                            <input
                              type="text"
                              aria-label={`Message for order ${req.id}`}
                              value={chatDrafts[req.id] || ''}
                              onChange={(e) =>
                                setChatDrafts((prev) => ({ ...prev, [req.id]: e.target.value }))
                              }
                              placeholder={tr(
                                'Write a message about this order...',
                                'ఈ ఆర్డర్ గురించి సందేశం రాయండి...',
                                'इस ऑर्डर के बारे में संदेश लिखें...'
                              )}
                              className="flex-1 h-10 px-3.5 text-xs rm-input rounded-lg bg-white min-w-0"
                            />
                            <button
                              type="submit"
                              disabled={sendingChatId === req.id || !(chatDrafts[req.id] || '').trim()}
                              className="inline-flex items-center gap-1.5 h-10 px-4 text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-lg whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                            >
                              <Send className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>{tr('Send', 'పంపు', 'भेजें')}</span>
                            </button>
                          </form>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.article>
              );
            })}
          </div>
        )}
      </section>

      {/* Advance Payment Modal */}
      {advanceOrderTarget && (() => {
        const totalInr = Math.round(
          advanceOrderTarget.quantityKg * advanceOrderTarget.offeredPricePerKg
        );
        const advInr = Math.round((totalInr * advancePercent) / 100);
        const balInr = Math.max(0, totalInr - advInr);
        const payeeName =
          advanceOrderTarget.senderRole === 'farmer'
            ? advanceOrderTarget.senderName
            : advanceOrderTarget.receiverName;

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Pay Advance to Farmer"
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <div className="bg-white rounded-2xl border border-[#E4DEC9] max-w-md w-full p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-[#E4DEC9] pb-3">
                <div>
                  <div className="text-xs font-mono font-bold text-[#0F3D2A]">
                    {tr('ADVANCE TO FARMER · SANDBOX', 'అడ్వాన్స్ చెల్లింపు · శాండ్‌బాక్స్', 'अग्रिम भुगतान · सैंडबॉक्स')}
                  </div>
                  <h3 className="text-lg font-bold text-[#17231C] font-display">
                    {tr('Pay Advance to Farmer', 'రైతుకు అడ్వాన్స్ చెల్లించండి', 'किसान को अग्रिम राशि दें')}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setAdvanceOrderTarget(null)}
                  aria-label="Close advance modal"
                  className="p-2 rounded-lg hover:bg-[#F1EDE2] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9] text-xs space-y-1.5">
                <div className="font-bold text-[#17231C]">
                  {advanceOrderTarget.id} · {translateCrop(advanceOrderTarget.cropName, lang)} ·{' '}
                  {advanceOrderTarget.quantityKg} kg
                </div>
                <div className="flex justify-between text-[#4A584F]">
                  <span>{tr('Order Total', 'మొత్తం ఆర్డర్ విలువ', 'कुल ऑर्डर राशि')}</span>
                  <span className="font-mono">{formatCurrency(totalInr)}</span>
                </div>
                <div className="flex justify-between font-bold text-[#0F3D2A] text-sm pt-1 border-t border-[#E4DEC9]">
                  <span>
                    {tr(`Advance Now (${advancePercent}%)`, `ఇప్పుడు అడ్వాన్స్ (${advancePercent}%)`, `अभी अग्रिम (${advancePercent}%)`)}
                  </span>
                  <span className="font-mono">{formatCurrency(advInr)}</span>
                </div>
                <div className="flex justify-between text-[#5A675E]">
                  <span>{tr('Balance on Delivery', 'డెలివరీపై మిగిలినది', 'डिलीवरी पर शेष')}</span>
                  <span className="font-mono">{formatCurrency(balInr)}</span>
                </div>
                <div className="text-[#5A675E] pt-1">
                  {tr('Payee:', 'రైతు:', 'किसान:')} {payeeName}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                {[20, 25, 30].map((pct) => (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setAdvancePercent(pct)}
                    className={`h-10 rounded-lg text-xs font-bold font-mono border cursor-pointer transition-colors ${
                      advancePercent === pct
                        ? 'bg-[#0F3D2A] text-white border-[#0F3D2A]'
                        : 'bg-[#FAF8F3] text-[#36443B] border-[#E4DEC9] hover:bg-[#F1EDE2]'
                    }`}
                  >
                    {pct}%
                  </button>
                ))}
              </div>

              <div>
                <label htmlFor="trade-advance-method" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                  {tr('Payment Method', 'చెల్లింపు విధానం', 'भुगतान माध्यम')}
                </label>
                <select
                  id="trade-advance-method"
                  value={advanceMethod}
                  onChange={(e) => setAdvanceMethod(e.target.value as PaymentReceipt['method'])}
                  className="w-full h-11 px-3 text-xs rm-input rounded-lg"
                >
                  <option value="UPI (Sandbox)">UPI (success@razorpay)</option>
                  <option value="NetBanking (Sandbox)">NetBanking (Test Bank)</option>
                  <option value="Card (Sandbox)">Card (Test Visa 4111)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAdvanceOrderTarget(null)}
                  className="h-10 px-4 text-xs font-semibold rounded-lg bg-[#F1EDE2] cursor-pointer"
                >
                  {tr('Cancel', 'రద్దు', 'रद्द करें')}
                </button>
                <button
                  type="button"
                  disabled={payingAdvance}
                  onClick={async () => {
                    setPayingAdvance(true);
                    try {
                      await onPayAdvance(advanceOrderTarget.id, advanceMethod, advancePercent);
                      setAdvanceOrderTarget(null);
                    } finally {
                      setPayingAdvance(false);
                    }
                  }}
                  className="h-10 px-4 text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-lg cursor-pointer"
                >
                  {payingAdvance ? 'Processing...' : `Pay Advance ${formatCurrency(advInr)}`}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Razorpay Sandbox Final Balance Checkout Modal */}
      {payOrderTarget && (() => {
        const totalInr = Math.round(payOrderTarget.quantityKg * payOrderTarget.offeredPricePerKg);
        const advancePaid = payOrderTarget.advanceReceipt?.amountInr || 0;
        const balanceDue = Math.max(0, totalInr - advancePaid);

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Razorpay Sandbox Checkout"
            className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <div className="bg-white rounded-2xl border border-[#E4DEC9] max-w-md w-full p-6 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-[#E4DEC9] pb-3">
                <div>
                  <div className="text-xs font-mono font-bold text-[#C86D24]">
                    RAZORPAY TEST MODE · SANDBOX
                  </div>
                  <h3 className="text-lg font-bold text-[#17231C] font-display">
                    {advancePaid > 0 ? 'Pay Final Balance' : 'Complete Sandbox Payment'}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setPayOrderTarget(null)}
                  aria-label="Close payment modal"
                  className="p-2 rounded-lg hover:bg-[#F1EDE2] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9] text-xs space-y-1.5">
                <div className="font-bold text-[#17231C]">
                  Order {payOrderTarget.id} · {translateCrop(payOrderTarget.cropName, lang)} ({payOrderTarget.quantityKg} kg)
                </div>
                {advancePaid > 0 && (
                  <>
                    <div className="flex justify-between text-[#4A584F]">
                      <span>Order Total</span>
                      <span className="font-mono">{formatCurrency(totalInr)}</span>
                    </div>
                    <div className="flex justify-between text-[#156042] font-semibold">
                      <span>Less: Advance Paid ({payOrderTarget.advanceReceipt?.receiptId})</span>
                      <span className="font-mono">− {formatCurrency(advancePaid)}</span>
                    </div>
                  </>
                )}
                <div className="text-xl font-bold font-mono text-[#0F3D2A] pt-1 border-t border-[#E4DEC9]">
                  {formatCurrency(balanceDue)}
                </div>
              </div>

              <div>
                <label htmlFor="trade-pay-method" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                  Select Sandbox Payment Method
                </label>
                <select
                  id="trade-pay-method"
                  value={payMethod}
                  onChange={(e) => setPayMethod(e.target.value as PaymentReceipt['method'])}
                  className="w-full h-11 px-3 text-xs rm-input rounded-lg"
                >
                  <option value="UPI (Sandbox)">UPI (success@razorpay)</option>
                  <option value="NetBanking (Sandbox)">NetBanking (Test Bank)</option>
                  <option value="Card (Sandbox)">Card (Test Visa 4111)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setPayOrderTarget(null)}
                  className="h-10 px-4 text-xs font-semibold rounded-lg bg-[#F1EDE2] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={paying}
                  onClick={async () => {
                    setPaying(true);
                    try {
                      await onPayOrder(payOrderTarget.id, payMethod);
                      setPayOrderTarget(null);
                    } finally {
                      setPaying(false);
                    }
                  }}
                  className="h-10 px-4 text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-lg cursor-pointer"
                >
                  {paying ? 'Processing...' : `Confirm Payment ${formatCurrency(balanceDue)}`}
                </button>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
