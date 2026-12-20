import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  MessageSquare,
  Check,
  X,
  Ban,
  Truck,
  PackageCheck,
  CreditCard,
  Receipt,
  Star,
  AlertTriangle,
  Download,
  Wallet,
  Inbox,
  Send,
  MapPin,
} from 'lucide-react';
import {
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

interface RequestsAndChatViewProps {
  lang: Language;
  currentUser: UserAccount;
  requests: TradeRequest[];
  markets?: MarketRecord[];
  highlightedOrderId?: string;
  onOpenChat: (orderId: string) => void;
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
  onSendMessage?: (requestId: string, text: string) => void;
  onViewLocation?: (item: MapLocationItem) => void;
}

const OrderLinePath: React.FC<{ req: TradeRequest; lang: Language }> = ({ req, lang }) => {
  const tr = (en: string, te: string, hi: string) =>
    lang === 'en' ? en : lang === 'te' ? te : hi;

  const isTerminated = req.status === 'Cancelled' || req.status === 'Rejected';

  const shortDate = (iso?: string) => (iso ? iso.slice(0, 10) : undefined);

  const steps: Array<{
    key: string;
    label: string;
    sub?: string;
    state: 'done' | 'active' | 'upcoming' | 'stopped';
  }> = [];

  if (isTerminated) {
    steps.push({
      key: 'pending',
      label: tr('Pending', 'పెండింగ్', 'लंबित'),
      sub: req.dateOfRequest,
      state: 'done',
    });
    if (req.acceptedAt) {
      steps.push({
        key: 'accepted',
        label: tr('Accepted', 'ఆమోదం', 'स्वीकृत'),
        sub: shortDate(req.acceptedAt),
        state: 'done',
      });
    }
    if (req.pickedUpAt) {
      steps.push({
        key: 'picked_up',
        label: tr('Picked Up', 'పికప్', 'पिकअप'),
        sub: shortDate(req.pickedUpAt),
        state: 'done',
      });
    }
    if (req.deliveredAt) {
      steps.push({
        key: 'delivered',
        label: tr('Delivered', 'డెలివరీ', 'डिलीवरी'),
        sub: shortDate(req.deliveredAt),
        state: 'done',
      });
    }
    steps.push({
      key: 'stopped',
      label:
        req.status === 'Cancelled'
          ? tr('Cancelled', 'రద్దు', 'रद्द')
          : tr('Rejected', 'తిరస్కరణ', 'अस्वीकृत'),
      sub: req.advanceReceipt ? tr('Refund review', 'రీఫండ్ సమీక్ష', 'रिफंड समीक्षा') : undefined,
      state: 'stopped',
    });
  } else {
    const rankMap: Record<string, number> = {
      Pending: 0,
      Accepted: 1,
      'Picked Up': 3,
      Delivered: 4,
      Paid: 5,
    };
    const currentRank = rankMap[req.status] ?? 0;
    const advDone = Boolean(req.advanceReceipt);

    const rawSteps: Array<{ key: string; label: string; rank: number; sub?: string; doneOverride?: boolean }> = [
      { key: 'pending', label: tr('Pending', 'పెండింగ్', 'लंबित'), rank: 0, sub: req.dateOfRequest },
      { key: 'accepted', label: tr('Accepted', 'ఆమోదం', 'स्वीकृत'), rank: 1, sub: shortDate(req.acceptedAt) },
      {
        key: 'advance',
        label: tr('Advance', 'అడ్వాన్స్', 'अग्रिम'),
        rank: 2,
        sub: req.advanceReceipt ? `₹${req.advanceReceipt.amountInr.toLocaleString('en-IN')}` : tr('Optional', 'ఐచ్ఛికం', 'वैकल्पिक'),
        doneOverride: advDone,
      },
      { key: 'picked_up', label: tr('Picked Up', 'పికప్', 'पिकअप'), rank: 3, sub: shortDate(req.pickedUpAt) },
      { key: 'delivered', label: tr('Delivered', 'డెలివరీ', 'डिलीवरी'), rank: 4, sub: shortDate(req.deliveredAt) },
      { key: 'paid', label: tr('Paid', 'చెల్లింపు', 'भुगतान'), rank: 5, sub: shortDate(req.paidAt) },
    ];

    for (const s of rawSteps) {
      let state: 'done' | 'active' | 'upcoming' = 'upcoming';
      if (s.key === 'advance') {
        state = advDone ? 'done' : req.status === 'Accepted' ? 'active' : currentRank > 2 ? 'done' : 'upcoming';
      } else if (s.rank < currentRank || (s.key === 'paid' && req.status === 'Paid')) {
        state = 'done';
      } else if (s.rank === currentRank) {
        state = 'active';
      }
      steps.push({ key: s.key, label: s.label, sub: s.sub, state });
    }
  }

  return (
    <div
      className="p-3.5 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9]"
      aria-label={tr('Order path timeline', 'ఆర్డర్ మార్గం', 'ऑर्डर प्रगति पथ')}
    >
      {/* Desktop / Tablet: Horizontal Line-Wise Path */}
      <ol className="hidden sm:flex items-start w-full">
        {steps.map((step, idx) => {
          const isLast = idx === steps.length - 1;
          const nextDone = !isLast && (steps[idx + 1].state === 'done' || steps[idx + 1].state === 'active' || steps[idx + 1].state === 'stopped');
          const lineClass =
            !isLast && steps[idx + 1].state === 'stopped'
              ? 'bg-red-300'
              : nextDone
              ? 'bg-[#0F3D2A]'
              : 'bg-[#DFD7C2]';

          return (
            <li key={step.key} className="flex-1 flex flex-col items-center relative min-w-0">
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={`absolute top-[11px] left-[calc(50%+12px)] right-[calc(-50%+12px)] h-0.5 ${lineClass}`}
                />
              )}
              <span
                className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 transition-colors ${
                  step.state === 'done'
                    ? 'bg-[#0F3D2A] border-[#0F3D2A] text-white'
                    : step.state === 'active'
                    ? 'bg-amber-300 border-[#0F3D2A] text-[#0F3D2A] ring-4 ring-amber-100'
                    : step.state === 'stopped'
                    ? 'bg-[#B4342A] border-[#B4342A] text-white'
                    : 'bg-white border-[#CFC6AE] text-[#738077]'
                }`}
              >
                {step.state === 'done' ? (
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                ) : step.state === 'stopped' ? (
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  idx + 1
                )}
              </span>
              <span
                className={`mt-1.5 text-[11px] font-bold text-center leading-tight px-0.5 ${
                  step.state === 'stopped'
                    ? 'text-[#B4342A]'
                    : step.state === 'done' || step.state === 'active'
                    ? 'text-[#17231C]'
                    : 'text-[#738077]'
                }`}
              >
                {step.label}
              </span>
              {step.sub && (
                <span className="mt-0.5 text-[10px] font-mono text-[#5A675E] text-center truncate max-w-full px-1">
                  {step.sub}
                </span>
              )}
            </li>
          );
        })}
      </ol>

      {/* Mobile (<sm): Vertical Line-Wise Path */}
      <ol className="sm:hidden space-y-0">
        {steps.map((step, idx) => {
          const isLast = idx === steps.length - 1;
          const lineClass =
            !isLast && steps[idx + 1].state === 'stopped'
              ? 'bg-red-300'
              : !isLast && (steps[idx + 1].state === 'done' || steps[idx + 1].state === 'active')
              ? 'bg-[#0F3D2A]'
              : 'bg-[#DFD7C2]';

          return (
            <li key={step.key} className="relative flex items-start gap-3 pb-3 last:pb-0">
              {!isLast && (
                <span
                  aria-hidden="true"
                  className={`absolute left-[11px] top-6 bottom-0 w-0.5 ${lineClass}`}
                />
              )}
              <span
                className={`relative z-10 w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold border-2 shrink-0 ${
                  step.state === 'done'
                    ? 'bg-[#0F3D2A] border-[#0F3D2A] text-white'
                    : step.state === 'active'
                    ? 'bg-amber-300 border-[#0F3D2A] text-[#0F3D2A]'
                    : step.state === 'stopped'
                    ? 'bg-[#B4342A] border-[#B4342A] text-white'
                    : 'bg-white border-[#CFC6AE] text-[#738077]'
                }`}
              >
                {step.state === 'done' ? (
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                ) : step.state === 'stopped' ? (
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  idx + 1
                )}
              </span>
              <div className="flex flex-1 items-center justify-between gap-2 pt-0.5 min-w-0">
                <span
                  className={`text-xs font-bold ${
                    step.state === 'stopped'
                      ? 'text-[#B4342A]'
                      : step.state === 'done' || step.state === 'active'
                      ? 'text-[#17231C]'
                      : 'text-[#738077]'
                  }`}
                >
                  {step.label}
                </span>
                {step.sub && (
                  <span className="text-[10px] font-mono text-[#5A675E] truncate">
                    {step.sub}
                  </span>
                )}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
};

export const RequestsAndChatView: React.FC<RequestsAndChatViewProps> = ({
  lang,
  currentUser,
  requests,
  markets,
  highlightedOrderId,
  onOpenChat,
  onUpdateStatus,
  onPayOrder,
  onPayAdvance,
  onRateOrder,
  onRaiseDispute,
  onViewLocation,
}) => {
  const t = UI_TEXT[lang];

  const myReceived = requests.filter((r) => r.receiverId === currentUser.id);
  const mySent = requests.filter((r) => r.senderId === currentUser.id);

  // Smoothly scroll to highlighted order when jumped from Order Chat
  React.useEffect(() => {
    if (!highlightedOrderId) return;
    const el = document.getElementById(`order-card-${highlightedOrderId}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [highlightedOrderId]);

  // Razorpay Sandbox Modal (Final Payment)
  const [payOrderTarget, setPayOrderTarget] = useState<TradeRequest | null>(null);
  const [payMethod, setPayMethod] = useState<PaymentReceipt['method']>('UPI (Sandbox)');
  const [paying, setPaying] = useState(false);

  // Advance Payment Modal
  const [advanceOrderTarget, setAdvanceOrderTarget] = useState<TradeRequest | null>(null);
  const [advancePercent, setAdvancePercent] = useState<number>(25);
  const [advanceMethod, setAdvanceMethod] = useState<PaymentReceipt['method']>('UPI (Sandbox)');
  const [payingAdvance, setPayingAdvance] = useState(false);

  // Inline Cancel Confirmation (for Accepted orders)
  const [cancelConfirmOrderId, setCancelConfirmOrderId] = useState<string | null>(null);

  // Rating State
  const [ratingOrderId, setRatingOrderId] = useState<string | null>(null);
  const [ratingStars, setRatingStars] = useState<number>(5);
  const [ratingComment, setRatingComment] = useState<string>('');

  // Dispute State
  const [disputeOrderId, setDisputeOrderId] = useState<string | null>(null);
  const [disputeReason, setDisputeReason] = useState<string>('Weight or quality discrepancy');
  const [disputeDesc, setDisputeDesc] = useState<string>('');
  const [disputeEvidenceUrl, setDisputeEvidenceUrl] = useState<string>('');

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const renderStatusText = (status: RequestStatus) => {
    if (status === 'Paid') return <span className="font-bold text-[#0F3D2A]">Paid (Receipt Issued)</span>;
    if (status === 'Delivered') return <span className="font-bold text-[#156042]">Delivered</span>;
    if (status === 'Picked Up') return <span className="font-bold text-[#0F3D2A]">Picked Up</span>;
    if (status === 'Accepted') return <span className="font-bold text-[#0F3D2A]">{t.statusAccepted}</span>;
    if (status === 'Rejected') return <span className="font-bold text-[#B4342A]">{t.statusRejected}</span>;
    if (status === 'Cancelled') return <span className="font-semibold text-[#627067]">{t.statusCancelled}</span>;
    return <span className="font-bold text-[#C86D24]">{t.statusPending}</span>;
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
    const content = lines.join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${receipt.receiptId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getSpokenOrderStatus = (status: RequestStatus, targetLang: Language): string => {
    if (targetLang === 'te') {
      const map: Record<RequestStatus, string> = {
        Pending: 'పెండింగ్‌లో ఉంది',
        Accepted: 'ఆమోదించబడింది',
        'Picked Up': 'పికప్ పూర్తయింది',
        Delivered: 'డెలివరీ పూర్తయింది',
        Paid: 'చెల్లింపు పూర్తయింది',
        Rejected: 'తిరస్కరించబడింది',
        Cancelled: 'రద్దు చేయబడింది',
      };
      return map[status] || status;
    }
    if (targetLang === 'hi') {
      const map: Record<RequestStatus, string> = {
        Pending: 'लंबित है',
        Accepted: 'स्वीकृत है',
        'Picked Up': 'पिकअप हो चुका है',
        Delivered: 'डिलीवरी पूर्ण हो चुकी है',
        Paid: 'भुगतान पूर्ण हो चुका है',
        Rejected: 'अस्वीकृत है',
        Cancelled: 'रद्द है',
      };
      return map[status] || status;
    }
    return status;
  };

  const getOrderPriceBounds = (req: TradeRequest) => {
    const pricing = getVarietyQualityPricing(req.cropName, req.variety, req.quality, markets);
    const isAboveMax = req.offeredPricePerKg > pricing.maxAllowedPricePerKg;
    const isBelowMin = Boolean(req.lowOfferWarning) || req.offeredPricePerKg < pricing.minFairPricePerKg;
    return { pricing, isAboveMax, isBelowMin };
  };

  const getOrderSummarySpeech = (req: TradeRequest) => {
    const { pricing, isAboveMax, isBelowMin } = getOrderPriceBounds(req);
    return lang === 'te'
      ? `ఆర్డర్ ${req.id}. పంట ${translateCrop(req.cropName, 'te')}, ${req.quantityKg} కిలోలు, ధర కిలోకు ${req.offeredPricePerKg} రూపాయలు. స్థితి ${getSpokenOrderStatus(req.status, 'te')}.${
          isBelowMin
            ? ' హెచ్చరిక: ఈ ఆఫర్ గిట్టుబాటు ధర కంటే తక్కువగా ఉంది.'
            : isAboveMax
            ? ` హెచ్చరిక: ఈ ధర గరిష్ట మార్కెట్ పరిధి ${pricing.maxAllowedPricePerKg} రూపాయలను దాటింది.`
            : ''
        }`
      : lang === 'hi'
      ? `ऑर्डर ${req.id}। फसल ${translateCrop(req.cropName, 'hi')}, ${req.quantityKg} किलोग्राम, भाव ${req.offeredPricePerKg} रुपये प्रति किलो। स्थिति ${getSpokenOrderStatus(req.status, 'hi')}।${
          isBelowMin
            ? ' चेतावनी: यह प्रस्ताव उचित मूल्य से कम है।'
            : isAboveMax
            ? ` चेतावनी: यह भाव अधिकतम मंडी सीमा ${pricing.maxAllowedPricePerKg} रुपये से ऊपर है।`
            : ''
        }`
      : `Order ${req.id} for ${req.quantityKg} kg ${req.cropName} at ${req.offeredPricePerKg} rupees per kg. Current status is ${req.status}.${
          isBelowMin
            ? ' Warning: this offer is below the fair market price range.'
            : isAboveMax
            ? ` Warning: this price crosses above the fair market maximum of ${pricing.maxAllowedPricePerKg} rupees per kg.`
            : ''
        }`;
  };

  const renderOrderCard = (req: TradeRequest, sectionKey: 'received' | 'sent') => {
    const isReceived = req.receiverId === currentUser.id;
    const counterpartyName = isReceived ? req.senderName : req.receiverName;
    const counterpartyRole = isReceived ? req.senderRole : req.receiverRole;
    const counterpartyAddress = isReceived ? req.senderAddress : req.receiverAddress;
    const isSelected = highlightedOrderId === req.id;
    const { pricing: orderPricing, isAboveMax: isOrderAboveMax, isBelowMin: isOrderBelowMin } =
      getOrderPriceBounds(req);
    const isBuyerInOrder =
      (req.senderRole === 'buyer' && req.senderId === currentUser.id) ||
      (req.receiverRole === 'buyer' && req.receiverId === currentUser.id);
    const isFarmerInOrder =
      (req.senderRole === 'farmer' && req.senderId === currentUser.id) ||
      (req.receiverRole === 'farmer' && req.receiverId === currentUser.id);

    return (
      <div
        id={`order-card-${req.id}`}
        key={`${req.id}-${sectionKey}`}
        className={`p-4 sm:p-6 space-y-4 transition-colors ${
          isSelected ? 'bg-[#EEF6F1] ring-2 ring-inset ring-[#0F3D2A]/30' : 'hover:bg-[#FAF8F3]'
        }`}
      >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A675E] font-mono">
                        <span className="font-bold text-[#17231C]">{req.id}</span>
                        <span aria-hidden="true">·</span>
                        <span>{req.dateOfRequest}</span>
                        <span aria-hidden="true">·</span>
                        {renderStatusText(req.status)}
                      </div>

                      <div className="flex items-center gap-2 self-start">
                        <SpeakButton lang={lang} text={getOrderSummarySpeech(req)} />
                        <button
                          type="button"
                          onClick={() => onOpenChat(req.id)}
                          className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 text-xs font-semibold text-[#0F3D2A] bg-[#E3EFE8] hover:bg-[#D4E7DC] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {t.openChat} ({req.messages.length})
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Low offer or high price crossing warning banner */}
                    {isOrderBelowMin && (
                      <div
                        role="alert"
                        className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-900 flex items-center gap-2 font-semibold"
                      >
                        <AlertTriangle className="w-4 h-4 text-red-700 shrink-0" aria-hidden="true" />
                        <span>
                          {lang === 'te'
                            ? `తక్కువ ధర హెచ్చరిక: ₹${req.offeredPricePerKg}/కిలో సమీప మార్కెట్ల కనీస ధర (₹${orderPricing.minFairPricePerKg}/కిలో) కంటే తక్కువగా ఉంది.`
                            : lang === 'hi'
                            ? `कम बोली चेतावनी: ₹${req.offeredPricePerKg}/किग्रा नजदीकी मंडी न्यूनतम (₹${orderPricing.minFairPricePerKg}/किग्रा) से कम है।`
                            : `Low Offer Warning: ₹${req.offeredPricePerKg}/kg is below the fair market minimum (₹${orderPricing.minFairPricePerKg}/kg).`}
                        </span>
                      </div>
                    )}
                    {!isOrderBelowMin && isOrderAboveMax && (
                      <div
                        role="alert"
                        className="p-3 rounded-lg bg-amber-50 border border-amber-300 text-xs text-amber-950 flex items-center gap-2 font-semibold"
                      >
                        <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" aria-hidden="true" />
                        <span>
                          {lang === 'te'
                            ? `అధిక ధర హెచ్చరిక: ₹${req.offeredPricePerKg}/కిలో మార్కెట్ గరిష్ట ధర (₹${orderPricing.maxAllowedPricePerKg}/కిలో) ను దాటింది.`
                            : lang === 'hi'
                            ? `अधिक भाव चेतावनी: ₹${req.offeredPricePerKg}/किग्रा मंडी अधिकतम (₹${orderPricing.maxAllowedPricePerKg}/किग्रा) को पार कर गया है।`
                            : `Price Warning: ₹${req.offeredPricePerKg}/kg crosses above the fair market maximum (₹${orderPricing.maxAllowedPricePerKg}/kg) for ${translateGrade(req.quality, 'en')}.`}
                        </span>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <h3 className="text-sm font-bold text-[#17231C]">
                          {translateCrop(req.cropName, lang)}
                          {req.variety ? (
                            <span className="text-[#0F3D2A] font-semibold">
                              {' '}· {translateVariety(req.variety, lang)}
                            </span>
                          ) : null}{' '}
                          —{' '}
                          <span className="font-mono tabular-nums">
                            {req.quantityKg.toLocaleString('en-IN')} kg
                          </span>{' '}
                          ({translateGrade(req.quality, lang)})
                        </h3>
                        <p className="text-xs text-[#36443B] mt-1">
                          {translateLocation(counterpartyName, lang)} ({translateRole(counterpartyRole, lang)})
                        </p>
                        <p className="text-xs text-[#5A675E] mt-0.5">
                          {formatFullAddress(counterpartyAddress, lang)}
                        </p>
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
                            className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#0F3D2A] bg-[#EEF6F1] hover:bg-[#DCECE2] border border-[#C6DFCF] rounded-lg transition-colors cursor-pointer"
                          >
                            <MapPin className="w-3 h-3" aria-hidden="true" />
                            <span>
                              {lang === 'te'
                                ? 'మ్యాప్‌లో చూడండి'
                                : lang === 'hi'
                                ? 'मैप पर देखें'
                                : 'View on Map'}
                            </span>
                          </button>
                        )}
                      </div>

                      <div className="text-left sm:text-right shrink-0 font-mono tabular-nums">
                        <div className="text-sm font-bold text-[#0F3D2A]">
                          ₹{req.offeredPricePerKg}/kg
                        </div>
                        <div className="text-xs text-[#4A584F]">
                          Total: {formatCurrency(req.quantityKg * req.offeredPricePerKg)}
                        </div>
                        {req.advanceReceipt && (
                          <div className="text-[11px] font-semibold text-[#156042] mt-0.5">
                            {lang === 'te' ? 'అడ్వాన్స్:' : lang === 'hi' ? 'अग्रिम:' : 'Advance:'}{' '}
                            {formatCurrency(req.advanceReceipt.amountInr)}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Line-Wise Order Progress Path */}
                    <OrderLinePath req={req} lang={lang} />

                    {/* Advance Paid Receipt Summary */}
                    {req.advanceReceipt && (
                      <div
                        className={`p-3.5 rounded-xl border text-xs space-y-1.5 ${
                          req.status === 'Cancelled'
                            ? 'bg-amber-50 border-amber-200'
                            : 'bg-[#EEF6F1] border-[#B7D7C4]'
                        }`}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-[#0F3D2A] flex items-center gap-1.5">
                            <Wallet className="w-4 h-4" aria-hidden="true" />
                            {req.status === 'Cancelled'
                              ? lang === 'te'
                                ? `అడ్వాన్స్ రీఫండ్ పెండింగ్ · ${req.advanceReceipt.receiptId}`
                                : lang === 'hi'
                                ? `अग्रिम रिफंड लंबित · ${req.advanceReceipt.receiptId}`
                                : `Advance Refund Pending · ${req.advanceReceipt.receiptId}`
                              : lang === 'te'
                              ? `అడ్వాన్స్ చెల్లించబడింది (${req.advanceReceipt.advancePercent || 25}%) · ${req.advanceReceipt.receiptId}`
                              : lang === 'hi'
                              ? `अग्रिम भुगतान पूर्ण (${req.advanceReceipt.advancePercent || 25}%) · ${req.advanceReceipt.receiptId}`
                              : `Advance Paid (${req.advanceReceipt.advancePercent || 25}%) · ${req.advanceReceipt.receiptId}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => downloadReceipt(req.advanceReceipt!)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3D2A] hover:underline cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {lang === 'te' ? 'రసీదు డౌన్‌లోడ్' : lang === 'hi' ? 'रसीद डाउनलोड' : 'Download'}
                            </span>
                          </button>
                        </div>
                        <div className="font-mono text-[11px] text-[#36443B]">
                          {formatCurrency(req.advanceReceipt.amountInr)} paid via {req.advanceReceipt.method} ·{' '}
                          {req.status === 'Paid'
                            ? lang === 'te'
                              ? 'తుది బిల్లులో తగ్గించబడింది'
                              : lang === 'hi'
                              ? 'अंतिम बिल में घटाया गया'
                              : 'Deducted from final payment'
                            : req.status === 'Cancelled'
                            ? lang === 'te'
                              ? 'ఆర్డర్ రద్దు చేయబడింది — రీఫండ్ సమీక్షలో'
                              : lang === 'hi'
                              ? 'ऑर्डर रद्द — रिफंड समीक्षा में'
                              : 'Order cancelled — refund under review'
                            : `${lang === 'te' ? 'డెలివరీపై మిగిలిన మొత్తం:' : lang === 'hi' ? 'डिलीवरी पर शेष राशि:' : 'Balance on delivery:'} ${formatCurrency(
                                Math.max(
                                  0,
                                  Math.round(req.quantityKg * req.offeredPricePerKg) -
                                    req.advanceReceipt.amountInr
                                )
                              )}`}
                        </div>
                      </div>
                    )}

                    {/* Final Payment Receipt Summary */}
                    {req.paymentReceipt && (
                      <div className="p-3.5 rounded-xl bg-white border border-[#B7D7C4] text-xs space-y-1.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-[#0F3D2A] flex items-center gap-1.5">
                            <Receipt className="w-4 h-4" aria-hidden="true" />
                            {lang === 'te'
                              ? `తుది చెల్లింపు రసీదు · ${req.paymentReceipt.receiptId}`
                              : lang === 'hi'
                              ? `अंतिम भुगतान रसीद · ${req.paymentReceipt.receiptId}`
                              : `Razorpay Final Receipt · ${req.paymentReceipt.receiptId}`}
                          </span>
                          <button
                            type="button"
                            onClick={() => downloadReceipt(req.paymentReceipt!)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F3D2A] hover:underline cursor-pointer"
                          >
                            <Download className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {lang === 'te' ? 'రసీదు డౌన్‌లోడ్' : lang === 'hi' ? 'रसीद डाउनलोड' : 'Download Receipt'}
                            </span>
                          </button>
                        </div>
                        <div className="font-mono text-[11px] text-[#4A584F]">
                          Payment ID: {req.paymentReceipt.razorpayPaymentId} · {req.paymentReceipt.method} ·{' '}
                          {formatCurrency(req.paymentReceipt.amountInr)}
                          {req.paymentReceipt.advanceDeductedInr
                            ? ` (after −${formatCurrency(req.paymentReceipt.advanceDeductedInr)} advance)`
                            : ''}
                        </div>
                      </div>
                    )}

                    {/* Action Controls */}
                    <div className="pt-2 border-t border-[#E4DEC9] flex flex-wrap items-center gap-2">
                      {req.status === 'Pending' && isReceived && (
                        <>
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(req.id, 'Accepted')}
                            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-lg cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.acceptBtn}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateStatus(req.id, 'Rejected')}
                            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 text-xs font-semibold text-[#B4342A] bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{t.rejectBtn}</span>
                          </button>
                        </>
                      )}

                      {req.status === 'Pending' && (!isReceived || isBuyerInOrder) && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(req.id, 'Cancelled')}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 text-xs font-semibold text-[#B4342A] bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer"
                        >
                          <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {isBuyerInOrder
                              ? lang === 'te'
                                ? 'ఆర్డర్ రద్దు చేయండి'
                                : lang === 'hi'
                                ? 'ऑर्डर रद्द करें'
                                : 'Cancel Order'
                              : t.cancelBtn}
                          </span>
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
                            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 text-xs font-semibold text-[#0F3D2A] bg-amber-300 hover:bg-amber-200 rounded-lg cursor-pointer"
                          >
                            <Wallet className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {lang === 'te'
                                ? 'రైతుకు అడ్వాన్స్ చెల్లించండి'
                                : lang === 'hi'
                                ? 'किसान को अग्रिम भुगतान करें'
                                : 'Pay Advance to Farmer'}
                            </span>
                          </button>
                        )}

                      {req.status === 'Accepted' && isFarmerInOrder && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(req.id, 'Picked Up')}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-lg cursor-pointer"
                        >
                          <Truck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {lang === 'te' ? 'పికప్ పూర్తయింది' : lang === 'hi' ? 'पिकअप चिह्नित करें' : 'Mark Picked Up'}
                          </span>
                        </button>
                      )}

                      {(req.status === 'Accepted' ||
                        req.status === 'Picked Up' ||
                        req.status === 'Delivered') && (
                        <button
                          type="button"
                          onClick={() => setCancelConfirmOrderId(req.id)}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 text-xs font-semibold text-[#B4342A] bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer"
                        >
                          <Ban className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {lang === 'te'
                              ? 'ఆర్డర్ రద్దు చేయండి'
                              : lang === 'hi'
                              ? 'ऑर्डर रद्द करें'
                              : 'Cancel Order'}
                          </span>
                        </button>
                      )}

                      {req.status === 'Picked Up' && isFarmerInOrder && (
                        <button
                          type="button"
                          onClick={() => onUpdateStatus(req.id, 'Delivered')}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-lg cursor-pointer"
                        >
                          <PackageCheck className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {lang === 'te' ? 'డెలివరీ పూర్తయింది' : lang === 'hi' ? 'डिलीवरी पूर्ण' : 'Mark Delivered'}
                          </span>
                        </button>
                      )}

                      {req.status === 'Delivered' && isBuyerInOrder && (
                        <button
                          type="button"
                          onClick={() => setPayOrderTarget(req)}
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-4 text-xs font-semibold text-[#0F3D2A] bg-amber-300 hover:bg-amber-200 rounded-lg cursor-pointer"
                        >
                          <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {req.advanceReceipt
                              ? lang === 'te'
                                ? `మిగిలిన మొత్తం చెల్లించండి (${formatCurrency(
                                    Math.max(
                                      0,
                                      Math.round(req.quantityKg * req.offeredPricePerKg) -
                                        req.advanceReceipt.amountInr
                                    )
                                  )})`
                                : lang === 'hi'
                                ? `शेष भुगतान करें (${formatCurrency(
                                    Math.max(
                                      0,
                                      Math.round(req.quantityKg * req.offeredPricePerKg) -
                                        req.advanceReceipt.amountInr
                                    )
                                  )})`
                                : `Pay Balance (${formatCurrency(
                                    Math.max(
                                      0,
                                      Math.round(req.quantityKg * req.offeredPricePerKg) -
                                        req.advanceReceipt.amountInr
                                    )
                                  )})`
                              : lang === 'te'
                              ? 'Razorpay శాండ్‌బాక్స్ చెల్లింపు'
                              : lang === 'hi'
                              ? 'Razorpay सैंडबॉक्स भुगतान करें'
                              : 'Pay in Sandbox (Razorpay)'}
                          </span>
                        </button>
                      )}

                      {(req.status === 'Delivered' || req.status === 'Paid') &&
                        isFarmerInOrder &&
                        !req.rating && (
                          <button
                            type="button"
                            onClick={() => setRatingOrderId(req.id)}
                            className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 text-xs font-semibold text-[#0F3D2A] bg-[#E3EFE8] hover:bg-[#D4E7DC] rounded-lg cursor-pointer"
                          >
                            <Star className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>
                              {lang === 'te'
                                ? 'కొనుగోలుదారుకు రేటింగ్ ఇవ్వండి'
                                : lang === 'hi'
                                ? 'खरीदार को रेटिंग दें'
                                : 'Rate Buyer'}
                            </span>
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
                          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 text-xs font-semibold text-[#B4342A] bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg cursor-pointer"
                        >
                          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>
                            {lang === 'te'
                              ? 'వివాదం నమోదు (48గం)'
                              : lang === 'hi'
                              ? 'विवाद दर्ज करें (48 घंटे)'
                              : 'Raise Dispute (48h)'}
                          </span>
                        </button>
                      )}

                      {req.disputeId && (
                        <span className="text-xs font-mono font-semibold text-[#B4342A]">
                          Dispute: {req.disputeId}
                        </span>
                      )}
                    </div>

                    {/* Inline Cancel Confirmation for Pre-Payment Order */}
                    {cancelConfirmOrderId === req.id && (
                      <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 space-y-2.5 text-xs">
                        <div className="font-bold text-[#B4342A]">
                          {lang === 'te'
                            ? `ఆర్డర్ ${req.id} (${getSpokenOrderStatus(req.status, 'te')}) ను రద్దు చేయాలనుకుంటున్నారా?`
                            : lang === 'hi'
                            ? `क्या आप ऑर्डर ${req.id} (${getSpokenOrderStatus(req.status, 'hi')}) रद्द करना चाहते हैं?`
                            : `Confirm cancelling ${req.status.toLowerCase()} order ${req.id} before payment?`}
                        </div>
                        <p className="text-[#6F201A]">
                          {req.advanceReceipt
                            ? lang === 'te'
                              ? `చెల్లించిన అడ్వాన్స్ ${formatCurrency(req.advanceReceipt.amountInr)} రీఫండ్ సమీక్ష కోసం ఫ్లాగ్ చేయబడుతుంది.`
                              : lang === 'hi'
                              ? `भुगतान किया गया अग्रिम ${formatCurrency(req.advanceReceipt.amountInr)} रिफंड समीक्षा के लिए चिह्नित किया जाएगा।`
                              : `Paid advance of ${formatCurrency(req.advanceReceipt.amountInr)} will be flagged for refund review.`
                            : lang === 'te'
                            ? 'ఇతర పక్షానికి చాట్‌లో రద్దు సందేశం వెంటనే పంపబడుతుంది.'
                            : lang === 'hi'
                            ? 'दूसरे पक्ष को चैट में रद्दीकरण सूचना तुरंत भेजी जाएगी।'
                            : 'The other party will be notified in order chat immediately.'}
                        </p>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onUpdateStatus(req.id, 'Cancelled');
                              setCancelConfirmOrderId(null);
                            }}
                            className="h-9 px-3.5 font-semibold text-white bg-[#B4342A] hover:bg-[#96281F] rounded-lg cursor-pointer"
                          >
                            {lang === 'te' ? 'అవును, రద్దు చేయండి' : lang === 'hi' ? 'हाँ, रद्द करें' : 'Yes, Cancel Order'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setCancelConfirmOrderId(null)}
                            className="h-9 px-3 font-semibold bg-white border border-[#E4DEC9] rounded-lg cursor-pointer"
                          >
                            {lang === 'te' ? 'వద్దు, ఉంచండి' : lang === 'hi' ? 'नहीं, जारी रखें' : 'Keep Order'}
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Inline Rating Box */}
                    {ratingOrderId === req.id && (
                      <div className="p-3.5 rounded-xl bg-white border border-[#E4DEC9] space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-bold">
                          <span>Select Rating (buyers &lt; 3★ are auto-flagged):</span>
                          <select
                            aria-label="Star rating"
                            value={ratingStars}
                            onChange={(e) => setRatingStars(Number(e.target.value))}
                            className="h-9 px-2 rm-input rounded-lg font-mono"
                          >
                            <option value={5}>5 ★</option>
                            <option value={4}>4 ★</option>
                            <option value={3}>3 ★</option>
                            <option value={2}>2 ★ (Flag Warning)</option>
                            <option value={1}>1 ★ (Flag Warning)</option>
                          </select>
                        </div>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={ratingComment}
                            onChange={(e) => setRatingComment(e.target.value)}
                            placeholder="Short review..."
                            className="flex-1 h-9 px-3 text-xs rm-input rounded-lg"
                          />
                          <button
                            type="button"
                            onClick={async () => {
                              await onRateOrder(req.id, ratingStars, ratingComment);
                              setRatingOrderId(null);
                              setRatingComment('');
                            }}
                            className="h-9 px-3.5 text-xs font-semibold text-white bg-[#0F3D2A] rounded-lg cursor-pointer"
                          >
                            Submit
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Inline Dispute Box */}
                    {disputeOrderId === req.id && (
                      <div className="p-3.5 rounded-xl bg-white border border-red-200 space-y-2.5">
                        <div className="text-xs font-bold text-[#B4342A]">
                          Raise Order Dispute (within 48h of delivery)
                        </div>
                        <input
                          type="text"
                          value={disputeReason}
                          onChange={(e) => setDisputeReason(e.target.value)}
                          placeholder="Reason"
                          className="w-full h-9 px-3 text-xs rm-input rounded-lg"
                        />
                        <textarea
                          value={disputeDesc}
                          onChange={(e) => setDisputeDesc(e.target.value)}
                          placeholder="Describe the issue clearly..."
                          rows={2}
                          className="w-full p-2.5 text-xs rm-input rounded-lg"
                        />
                        <input
                          type="url"
                          value={disputeEvidenceUrl}
                          onChange={(e) => setDisputeEvidenceUrl(e.target.value)}
                          placeholder="Optional evidence link (https://... photo or receipt)"
                          className="w-full h-9 px-3 text-xs rm-input rounded-lg"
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
                            className="h-9 px-3.5 text-xs font-semibold text-white bg-[#B4342A] rounded-lg cursor-pointer"
                          >
                            Submit Dispute
                          </button>
                          <button
                            type="button"
                            onClick={() => setDisputeOrderId(null)}
                            className="h-9 px-3 text-xs font-semibold bg-[#F1EDE2] rounded-lg cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Page Overview Header with Quick Jump Buttons */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="rm-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-lg font-bold text-[#17231C] font-display">
            {lang === 'te'
              ? 'రైతు–కొనుగోలుదారు ఆర్డర్లు & చెల్లింపులు'
              : lang === 'hi'
              ? 'किसान–खरीदार ऑर्डर और भुगतान ट्रैकर'
              : 'Orders, Logistics & Sandbox Payments'}
          </h2>
          <p className="text-xs text-[#5A675E] mt-0.5">
            {lang === 'te'
              ? 'ఆమోదం → అడ్వాన్స్ → పికప్ → డెలివరీ → చెల్లింపు రసీదు'
              : lang === 'hi'
              ? 'स्वीकृत → अग्रिम → पिकअप → डिलीवरी → भुगतान रसीद'
              : 'Accepted → Advance → Picked Up → Delivered → Paid (Sandbox Receipt)'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start">
          <button
            type="button"
            onClick={() => scrollToSection('received-requests-section')}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 text-xs font-semibold text-[#0F3D2A] bg-[#E3EFE8] hover:bg-[#D4E7DC] border border-[#C6DFD0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Inbox className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.receivedRequests} ({myReceived.length})</span>
          </button>
          <button
            type="button"
            onClick={() => scrollToSection('sent-requests-section')}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 text-xs font-semibold text-[#36443B] bg-[#F1EDE2] hover:bg-[#E7E0CE] border border-[#DFD7C2] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{t.sentRequests} ({mySent.length})</span>
          </button>
        </div>
      </motion.div>

      {/* Section 1: Received Requests (Always Visible) */}
      <motion.section
        id="received-requests-section"
        aria-labelledby="received-requests-heading"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="rm-card rounded-2xl overflow-hidden scroll-mt-4"
      >
        <div className="p-4 sm:p-5 border-b border-[#E4DEC9] bg-[#FAF8F3] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-lg bg-[#0F3D2A] text-white flex items-center justify-center shrink-0">
              <Inbox className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3
                id="received-requests-heading"
                className="text-base font-bold text-[#17231C] font-display flex items-center gap-2"
              >
                <span>{t.receivedRequests}</span>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-[#E3EFE8] text-[#0F3D2A]">
                  {myReceived.length}
                </span>
              </h3>
              <p className="text-xs text-[#5A675E]">
                {lang === 'te'
                  ? 'ఇతరుల నుండి మీకు వచ్చిన అభ్యర్థనలు & ఆఫర్లు'
                  : lang === 'hi'
                  ? 'दूसरों से आपको मिले अनुरोध और प्रस्ताव'
                  : 'Incoming offers and trade requests sent to you'}
              </p>
            </div>
          </div>
        </div>

        {myReceived.length === 0 ? (
          <div className="p-8 text-center text-[#5A675E] text-sm">
            {lang === 'te'
              ? 'ప్రస్తుతం మీకు వచ్చిన అభ్యర్థనలు లేవు.'
              : lang === 'hi'
              ? 'अभी कोई प्राप्त अनुरोध नहीं है।'
              : 'No received requests yet.'}
          </div>
        ) : (
          <div className="divide-y divide-[#E4DEC9]">
            {myReceived.map((req) => renderOrderCard(req, 'received'))}
          </div>
        )}
      </motion.section>

      {/* Section 2: Sent Requests (Always Visible) */}
      <motion.section
        id="sent-requests-section"
        aria-labelledby="sent-requests-heading"
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
        className="rm-card rounded-2xl overflow-hidden scroll-mt-4"
      >
        <div className="p-4 sm:p-5 border-b border-[#E4DEC9] bg-[#FAF8F3] flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-lg bg-[#C86D24] text-white flex items-center justify-center shrink-0">
              <Send className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <h3
                id="sent-requests-heading"
                className="text-base font-bold text-[#17231C] font-display flex items-center gap-2"
              >
                <span>{t.sentRequests}</span>
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-amber-100 text-[#9A4E12]">
                  {mySent.length}
                </span>
              </h3>
              <p className="text-xs text-[#5A675E]">
                {lang === 'te'
                  ? 'మీరు పంపిన అభ్యర్థనలు & ఆఫర్లు'
                  : lang === 'hi'
                  ? 'आपके द्वारा भेजे गए अनुरोध और प्रस्ताव'
                  : 'Outgoing offers and trade requests you have sent'}
              </p>
            </div>
          </div>
        </div>

        {mySent.length === 0 ? (
          <div className="p-8 text-center text-[#5A675E] text-sm">
            {lang === 'te'
              ? 'ప్రస్తుతం మీరు పంపిన అభ్యర్థనలు లేవు.'
              : lang === 'hi'
              ? 'अभी कोई भेजा गया अनुरोध नहीं है।'
              : 'No sent requests yet.'}
          </div>
        ) : (
          <div className="divide-y divide-[#E4DEC9]">
            {mySent.map((req) => renderOrderCard(req, 'sent'))}
          </div>
        )}
      </motion.section>

      {/* Advance Payment Modal (When Order Is Accepted) */}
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
                    {lang === 'te'
                      ? 'అడ్వాన్స్ చెల్లింపు · శాండ్‌బాక్స్'
                      : lang === 'hi'
                      ? 'अग्रिम भुगतान · सैंडबॉक्स'
                      : 'ADVANCE TO FARMER · SANDBOX'}
                  </div>
                  <h3 className="text-lg font-bold text-[#17231C] font-display">
                    {lang === 'te'
                      ? 'రైతుకు అడ్వాన్స్ చెల్లించండి'
                      : lang === 'hi'
                      ? 'किसान को अग्रिम राशि दें'
                      : 'Pay Advance to Farmer'}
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
                  {advanceOrderTarget.id} · {translateCrop(advanceOrderTarget.cropName, lang)}
                  {advanceOrderTarget.variety
                    ? ` (${translateVariety(advanceOrderTarget.variety, lang)})`
                    : ''}{' '}
                  · {advanceOrderTarget.quantityKg} kg
                </div>
                <div className="flex justify-between text-[#4A584F]">
                  <span>{lang === 'te' ? 'మొత్తం ఆర్డర్ విలువ' : lang === 'hi' ? 'कुल ऑर्डर राशि' : 'Order Total'}</span>
                  <span className="font-mono">{formatCurrency(totalInr)}</span>
                </div>
                <div className="flex justify-between font-bold text-[#0F3D2A] text-sm pt-1 border-t border-[#E4DEC9]">
                  <span>
                    {lang === 'te'
                      ? `ఇప్పుడు అడ్వాన్స్ (${advancePercent}%)`
                      : lang === 'hi'
                      ? `अभी अग्रिम (${advancePercent}%)`
                      : `Advance Now (${advancePercent}%)`}
                  </span>
                  <span className="font-mono">{formatCurrency(advInr)}</span>
                </div>
                <div className="flex justify-between text-[#5A675E]">
                  <span>
                    {lang === 'te' ? 'డెలివరీపై మిగిలినది' : lang === 'hi' ? 'डिलीवरी पर शेष' : 'Balance on Delivery'}
                  </span>
                  <span className="font-mono">{formatCurrency(balInr)}</span>
                </div>
                <div className="text-[#5A675E] pt-1">
                  {lang === 'te' ? 'రైతు:' : lang === 'hi' ? 'किसान:' : 'Payee:'} {payeeName}
                </div>
              </div>

              <div>
                <div className="text-xs font-semibold text-[#36443B] mb-1.5">
                  {lang === 'te'
                    ? 'అడ్వాన్స్ శాతాన్ని ఎంచుకోండి'
                    : lang === 'hi'
                    ? 'अग्रिम प्रतिशत चुनें'
                    : 'Choose Advance Percentage'}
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
                      {pct}% ({formatCurrency(Math.round((totalInr * pct) / 100))})
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="advance-pay-method" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                  {lang === 'te' ? 'చెల్లింపు విధానం' : lang === 'hi' ? 'भुगतान माध्यम' : 'Payment Method'}
                </label>
                <select
                  id="advance-pay-method"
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
                  {lang === 'te' ? 'రద్దు' : lang === 'hi' ? 'रद्द करें' : 'Cancel'}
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
                  {payingAdvance
                    ? 'Processing...'
                    : `Pay Advance ${formatCurrency(advInr)}`}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Razorpay Sandbox Checkout Modal (Final Balance Payment) */}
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
                  Order {payOrderTarget.id} · {payOrderTarget.cropName}
                  {payOrderTarget.variety ? ` (${payOrderTarget.variety})` : ''} ({payOrderTarget.quantityKg} kg)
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
                <div className="text-[#5A675E]">
                  Payee: {payOrderTarget.senderRole === 'farmer' ? payOrderTarget.senderName : payOrderTarget.receiverName}
                </div>
              </div>

              <div>
                <label htmlFor="sandbox-pay-method" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                  Select Sandbox Payment Method
                </label>
                <select
                  id="sandbox-pay-method"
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
