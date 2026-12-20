/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'motion/react';
import { EASE_SMOOTH, PAGE_TRANSITION, SPRING_DRAWER, SPRING_SNAPPY } from './lib/motion';
import {
  Sprout,
  LayoutDashboard,
  TrendingUp,
  Calculator,
  PackagePlus,
  Users,
  MessageSquare,
  UserCheck,
  ShieldCheck,
  UserCog,
  LogOut,
  Search,
  Send,
  Plus,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Menu,
  X,
  LineChart,
  Mic,
  MicOff,
  Compass,
  BadgeCheck,
  Sparkles,
  Handshake,
  MapPin,
  RefreshCw,
} from 'lucide-react';
import {
  ActivityLogItem,
  BuyerRequirement,
  CropQuality,
  DisputeRecord,
  FarmerCropListing,
  Language,
  MarketRecord,
  PaymentReceipt,
  PriceUnit,
  TradeRequest,
  UserAccount,
} from './types';
import {
  estimateRoadDistanceKm,
  INITIAL_ACTIVITY_LOGS,
  INITIAL_BUYER_REQUIREMENTS,
  INITIAL_FARMER_CROPS,
  INITIAL_MARKETS,
  INITIAL_TRADE_REQUESTS,
  INITIAL_USERS,
  qualityRank,
  selectRecommendedVehicle,
} from './data/seedData';
import {
  DEFAULT_CROPS,
  formatCurrency,
  formatFullAddress,
  translateCrop,
  translateGrade,
  translateLocation,
  translateMarketName,
  translateRole,
  UI_TEXT,
} from './i18n';
import {
  getVarietiesForCrop,
  getVarietyQualityNotes,
  getVarietyQualityPricing,
  translateVariety,
} from './data/cropVarieties';
import { AP_DATASET_STATS, AP_YARD_STATS } from './data/apCsvMandiData';
import { api, setAuthToken, setTokenProvider } from './api/client';
import { logOutFirebase } from './lib/firebase';
import { buildPriceGuidance, evaluateOfferFairness } from './logic/fairPrice';
import { getSpeechLangCode, parseVoiceCropListing } from './logic/voiceParser';
import { AuthGate } from './components/AuthGate';
import { ProfitCalculatorView } from './components/ProfitCalculatorView';
import { TradeHubView } from './components/TradeHubView';
import { MarketAdminView } from './components/MarketAdminView';
import { MainAdminView } from './components/MainAdminView';
import { CropSelector } from './components/CropSelector';
import { VarietySelector } from './components/VarietySelector';
import { PriceGuidanceView } from './components/PriceGuidanceView';
import { TrustAndQualityView } from './components/TrustAndQualityView';
import { OnboardingTour } from './components/OnboardingTour';
import { SpeakButton } from './components/SpeakButton';
import {
  LocationMapModal,
  type MapLocationItem,
} from './components/LocationMapExplorer';
import {
  buildYardMapQuery,
  getYardSourceLabel,
  normalizeDistrictName,
} from './data/yardUtils';

type ActivePage =
  | 'dashboard'
  | 'market_prices'
  | 'price_guidance'
  | 'my_crops'
  | 'profit_calc'
  | 'buyer_requirements'
  | 'my_requirements'
  | 'find_farmers'
  | 'manage_markets'
  | 'trade'
  | 'trust_quality'
  | 'audit_logs'
  | 'profile';

const PAGE_ORDER: ActivePage[] = [
  'dashboard',
  'market_prices',
  'price_guidance',
  'my_crops',
  'profit_calc',
  'buyer_requirements',
  'my_requirements',
  'find_farmers',
  'manage_markets',
  'trade',
  'trust_quality',
  'audit_logs',
  'profile',
];

function loadUiPref<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface BrowserSpeechRecognitionResultEvent {
  resultIndex?: number;
  results: ArrayLike<{
    isFinal?: boolean;
    0: { transcript: string };
  }>;
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous?: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort?: () => void;
  onstart: (() => void) | null;
  onresult: ((event: BrowserSpeechRecognitionResultEvent) => void) | null;
  onerror: ((event: { error: string; message?: string }) => void) | null;
  onend: (() => void) | null;
}

export default function App() {
  const [lang, setLang] = useState<Language>(() => loadUiPref<Language>('rm_lang', 'en'));
  const [users, setUsers] = useState<UserAccount[]>(INITIAL_USERS);
  const [currentUser, setCurrentUser] = useState<UserAccount | null>(null);
  const [markets, setMarkets] = useState<MarketRecord[]>(INITIAL_MARKETS);
  const [farmerCrops, setFarmerCrops] = useState<FarmerCropListing[]>(INITIAL_FARMER_CROPS);
  const [buyerRequirements, setBuyerRequirements] = useState<BuyerRequirement[]>(
    INITIAL_BUYER_REQUIREMENTS
  );
  const [tradeRequests, setTradeRequests] = useState<TradeRequest[]>(INITIAL_TRADE_REQUESTS);
  const [disputes, setDisputes] = useState<DisputeRecord[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLogItem[]>(INITIAL_ACTIVITY_LOGS);
  const [customCrops, setCustomCrops] = useState<string[]>([]);

  const [activePage, setActivePage] = useState<ActivePage>('dashboard');
  const [pageDirection, setPageDirection] = useState<1 | -1>(1);
  const [showAllDashMarkets, setShowAllDashMarkets] = useState<boolean>(false);
  const [toastBanner, setToastBanner] = useState<string>('');
  const [showOnboarding, setShowOnboarding] = useState<boolean>(false);
  const [onboardingHighlight, setOnboardingHighlight] = useState<boolean>(false);
  const onboardingRef = useRef<HTMLDivElement | null>(null);
  const onboardingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [selectedChatOrderId, setSelectedChatOrderId] = useState<string>('');
  const [mapModalTarget, setMapModalTarget] = useState<MapLocationItem | null>(null);
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState<boolean>(false);
  const [syncingDataGov, setSyncingDataGov] = useState<boolean>(false);
  const [dataGovStatus, setDataGovStatus] = useState<{
    source: 'live-data-gov' | 'snapshot-data-gov';
    message: string;
  } | null>(null);

  useEffect(() => {
    const onQuotaExceeded = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuotaExceeded);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuotaExceeded);
  }, []);

  const handleSyncDataGov = useCallback(async () => {
    setSyncingDataGov(true);
    try {
      const resp = await api.syncDataGovMarkets({ state: 'Andhra Pradesh', limit: 100 });
      if (Array.isArray(resp.markets) && resp.markets.length > 0) {
        setMarkets(resp.markets);
      }
      setDataGovStatus({ source: resp.source, message: resp.message });
      showToast(resp.message);
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to sync live data from data.gov.in right now.';
      showToast(msg);
    } finally {
      setSyncingDataGov(false);
    }
  }, []);

  // Common Dashboard & Market Price filters
  const [searchCropQuery, setSearchCropQuery] = useState<string>('');
  const [selectedMarketFilter, setSelectedMarketFilter] = useState<string>('all');
  const [marketSortBy, setMarketSortBy] = useState<
    'highest_net' | 'highest_price' | 'lowest_price' | 'nearest' | 'lowest_transport'
  >('highest_net');

  // Buyer distance & quality search filters
  const [maxDistanceFilter, setMaxDistanceFilter] = useState<number>(0);
  const [qualityFilter, setQualityFilter] = useState<string>('all');
  const [searchResults, setSearchResults] = useState<Array<
    FarmerCropListing & { distanceKm: number }
  > | null>(null);
  const [searchLatencyMs, setSearchLatencyMs] = useState<number | null>(null);
  const [activeOfferTarget, setActiveOfferTarget] = useState<FarmerCropListing | null>(null);
  const [offerQtyInput, setOfferQtyInput] = useState<number>(500);
  const [offerPriceInput, setOfferPriceInput] = useState<number>(22);

  // Farmer Add Crop Form State (Section 6.1) + Voice/Quick Text Entry (R1.1)
  const [newCropName, setNewCropName] = useState('Tomatoes');
  const [newCropVariety, setNewCropVariety] = useState('Hybrid (Arka Rakshak)');
  const [newCropQty, setNewCropQty] = useState<number>(1000);
  const [newCropQuality, setNewCropQuality] = useState<CropQuality>('Grade A');
  const [newCropPrice, setNewCropPrice] = useState<number>(22);
  const [newCropHarvestDate, setNewCropHarvestDate] = useState('2026-11-01');
  const [newCropLocation, setNewCropLocation] = useState('');
  const [voiceQuickText, setVoiceQuickText] = useState('');
  const [voiceInterimText, setVoiceInterimText] = useState('');
  const [voiceLang, setVoiceLang] = useState<Language>(lang);
  const [voiceMatchedFields, setVoiceMatchedFields] = useState<string[]>([]);
  const [voiceStatus, setVoiceStatus] = useState<'idle' | 'listening' | 'success' | 'error'>('idle');
  const [voiceFeedback, setVoiceFeedback] = useState('');
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const activeRecognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const receivedVoiceResultRef = useRef(false);

  // Buyer Add Requirement Form State (Section 7.1)
  const [reqCropName, setReqCropName] = useState('Tomatoes');
  const [reqVariety, setReqVariety] = useState('Hybrid (Arka Rakshak)');
  const [reqQty, setReqQty] = useState<number>(500);
  const [reqQuality, setReqQuality] = useState<CropQuality>('Grade A');
  const [reqBudget, setReqBudget] = useState<number>(26);
  const [reqDeliveryDate, setReqDeliveryDate] = useState('2026-11-02');
  const [reqLocation, setReqLocation] = useState('');
  const [reqNotes, setReqNotes] = useState('');

  // Profile Edit State
  const [profileForm, setProfileForm] = useState<UserAccount | null>(null);
  const [isNavMenuOpen, setIsNavMenuOpen] = useState<boolean>(false);

  const tr = useCallback(
    (en: string, te: string, hi: string) =>
      lang === 'en' ? en : lang === 'te' ? te : hi,
    [lang]
  );

  const showToast = useCallback((msg: string) => {
    setToastBanner(msg);
    setTimeout(() => {
      setToastBanner((prev) => (prev === msg ? '' : prev));
    }, 5000);
  }, []);

  const navigateToPage = (nextPage: ActivePage) => {
    setIsNavMenuOpen(false);
    // Profit & Transport Calculator is strictly for Farmers only; Fair Price & Forecast is hidden from Buyers
    const targetPage: ActivePage =
      (nextPage === 'profit_calc' && currentUser?.role !== 'farmer') ||
      (nextPage === 'price_guidance' && currentUser?.role === 'buyer')
        ? 'dashboard'
        : nextPage;
    if (targetPage === activePage) return;
    const prevIdx = PAGE_ORDER.indexOf(activePage);
    const nextIdx = PAGE_ORDER.indexOf(targetPage);
    setPageDirection(nextIdx >= prevIdx ? 1 : -1);
    setActivePage(targetPage);
  };

  useEffect(() => {
    try {
      localStorage.setItem('rm_lang', JSON.stringify(lang));
    } catch {
      // Ignore storage error
    }
  }, [lang]);

  const hydrateFromServer = useCallback(async () => {
    try {
      const data = await api.bootstrap();
      setCurrentUser(data.user);
      setUsers(data.users);
      setMarkets(data.markets);
      setFarmerCrops(data.farmerCrops);
      setBuyerRequirements(data.buyerRequirements);
      setTradeRequests(data.tradeRequests);
      setDisputes(data.disputes);
      setActivityLogs(data.activityLogs);
      setCustomCrops(data.customCrops);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      if (msg) {
        showToast(msg);
      }
    }
  }, [showToast]);

  // Keep orders, requests, and per-order chat messages synced in real time while on Trade page
  useEffect(() => {
    if (!currentUser || activePage !== 'trade') return;
    let cancelled = false;
    const poll = async () => {
      if (document.visibilityState !== 'visible' || cancelled) return;
      try {
        const data = await api.bootstrap();
        if (cancelled) return;
        setTradeRequests(data.tradeRequests);
        setDisputes(data.disputes);
      } catch {
        // Silent background poll; manual refresh and actions surface errors
      }
    };
    const timer = window.setInterval(poll, 12000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [currentUser, activePage]);

  useEffect(() => {
    if (currentUser) {
      setProfileForm(currentUser);
      setNewCropLocation(`${currentUser.address.villageOrTown}, ${currentUser.address.city}`);
      setReqLocation(`${currentUser.address.villageOrTown}, ${currentUser.address.city}`);
    }
  }, [currentUser]);

  // Run fast backend search when Buyer opens or updates filters on Find Farmers
  useEffect(() => {
    if (!currentUser || activePage !== 'find_farmers') return;
    let cancelled = false;
    api
      .searchCrops({
        crop: searchCropQuery.trim() || undefined,
        maxDistanceKm: maxDistanceFilter > 0 ? maxDistanceFilter : undefined,
        quality: qualityFilter !== 'all' ? qualityFilter : undefined,
      })
      .then((res) => {
        if (!cancelled) {
          setSearchResults(res.results);
          setSearchLatencyMs(res.durationMs);
        }
      })
      .catch(() => {
        if (!cancelled) setSearchResults(null);
      });
    return () => {
      cancelled = true;
    };
  }, [currentUser, activePage, searchCropQuery, maxDistanceFilter, qualityFilter, farmerCrops]);

  const availableCrops = useMemo(() => {
    const seen = new Set<string>();
    const list: string[] = [];
    const addUnique = (name: string) => {
      const trimmed = (name || '').trim();
      if (!trimmed) return;
      const lower = trimmed.toLowerCase();
      if (!seen.has(lower)) {
        seen.add(lower);
        list.push(trimmed);
      }
    };
    DEFAULT_CROPS.forEach(addUnique);
    customCrops.forEach(addUnique);
    markets.forEach((m) => m.crops.forEach((c) => addUnique(c.cropName)));
    farmerCrops.forEach((fc) => addUnique(fc.cropName));
    buyerRequirements.forEach((br) => addUnique(br.cropName));
    return list;
  }, [customCrops, markets, farmerCrops, buyerRequirements]);

  const handleAddCustomCrop = (cropName: string) => {
    const trimmed = cropName.trim();
    if (!trimmed) return;
    setCustomCrops((prev) =>
      prev.some((c) => c.toLowerCase() === trimmed.toLowerCase()) ? prev : [...prev, trimmed]
    );
  };

  // Auth Handlers
  const handleSignIn = async (user: UserAccount) => {
    setCurrentUser(user);
    setPageDirection(1);
    setActivePage('dashboard');
    await hydrateFromServer();
    try {
      if (localStorage.getItem('rm_onboarding_done') !== '1') {
        setShowOnboarding(true);
      }
    } catch {
      // ignore
    }
  };

  const handleRegisterUser = async (newUser: UserAccount) => {
    setCurrentUser(newUser);
    setPageDirection(1);
    setActivePage('dashboard');
    await hydrateFromServer();
    setShowOnboarding(true);
  };

  const handleSignOut = () => {
    setAuthToken(null);
    setTokenProvider(null);
    logOutFirebase().catch(() => {});
    setCurrentUser(null);
    setActivePage('dashboard');
    setSearchResults(null);
  };

  const openOnboardingGuide = useCallback(() => {
    setIsNavMenuOpen(false);
    setShowOnboarding(true);
    setOnboardingHighlight(true);
    if (onboardingTimerRef.current) {
      clearTimeout(onboardingTimerRef.current);
    }
    requestAnimationFrame(() => {
      setTimeout(() => {
        onboardingRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        onboardingRef.current?.focus({ preventScroll: true });
      }, 40);
    });
    onboardingTimerRef.current = setTimeout(() => {
      setOnboardingHighlight(false);
    }, 1800);
  }, []);

  useEffect(() => {
    return () => {
      if (onboardingTimerRef.current) {
        clearTimeout(onboardingTimerRef.current);
      }
    };
  }, []);

  const handleCloseOnboarding = () => {
    setShowOnboarding(false);
    setOnboardingHighlight(false);
    try {
      localStorage.setItem('rm_onboarding_done', '1');
    } catch {
      // ignore
    }
  };

  // Keep voice language synced when UI language changes
  useEffect(() => {
    setVoiceLang(lang);
  }, [lang]);

  // Clean up any active speech recognition when leaving My Crops or unmounting
  const stopVoiceCapture = useCallback(() => {
    const active = activeRecognitionRef.current;
    if (active) {
      activeRecognitionRef.current = null;
      try {
        active.stop();
      } catch {
        try {
          active.abort?.();
        } catch {
          // ignore cleanup errors
        }
      }
    }
    setIsListeningVoice(false);
    setVoiceInterimText('');
  }, []);

  useEffect(() => {
    if (activePage !== 'my_crops' && isListeningVoice) {
      stopVoiceCapture();
    }
  }, [activePage, isListeningVoice, stopVoiceCapture]);

  useEffect(() => {
    return () => {
      const active = activeRecognitionRef.current;
      if (active) {
        activeRecognitionRef.current = null;
        try {
          active.abort?.();
        } catch {
          // ignore unmount errors
        }
      }
    };
  }, []);

  // Voice or Quick Text Crop Parser (R1.1: under 1 minute)
  const handleApplyQuickText = useCallback(
    (text: string) => {
      setVoiceQuickText(text);
      const parsed = parseVoiceCropListing(text, availableCrops);
      setVoiceMatchedFields(parsed.matchedFields);
      if (parsed.cropName) setNewCropName(parsed.cropName);
      if (parsed.quantityKg) setNewCropQty(parsed.quantityKg);
      if (parsed.quality) setNewCropQuality(parsed.quality);
      if (parsed.expectedPricePerKg) setNewCropPrice(parsed.expectedPricePerKg);
      if (!text.trim()) {
        setVoiceStatus('idle');
        setVoiceFeedback('');
      }
      return parsed;
    },
    [availableCrops]
  );

  const handleClearVoiceText = () => {
    stopVoiceCapture();
    setVoiceQuickText('');
    setVoiceInterimText('');
    setVoiceMatchedFields([]);
    setVoiceStatus('idle');
    setVoiceFeedback('');
  };

  const handleVoiceCapture = () => {
    // Toggle off if already listening
    if (activeRecognitionRef.current) {
      stopVoiceCapture();
      if (!receivedVoiceResultRef.current) {
        setVoiceStatus('idle');
        setVoiceFeedback('');
      }
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: new () => BrowserSpeechRecognition;
      webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      const msg = tr(
        'Voice input is not supported in this browser. Type naturally like "1200 kg Grade A Tomatoes 28 rupees" below to auto-fill.',
        'ఈ బ్రౌజర్‌లో వాయిస్ ఇన్‌పుట్ సపోర్ట్ లేదు. క్రింద "1000 కిలోల టమాటాలు గ్రేడ్ ఎ 25 రూపాయలు" అని టైప్ చేయండి.',
        'इस ब्राउज़र में वॉइस इनपुट समर्थित नहीं है। नीचे "1000 किलो टमाटर ग्रेड A 25 रुपये" लिखें।'
      );
      setVoiceStatus('error');
      setVoiceFeedback(msg);
      showToast(msg);
      return;
    }

    const rec = new SpeechRec();
    rec.lang = getSpeechLangCode(voiceLang);
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 1;
    receivedVoiceResultRef.current = false;
    activeRecognitionRef.current = rec;
    setVoiceInterimText('');
    setVoiceFeedback(
      tr(
        'Listening... Speak crop, quantity, grade, and price (e.g. "1200 kg Grade A Tomatoes 28 rupees").',
        'వింటోంది... పంట, పరిమాణం, గ్రేడ్ మరియు ధర చెప్పండి (ఉదా: "1000 కిలోల టమాటాలు గ్రేడ్ ఎ 26 రూపాయలు").',
        'सुन रहा है... फसल, मात्रा, ग्रेड और भाव बोलें (उदा: "1000 किलो टमाटर ग्रेड A 26 रुपये")।'
      )
    );
    setVoiceStatus('listening');
    setIsListeningVoice(true);

    rec.onstart = () => {
      if (activeRecognitionRef.current === rec) {
        setIsListeningVoice(true);
        setVoiceStatus('listening');
      }
    };

    rec.onresult = (event) => {
      if (activeRecognitionRef.current !== rec) return;
      let finalTranscript = '';
      let interimTranscript = '';
      for (let i = 0; i < event.results.length; i++) {
        const resItem = event.results[i];
        const piece = resItem?.[0]?.transcript || '';
        if (resItem?.isFinal) {
          finalTranscript += piece;
        } else {
          interimTranscript += piece;
        }
      }

      const combined = `${finalTranscript} ${interimTranscript}`.trim();
      if (interimTranscript.trim()) {
        setVoiceInterimText(interimTranscript.trim());
      }
      if (finalTranscript.trim() || combined) {
        receivedVoiceResultRef.current = true;
        const textToApply = (finalTranscript || combined).trim();
        const parsed = handleApplyQuickText(textToApply);
        if (finalTranscript.trim()) {
          setVoiceInterimText('');
          if (parsed.matchedFields.length > 0) {
            setVoiceStatus('success');
            setVoiceFeedback(
              tr(
                `Captured "${textToApply}" and auto-filled ${parsed.matchedFields.length} field(s) below.`,
                `"${textToApply}" గుర్తించి క్రింద ${parsed.matchedFields.length} ఫీల్డ్‌లను నింపాము.`,
                `"${textToApply}" पहचाना गया और नीचे ${parsed.matchedFields.length} फ़ील्ड भर दिए गए।`
              )
            );
          } else {
            setVoiceStatus('error');
            setVoiceFeedback(
              tr(
                `Heard "${textToApply}", but could not match crop details. Try saying crop, kg/quintal, grade, and price.`,
                `"${textToApply}" వినిపించింది, కానీ వివరాలు సరిపోలలేదు. పంట, కిలోలు, గ్రేడ్, ధర చెప్పండి.`,
                `"${textToApply}" सुना गया, लेकिन विवरण मेल नहीं खाए। फसल, किलो, ग्रेड और भाव बोलें।`
              )
            );
          }
        }
      }
    };

    rec.onerror = (event) => {
      if (activeRecognitionRef.current !== rec) return;
      activeRecognitionRef.current = null;
      setIsListeningVoice(false);
      setVoiceInterimText('');

      if (event.error === 'aborted') {
        setVoiceStatus('idle');
        setVoiceFeedback('');
        return;
      }

      let errorMsg: string;
      if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
        errorMsg = tr(
          'Microphone permission was blocked. Allow microphone access in your browser/site settings, or type the crop details below.',
          'మైక్రోఫోన్ అనుమతి నిలిపివేయబడింది. బ్రౌజర్ సెట్టింగ్స్‌లో మైక్ అనుమతించండి లేదా క్రింద టైప్ చేయండి.',
          'माइक्रोफ़ोन अनुमति अवरुद्ध है। ब्राउज़र सेटिंग्स में माइक की अनुमति दें या नीचे टाइप करें।'
        );
      } else if (event.error === 'audio-capture') {
        errorMsg = tr(
          'No microphone was detected on this device. Connect a mic or type the crop details below.',
          'ఈ పరికరంలో మైక్రోఫోన్ కనుగొనబడలేదు. మైక్ కనెక్ట్ చేయండి లేదా క్రింద టైప్ చేయండి.',
          'इस डिवाइस पर कोई माइक्रोफ़ोन नहीं मिला। माइक जोड़ें या नीचे टाइप करें।'
        );
      } else if (event.error === 'no-speech') {
        errorMsg = tr(
          'No speech was detected. Tap "Speak Crop Details" and speak clearly near the microphone.',
          'మాటలు వినిపించలేదు. మళ్ళీ బటన్ నొక్కి స్పష్టంగా మాట్లాడండి.',
          'कोई आवाज़ नहीं सुनी गई। दोबारा बटन दबाएं और स्पष्ट बोलें।'
        );
      } else if (event.error === 'network') {
        errorMsg = tr(
          'Speech recognition service could not be reached. Check your internet connection or type the details below.',
          'వాయిస్ గుర్తింపు సేవ అందుబాటులో లేదు. ఇంటర్నెట్ తనిఖీ చేయండి లేదా క్రింద టైప్ చేయండి.',
          'वॉइस पहचान सेवा उपलब्ध नहीं है। इंटरनेट जांचें या नीचे टाइप करें।'
        );
      } else {
        errorMsg = tr(
          `Voice capture stopped (${event.error}). Try again or type the details below.`,
          `వాయిస్ ఇన్‌పుట్ ఆగిపోయింది (${event.error}). మళ్ళీ ప్రయత్నించండి లేదా క్రింద టైప్ చేయండి.`,
          `वॉइस इनपुट रुक गया (${event.error})। पुनः प्रयास करें या नीचे टाइप करें।`
        );
      }
      setVoiceStatus('error');
      setVoiceFeedback(errorMsg);
      showToast(errorMsg);
    };

    rec.onend = () => {
      if (activeRecognitionRef.current === rec) {
        activeRecognitionRef.current = null;
      }
      setIsListeningVoice(false);
      setVoiceInterimText('');
      if (!receivedVoiceResultRef.current) {
        setVoiceStatus((prev) => (prev === 'listening' ? 'idle' : prev));
        setVoiceFeedback((prev) => (prev.startsWith('Listening') || prev.startsWith('వింటోంది') || prev.startsWith('सुन रहा') ? '' : prev));
      }
    };

    try {
      rec.start();
    } catch (err) {
      activeRecognitionRef.current = null;
      setIsListeningVoice(false);
      setVoiceInterimText('');
      const msg =
        err instanceof Error && err.message
          ? tr(
              `Could not start microphone: ${err.message}`,
              `మైక్రోఫోన్ ప్రారంభించలేకపోయాము: ${err.message}`,
              `माइक्रोफ़ोन शुरू नहीं हो सका: ${err.message}`
            )
          : tr(
              'Could not start microphone. Please allow mic permission and try again.',
              'మైక్రోఫోన్ ప్రారంభించలేకపోయాము. దయచేసి మైక్ అనుమతి ఇచ్చి మళ్ళీ ప్రయత్నించండి.',
              'माइक्रोफ़ोन शुरू नहीं हो सका। कृपया अनुमति दें और पुनः प्रयास करें।'
            );
      setVoiceStatus('error');
      setVoiceFeedback(msg);
      showToast(msg);
    }
  };

  // Custom varieties added by farmers/buyers (stored in localStorage + merged from saved DB records)
  const [customVarietiesByCrop, setCustomVarietiesByCrop] = useState<Record<string, string[]>>(
    () => {
      try {
        const raw = localStorage.getItem('rythumitra_custom_varieties');
        return raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
      } catch {
        return {};
      }
    }
  );

  const handleAddCustomVariety = useCallback((cropName: string, varietyName: string) => {
    const cropKey = cropName.trim().toLowerCase();
    const trimmedVar = varietyName.trim();
    if (!cropKey || !trimmedVar) return;
    setCustomVarietiesByCrop((prev) => {
      const existing = prev[cropKey] || [];
      if (existing.some((v) => v.toLowerCase() === trimmedVar.toLowerCase())) {
        return prev;
      }
      const next = { ...prev, [cropKey]: [...existing, trimmedVar] };
      try {
        localStorage.setItem('rythumitra_custom_varieties', JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  }, []);

  const getMergedVarietiesForCrop = useCallback(
    (cropName: string): string[] => {
      const list: string[] = [];
      const seen = new Set<string>();
      const pushUnique = (name?: string) => {
        const trimmed = (name || '').trim();
        if (!trimmed) return;
        const k = trimmed.toLowerCase();
        if (!seen.has(k)) {
          seen.add(k);
          list.push(trimmed);
        }
      };

      getVarietiesForCrop(cropName).forEach((v) => pushUnique(v.varietyEn));

      const cropKey = cropName.trim().toLowerCase();
      (customVarietiesByCrop[cropKey] || []).forEach(pushUnique);

      farmerCrops
        .filter((c) => c.cropName.toLowerCase() === cropKey)
        .forEach((c) => pushUnique(c.variety));
      buyerRequirements
        .filter((r) => r.cropName.toLowerCase() === cropKey)
        .forEach((r) => pushUnique(r.variety));
      tradeRequests
        .filter((o) => o.cropName.toLowerCase() === cropKey)
        .forEach((o) => pushUnique(o.variety));

      return list;
    },
    [customVarietiesByCrop, farmerCrops, buyerRequirements, tradeRequests]
  );

  // Variety lists & live quality pricing checks
  const newCropVarietyOptions = useMemo(
    () => getMergedVarietiesForCrop(newCropName),
    [getMergedVarietiesForCrop, newCropName]
  );
  const reqVarietyOptions = useMemo(
    () => getMergedVarietiesForCrop(reqCropName),
    [getMergedVarietiesForCrop, reqCropName]
  );

  const newCropQualityPricing = useMemo(
    () => getVarietyQualityPricing(newCropName, newCropVariety, newCropQuality, markets),
    [newCropName, newCropVariety, newCropQuality, markets]
  );

  const isLowQualityPriceTooHigh =
    newCropQualityPricing.requiresDecrease &&
    newCropPrice > newCropQualityPricing.maxAllowedPricePerKg;

  const isCropPriceAboveFairMax =
    newCropPrice > newCropQualityPricing.maxAllowedPricePerKg;

  const isCropPriceBelowFairMin =
    newCropPrice > 0 && newCropPrice < newCropQualityPricing.minFairPricePerKg;

  // Reset selected variety only when the selected crop itself changes
  const prevFarmerCropRef = useRef(newCropName);
  useEffect(() => {
    if (prevFarmerCropRef.current === newCropName) return;
    prevFarmerCropRef.current = newCropName;
    const opts = getMergedVarietiesForCrop(newCropName);
    setNewCropVariety(opts[0] || '');
  }, [newCropName, getMergedVarietiesForCrop]);

  const prevReqCropRef = useRef(reqCropName);
  useEffect(() => {
    if (prevReqCropRef.current === reqCropName) return;
    prevReqCropRef.current = reqCropName;
    const opts = getMergedVarietiesForCrop(reqCropName);
    setReqVariety(opts[0] || '');
  }, [reqCropName, getMergedVarietiesForCrop]);

  // Farmer: Add Crop Listing via backend API
  const handleAddFarmerCrop = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const trimmedCrop = newCropName.trim();
    if (!trimmedCrop) return;
    if (isLowQualityPriceTooHigh) {
      showToast(
        tr(
          `Low quality (${newCropQuality}) price is too high. Please reduce to ₹${newCropQualityPricing.maxAllowedPricePerKg}/kg or less.`,
          `తక్కువ నాణ్యత (${translateGrade(newCropQuality, 'te')}) కు ధర ఎక్కువగా ఉంది. దయచేసి ₹${newCropQualityPricing.maxAllowedPricePerKg}/కిలో లేదా అంతకంటే తక్కువకు తగ్గించండి.`,
          `कम गुणवत्ता (${translateGrade(newCropQuality, 'hi')}) के लिए भाव अधिक है। कृपया ₹${newCropQualityPricing.maxAllowedPricePerKg}/किग्रा या कम करें।`
        )
      );
      return;
    }
    try {
      const res = await api.createCrop({
        cropName: trimmedCrop,
        variety: newCropVariety.trim() || undefined,
        quantityKg: Math.max(10, newCropQty),
        quality: newCropQuality,
        expectedPricePerKg: Math.max(1, newCropPrice),
        harvestDate: newCropHarvestDate,
        farmLocation:
          newCropLocation.trim() ||
          `${currentUser.address.villageOrTown}, ${currentUser.address.city}`,
      });
      setFarmerCrops((prev) => [res.crop, ...prev]);
      handleAddCustomCrop(trimmedCrop);
      if (res.crop.variety) handleAddCustomVariety(trimmedCrop, res.crop.variety);
      setVoiceQuickText('');
      setVoiceMatchedFields([]);
      setVoiceStatus('idle');
      setVoiceFeedback('');
      showToast(
        tr(
          `Published ${res.crop.quantityKg} kg ${translateCrop(res.crop.cropName, 'en')}${res.crop.variety ? ` (${res.crop.variety})` : ''} to your active crop listings.`,
          `${res.crop.quantityKg} కిలోల ${translateCrop(res.crop.cropName, 'te')}${res.crop.variety ? ` (${translateVariety(res.crop.variety, 'te')})` : ''} మీ పంటల జాబితాలో ప్రచురించబడింది.`,
          `${res.crop.quantityKg} किग्रा ${translateCrop(res.crop.cropName, 'hi')}${res.crop.variety ? ` (${translateVariety(res.crop.variety, 'hi')})` : ''} आपकी फसल सूची में प्रकाशित हो गई।`
        )
      );
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to list crop.');
    }
  };

  const handleDeleteFarmerCrop = async (cropId: string) => {
    try {
      await api.deleteCrop(cropId);
      setFarmerCrops((prev) => prev.filter((item) => item.id !== cropId));
      showToast(tr('Crop listing removed.', 'పంట జాబితా తొలగించబడింది.', 'फसल सूची हटाई गई।'));
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to delete listing.');
    }
  };

  // Buyer: Add Requirement via backend API
  const handleAddBuyerRequirement = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    const trimmedCrop = reqCropName.trim();
    if (!trimmedCrop) return;
    try {
      const res = await api.createRequirement({
        cropName: trimmedCrop,
        variety: reqVariety.trim() || undefined,
        requiredQuantityKg: Math.max(10, reqQty),
        requiredQuality: reqQuality,
        expectedPricePerKg: Math.max(1, reqBudget),
        deliveryDate: reqDeliveryDate,
        buyerLocation:
          reqLocation.trim() || `${currentUser.address.villageOrTown}, ${currentUser.address.city}`,
        additionalRequirements:
          reqNotes.trim() || 'Direct weighbridge settlement upon quality verification.',
      });
      setBuyerRequirements((prev) => [res.requirement, ...prev]);
      handleAddCustomCrop(trimmedCrop);
      if (res.requirement.variety) handleAddCustomVariety(trimmedCrop, res.requirement.variety);
      showToast(
        tr(
          `Published requirement for ${res.requirement.requiredQuantityKg} kg ${translateCrop(res.requirement.cropName, 'en')}.`,
          `${res.requirement.requiredQuantityKg} కిలోల ${translateCrop(res.requirement.cropName, 'te')} కొనుగోలు అవసరం ప్రచురించబడింది.`,
          `${res.requirement.requiredQuantityKg} किग्रा ${translateCrop(res.requirement.cropName, 'hi')} की खरीद आवश्यकता प्रकाशित हुई।`
        )
      );
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to publish requirement.');
    }
  };

  // Send Trade Offer: Farmer -> Buyer
  const handleSendRequestToBuyer = async (
    buyer: BuyerRequirement,
    qtyKg: number,
    offeredPrice: number
  ) => {
    if (!currentUser) return;
    try {
      const res = await api.createOffer({
        receiverId: buyer.buyerId,
        cropName: buyer.cropName,
        variety: buyer.variety,
        quantityKg: qtyKg,
        quality: buyer.requiredQuality,
        offeredPricePerKg: offeredPrice,
        relatedListingId: buyer.id,
        notes: `Direct supply offer from ${currentUser.fullName} (${currentUser.address.city}) for ${qtyKg} kg ${buyer.cropName}${buyer.variety ? ` (${buyer.variety})` : ''} at ₹${offeredPrice}/kg.`,
      });
      setTradeRequests((prev) => [res.order, ...prev]);
      navigateToPage('trade');
      showToast(
        res.fairness.isBelowFairRange
          ? tr(
              `Offer ${res.order.id} sent! Warning: ₹${offeredPrice}/kg is below fair mandi minimum ₹${res.fairness.fairMinPerKg}/kg.`,
              `అభ్యర్థన ${res.order.id} పంపబడింది! హెచ్చరిక: ₹${offeredPrice}/కిలో సరైన ధర ₹${res.fairness.fairMinPerKg}/కిలో కంటే తక్కువగా ఉంది.`,
              `प्रस्ताव ${res.order.id} भेजा गया! चेतावनी: ₹${offeredPrice}/किग्रा उचित भाव ₹${res.fairness.fairMinPerKg}/किग्रा से कम है।`
            )
          : tr(
              `Trade offer ${res.order.id} sent to ${buyer.buyerOrganization}!`,
              `${buyer.buyerOrganization} కు అభ్యర్థన ${res.order.id} పంపబడింది!`,
              `${buyer.buyerOrganization} को प्रस्ताव ${res.order.id} भेजा गया!`
            )
      );
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to send offer.');
    }
  };

  // Send Custom Trade Offer: Buyer -> Farmer
  const handleSubmitBuyerOfferToFarmer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !activeOfferTarget) return;
    try {
      const res = await api.createOffer({
        receiverId: activeOfferTarget.farmerId,
        cropName: activeOfferTarget.cropName,
        variety: activeOfferTarget.variety,
        quantityKg: Math.max(10, offerQtyInput),
        quality: activeOfferTarget.quality,
        offeredPricePerKg: Math.max(1, offerPriceInput),
        relatedListingId: activeOfferTarget.id,
        notes: `Purchase offer from ${currentUser.fullName} (${currentUser.address.city}) for ${offerQtyInput} kg ${activeOfferTarget.cropName}${activeOfferTarget.variety ? ` (${activeOfferTarget.variety})` : ''} at ₹${offerPriceInput}/kg.`,
      });
      setTradeRequests((prev) => [res.order, ...prev]);
      setActiveOfferTarget(null);
      navigateToPage('trade');
      showToast(
        res.fairness.isBelowFairRange
          ? tr(
              `Offer ${res.order.id} sent with Low-Offer Warning (Fair min: ₹${res.fairness.fairMinPerKg}/kg).`,
              `అభ్యర్థన ${res.order.id} తక్కువ-ధర హెచ్చరికతో పంపబడింది.`,
              `कम-भाव चेतावनी के साथ प्रस्ताव ${res.order.id} भेजा गया।`
            )
          : tr(
              `Purchase offer ${res.order.id} sent to ${activeOfferTarget.farmerName}!`,
              `రైతు ${activeOfferTarget.farmerName} కు కొనుగోలు అభ్యర్థన ${res.order.id} పంపబడింది!`,
              `किसान ${activeOfferTarget.farmerName} को खरीद प्रस्ताव ${res.order.id} भेजा गया!`
            )
      );
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to submit offer.');
    }
  };

  const handleUpdateRequestStatus = async (
    requestId: string,
    newStatus: 'Accepted' | 'Picked Up' | 'Delivered' | 'Rejected' | 'Cancelled'
  ) => {
    try {
      const res = await api.updateOrderStatus(requestId, newStatus);
      setTradeRequests((prev) => prev.map((r) => (r.id === requestId ? res.order : r)));
      showToast(
        tr(
          `Order ${requestId} updated to ${newStatus}.`,
          `ఆర్డర్ ${requestId} స్థితి ${newStatus} గా మార్చబడింది.`,
          `ऑर्डर ${requestId} की स्थिति ${newStatus} हो गई।`
        )
      );
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Could not update order status.');
    }
  };

  const handlePayOrder = async (orderId: string, method: PaymentReceipt['method']) => {
    try {
      const res = await api.payOrderSandbox(orderId, method);
      setTradeRequests((prev) => prev.map((r) => (r.id === orderId ? res.order : r)));
      showToast(
        tr(
          `Razorpay Sandbox Payment confirmed! Receipt ${res.receipt.receiptId} generated.`,
          `రేజర్‌పే శాండ్‌బాక్స్ చెల్లింపు పూర్తయింది! రసీదు ${res.receipt.receiptId} సిద్ధం.`,
          `रेज़रपे सैंडबॉक्स भुगतान सफल! रसीद ${res.receipt.receiptId} तैयार है।`
        )
      );
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Payment failed.');
    }
  };

  const handlePayAdvance = async (
    orderId: string,
    method: PaymentReceipt['method'],
    advancePercent: number
  ) => {
    try {
      const res = await api.payOrderAdvance(orderId, method, advancePercent);
      setTradeRequests((prev) => prev.map((r) => (r.id === orderId ? res.order : r)));
      showToast(
        tr(
          `Advance ${advancePercent}% (${formatCurrency(res.advanceReceipt.amountInr)}) paid to farmer! Receipt ${res.advanceReceipt.receiptId}.`,
          `రైతుకు ${advancePercent}% అడ్వాన్స్ (${formatCurrency(res.advanceReceipt.amountInr)}) చెల్లించబడింది! రసీదు ${res.advanceReceipt.receiptId}.`,
          `किसान को ${advancePercent}% अग्रिम (${formatCurrency(res.advanceReceipt.amountInr)}) भुगतान सफल! रसीद ${res.advanceReceipt.receiptId}.`
        )
      );
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Advance payment failed.');
    }
  };

  const handleRateOrder = async (orderId: string, stars: number, comment: string) => {
    try {
      const res = await api.rateOrder(orderId, stars, comment);
      setTradeRequests((prev) => prev.map((r) => (r.id === orderId ? res.order : r)));
      setUsers((prev) => prev.map((u) => (u.id === res.buyer.id ? res.buyer : u)));
      showToast(
        res.buyer.flaggedLowRating
          ? tr(
              `Rating submitted (${stars}★). Buyer avg fell below 3★ and has been auto-flagged.`,
              `రేటింగ్ (${stars}★) సేవ్ చేయబడింది. 3★ కంటే తక్కువ ఉన్నందున కొనుగోలుదారు ఫ్లాగ్ చేయబడ్డారు.`,
              `रेटिंग (${stars}★) सहेजी गई। औसत 3★ से कम होने पर खरीदार को फ्लैग किया गया।`
            )
          : tr(
              `Submitted ${stars}★ buyer rating for order ${orderId}.`,
              `ఆర్డర్ ${orderId} కు ${stars}★ రేటింగ్ ఇవ్వబడింది.`,
              `ऑर्डर ${orderId} के लिए ${stars}★ रेटिंग दर्ज की गई।`
            )
      );
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to submit rating.');
    }
  };

  const handleRaiseDispute = async (
    orderId: string,
    reason: string,
    description: string,
    evidenceUrl?: string
  ) => {
    try {
      const res = await api.createDispute({
        orderId,
        reason,
        description,
        evidenceUrl: evidenceUrl?.trim() || undefined,
      });
      setTradeRequests((prev) => prev.map((r) => (r.id === orderId ? res.order : r)));
      setDisputes((prev) => [res.dispute, ...prev]);
      showToast(
        tr(
          `Dispute ${res.dispute.id} opened within 48h window. Track it in Trust & Quality.`,
          `48 గంటల లోపు వివాదం ${res.dispute.id} నమోదైంది. ట్రస్ట్ & నాణ్యత పేజీలో చూడండి.`,
          `48 घंटे के भीतर विवाद ${res.dispute.id} दर्ज किया गया। ट्रस्ट और गुणवत्ता पृष्ठ में देखें।`
        )
      );
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Could not raise dispute.');
    }
  };

  const handleSendChatMessage = async (requestId: string, text: string) => {
    try {
      const res = await api.sendOrderMessage(requestId, text);
      setTradeRequests((prev) => prev.map((r) => (r.id === requestId ? res.order : r)));
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to send message.');
    }
  };

  // Market Admin Handlers
  const handleAddMarket = async (newMarket: MarketRecord) => {
    try {
      const res = await api.createMarket({
        marketName: newMarket.marketName,
        marketLocation: newMarket.marketLocation,
        city: newMarket.city,
        district: newMarket.district,
        state: newMarket.state,
        pinCode: newMarket.pinCode,
      });
      setMarkets((prev) => [res.market, ...prev]);
      showToast(tr('Market yard created.', 'మార్కెట్ యార్డ్ నమోదైంది.', 'मंडी यार्ड बनाया गया।'));
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to create market.');
    }
  };

  const handleAddOrUpdateCropPrice = async (
    marketId: string,
    cropName: string,
    pricePerKg: number,
    unit: PriceUnit,
    marketFeePercent: number
  ) => {
    try {
      const res = await api.updateMarketPrice(marketId, {
        cropName,
        pricePerKg,
        unit,
        marketFeePercent,
      });
      setMarkets((prev) => prev.map((m) => (m.id === marketId ? res.market : m)));
      handleAddCustomCrop(cropName);
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Failed to update price.');
    }
  };

  // Main Admin Handlers
  const handleToggleApproveMarketAdmin = async (userId: string, approved: boolean) => {
    try {
      const res = await api.approveMarketAdmin(userId, approved);
      setUsers((prev) => prev.map((u) => (u.id === userId ? res.user : u)));
      if (currentUser?.id === userId) setCurrentUser(res.user);
      showToast(
        tr(
          `Market Administrator authorization updated to ${approved ? 'Approved' : 'Pending'}.`,
          'మార్కెట్ అడ్మినిస్ట్రేటర్ ఆమోద స్థితి నవీకరించబడింది.',
          `मंडी प्रशासक की स्वीकृति स्थिति ${approved ? 'स्वीकृत' : 'लंबित'} की गई।`
        )
      );
    } catch (err: unknown) {
      showToast(err instanceof Error ? err.message : 'Approval update failed.');
    }
  };

  // Flattened Market Price Comparison Rows with Distance, Transport & Net Earnings
  const marketComparisonRows = useMemo(() => {
    if (!currentUser) return [];
    const userLocText = `${currentUser.address.villageOrTown} ${currentUser.address.city} ${currentUser.address.district}`;
    const refQtyKg = 1000;
    const vehicle = selectRecommendedVehicle(refQtyKg);

    const rows: Array<{
      id: string;
      marketId: string;
      marketName: string;
      location: string;
      district: string;
      state: string;
      pinCode: string;
      cropName: string;
      qualityAccepted: CropQuality[];
      pricePerKg: number;
      pricePerQuintal: number;
      unit: PriceUnit;
      lastUpdated: string;
      distanceKm: number;
      transportCost: number;
      marketFeeCost: number;
      spoilageCost: number;
      grossRevenue: number;
      netEarnings: number;
      netRatioPct: number;
    }> = [];

    for (const m of markets) {
      if (selectedMarketFilter === 'ap_only' && m.state.toLowerCase() !== 'andhra pradesh') continue;
      if (
        selectedMarketFilter !== 'all' &&
        selectedMarketFilter !== 'ap_only' &&
        m.id !== selectedMarketFilter
      ) {
        continue;
      }
      const distKm = estimateRoadDistanceKm(
        userLocText,
        `${m.marketLocation} ${m.city} ${m.district}`,
        currentUser.address.pinCode,
        m.pinCode
      );
      for (const c of m.crops) {
        const q = searchCropQuery.trim().toLowerCase();
        if (
          q &&
          !c.cropName.toLowerCase().includes(q) &&
          !translateCrop(c.cropName, 'en').toLowerCase().includes(q) &&
          !translateCrop(c.cropName, 'te').toLowerCase().includes(q) &&
          !translateCrop(c.cropName, 'hi').toLowerCase().includes(q)
        ) {
          continue;
        }
        const gross = refQtyKg * c.pricePerKg;
        const transportCost = distKm * vehicle.ratePerKm;
        const loadingCost = vehicle.loadingChargePerTon;
        const feeCost = Math.round((gross * c.marketFeePercent) / 100);
        const isPerishable =
          c.cropName.toLowerCase().includes('tomato') ||
          c.cropName.toLowerCase().includes('green chilli') ||
          c.cropName.toLowerCase().includes('onion');
        const spoilagePct = isPerishable
          ? Math.min(12, +(0.4 + (distKm / 100) * 0.92).toFixed(1))
          : Math.min(5, +(0.2 + (distKm / 100) * 0.3).toFixed(1));
        const spoilageCost = Math.round((gross * spoilagePct) / 100);
        const netEarnings = Math.round(
          gross - transportCost - loadingCost - feeCost - spoilageCost
        );
        const netRatioPct = gross > 0 ? Math.max(0, Math.round((netEarnings / gross) * 100)) : 0;

        rows.push({
          id: `${m.id}-${c.id}`,
          marketId: m.id,
          marketName: m.marketName,
          location: `${m.marketLocation}, ${m.city}`,
          district: m.district,
          state: m.state,
          pinCode: m.pinCode,
          cropName: c.cropName,
          qualityAccepted: c.qualityAccepted,
          pricePerKg: c.pricePerKg,
          pricePerQuintal: c.pricePerQuintal,
          unit: c.unit,
          lastUpdated: c.lastUpdated,
          distanceKm: distKm,
          transportCost,
          marketFeeCost: feeCost + loadingCost,
          spoilageCost,
          grossRevenue: gross,
          netEarnings,
          netRatioPct,
        });
      }
    }

    return rows.sort((a, b) => {
      switch (marketSortBy) {
        case 'highest_net':
          return b.netEarnings - a.netEarnings;
        case 'highest_price':
          return b.pricePerKg - a.pricePerKg;
        case 'lowest_price':
          return a.pricePerKg - b.pricePerKg;
        case 'nearest':
          return a.distanceKm - b.distanceKm;
        case 'lowest_transport':
          return a.transportCost - b.transportCost;
        default:
          return b.netEarnings - a.netEarnings;
      }
    });
  }, [currentUser, markets, selectedMarketFilter, searchCropQuery, marketSortBy]);

  // Buyer offer modal real-time fair price check
  const offerModalFairness = useMemo(() => {
    if (!currentUser || !activeOfferTarget) return null;
    const guidance = buildPriceGuidance({
      cropName: activeOfferTarget.cropName,
      quality: activeOfferTarget.quality,
      originLocationText: `${currentUser.address.villageOrTown} ${currentUser.address.city}`,
      originPinCode: currentUser.address.pinCode,
      markets,
      buyers: buyerRequirements,
    });
    return evaluateOfferFairness(offerPriceInput, guidance.fairPriceRange);
  }, [currentUser, activeOfferTarget, offerPriceInput, markets, buyerRequirements]);

  if (!currentUser) {
    return (
      <MotionConfig reducedMotion="user">
        <AuthGate
          lang={lang}
          onChangeLang={setLang}
          users={users}
          onSignIn={handleSignIn}
          onRegisterUser={handleRegisterUser}
        />
      </MotionConfig>
    );
  }

  const t = UI_TEXT[lang];
  const myRequestsCount = tradeRequests.filter(
    (r) =>
      (r.receiverId === currentUser.id || r.senderId === currentUser.id) && r.status === 'Pending'
  ).length;

  const navItems: Array<{ id: ActivePage; label: string; icon: React.ReactNode }> = [
    { id: 'dashboard', label: t.navDashboard, icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'market_prices', label: t.navMarketPrices, icon: <TrendingUp className="w-4 h-4" /> },
  ];

  if (currentUser.role === 'farmer') {
    navItems.push(
      {
        id: 'price_guidance',
        label: tr('Fair Price & Forecast', 'సరైన ధర & అంచనా', 'उचित भाव और पूर्वानुमान'),
        icon: <LineChart className="w-4 h-4" />,
      },
      { id: 'my_crops', label: t.navMyCrops, icon: <PackagePlus className="w-4 h-4" /> },
      { id: 'profit_calc', label: t.navProfitCalc, icon: <Calculator className="w-4 h-4" /> },
      { id: 'buyer_requirements', label: t.navFindBuyers, icon: <Users className="w-4 h-4" /> },
      {
        id: 'trade',
        label: `${tr('Trade', 'వ్యాపారం', 'व्यापार')}${myRequestsCount > 0 ? ` (${myRequestsCount})` : ''}`,
        icon: <Handshake className="w-4 h-4" />,
      },
      {
        id: 'trust_quality',
        label: tr('Photo Grade & Disputes', 'ఫోటో గ్రేడ్ & వివాదాలు', 'फोटो ग्रेड और विवाद'),
        icon: <BadgeCheck className="w-4 h-4" />,
      }
    );
  } else if (currentUser.role === 'buyer') {
    navItems.push(
      { id: 'my_requirements', label: t.navMyRequirements, icon: <PackagePlus className="w-4 h-4" /> },
      { id: 'find_farmers', label: t.navFindFarmers, icon: <Users className="w-4 h-4" /> },
      {
        id: 'trade',
        label: `${tr('Trade', 'వ్యాపారం', 'व्यापार')}${myRequestsCount > 0 ? ` (${myRequestsCount})` : ''}`,
        icon: <Handshake className="w-4 h-4" />,
      },
      {
        id: 'trust_quality',
        label: tr('Verify KYC & Disputes', 'KYC ధృవీకరణ & వివాదాలు', 'KYC सत्यापन और विवाद'),
        icon: <BadgeCheck className="w-4 h-4" />,
      }
    );
  } else if (currentUser.role === 'market_admin') {
    navItems.push(
      {
        id: 'manage_markets',
        label: t.navManageMarkets,
        icon: <UserCheck className="w-4 h-4" />,
      },
      {
        id: 'trust_quality',
        label: tr('Quality & Disputes', 'నాణ్యత & వివాదాలు', 'गुणवत्ता और विवाद'),
        icon: <BadgeCheck className="w-4 h-4" />,
      },
      {
        id: 'audit_logs',
        label: tr('Admin Center (8 Modules)', 'అడ్మిన్ సెంటర్ (8 విభాగాలు)', 'प्रशासन केंद्र (8 मॉड्यूल)'),
        icon: <ShieldCheck className="w-4 h-4" />,
      }
    );
  }

  navItems.push({ id: 'profile', label: t.navProfile, icon: <UserCog className="w-4 h-4" /> });

  const visibleDashMarketRows = showAllDashMarkets
    ? marketComparisonRows
    : marketComparisonRows.slice(0, 15);

  const quickActions: Array<{
    id: ActivePage;
    title: string;
    subtitle: string;
    icon: React.ReactNode;
    primary?: boolean;
  }> =
    currentUser.role === 'farmer'
      ? [
          {
            id: 'my_crops',
            title: t.addCropTitle,
            subtitle: tr('List crop & variety in <1 min', 'నిమిషంలోపు పంట నమోదు', '1 मिनट में फसल सूचीबद्ध करें'),
            icon: <PackagePlus className="w-5 h-5" aria-hidden="true" />,
            primary: true,
          },
          {
            id: 'price_guidance',
            title: tr('Fair Price & Forecast', 'సరైన ధర & అంచనా', 'उचित भाव और पूर्वानुमान'),
            subtitle: tr('data.gov.in ranges & 7-day trend', 'data.gov.in ధర పరిధి & అంచనా', 'data.gov.in भाव सीमा और ट्रेंड'),
            icon: <LineChart className="w-5 h-5" aria-hidden="true" />,
          },
          {
            id: 'profit_calc',
            title: t.navProfitCalc,
            subtitle: tr('Farmer only · net take-home profit', 'రైతుకు మాత్రమే · నికర లాభం', 'केवल किसान · शुद्ध लाभ'),
            icon: <Calculator className="w-5 h-5" aria-hidden="true" />,
          },
          {
            id: 'trade',
            title: `${tr('Trade', 'వ్యాపారం', 'व्यापार')}${myRequestsCount > 0 ? ` (${myRequestsCount})` : ''}`,
            subtitle: tr('Requests, orders, tracking & chat', 'అభ్యర్థనలు, ఆర్డర్లు, ట్రాకింగ్ & చాట్', 'अनुरोध, ऑर्डर, ट्रैकिंग और चैट'),
            icon: <Handshake className="w-5 h-5" aria-hidden="true" />,
          },
        ]
      : currentUser.role === 'buyer'
      ? [
          {
            id: 'find_farmers',
            title: t.navFindFarmers,
            subtitle: tr('Search crops & varieties nearby', 'దగ్గరి పంటలు & రకాలు వెతకండి', 'नजदीकी फसलें व किस्में खोजें'),
            icon: <Users className="w-5 h-5" aria-hidden="true" />,
            primary: true,
          },
          {
            id: 'my_requirements',
            title: t.addRequirementTitle,
            subtitle: tr('Post variety & quality demand', 'పంట & రకం అవసరం పోస్ట్ చేయండి', 'किस्म व गुणवत्ता मांग लिखें'),
            icon: <PackagePlus className="w-5 h-5" aria-hidden="true" />,
          },
          {
            id: 'trade',
            title: `${tr('Trade', 'వ్యాపారం', 'व्यापार')}${myRequestsCount > 0 ? ` (${myRequestsCount})` : ''}`,
            subtitle: tr('Requests, orders, tracking & chat', 'అభ్యర్థనలు, ఆర్డర్లు, ట్రాకింగ్ & చాట్', 'अनुरोध, ऑर्डर, ट्रैकिंग और चैट'),
            icon: <Handshake className="w-5 h-5" aria-hidden="true" />,
          },
          {
            id: 'trust_quality',
            title: tr('Verify KYC & Disputes', 'KYC ధృవీకరణ & వివాదాలు', 'KYC सत्यापन और विवाद'),
            subtitle: tr('Phone OTP & GSTIN verification', 'ఫోన్ OTP & GSTIN ధృవీకరణ', 'फोन OTP और GSTIN सत्यापन'),
            icon: <BadgeCheck className="w-5 h-5" aria-hidden="true" />,
          },
        ]
      : [
          {
            id: 'manage_markets',
            title: t.navManageMarkets,
            subtitle: tr('Update official mandi prices', 'అధికారిక మార్కెట్ ధరల నవీకరణ', 'आधिकारिक मंडी भाव अपडेट करें'),
            icon: <UserCheck className="w-5 h-5" aria-hidden="true" />,
            primary: true,
          },
          {
            id: 'trust_quality',
            title: tr('Quality & Disputes', 'నాణ్యత & వివాదాలు', 'गुणवत्ता और विवाद'),
            subtitle: tr('Inspect disputes & photo grades', 'వివాదాలు & ఫోటో గ్రేడ్', 'विवाद और फोटो ग्रेड'),
            icon: <BadgeCheck className="w-5 h-5" aria-hidden="true" />,
          },
          {
            id: 'audit_logs',
            title: tr('Admin Center (8 Modules)', 'అడ్మిన్ సెంటర్ (8 విభాగాలు)', 'प्रशासन केंद्र (8 मॉड्यूल)'),
            subtitle: tr(
              'Users, KYC, listings, orders, disputes, ratings & logs',
              'వినియోగదారులు, KYC, ఆర్డర్లు, వివాదాలు & లాగ్స్',
              'उपयोगकर्ता, KYC, ऑर्डर, विवाद, रेटिंग व लॉग'
            ),
            icon: <ShieldCheck className="w-5 h-5" aria-hidden="true" />,
          },
          {
            id: 'market_prices',
            title: t.navMarketPrices,
            subtitle: tr('View AP APMC yard.csv prices', 'AP yard.csv మార్కెట్ ధరలు', 'AP yard.csv मंडी भाव देखें'),
            icon: <TrendingUp className="w-5 h-5" aria-hidden="true" />,
          },
        ];

  const displayedFarmerCropsForBuyer =
    searchResults ||
    farmerCrops.map((fc) => ({
      ...fc,
      distanceKm: estimateRoadDistanceKm(
        `${currentUser.address.villageOrTown} ${currentUser.address.city}`,
        `${fc.farmLocation} ${fc.city} ${fc.district}`,
        currentUser.address.pinCode,
        fc.farmerAddress.pinCode
      ),
    }));

  const bestMarketRow = marketComparisonRows[0];
  const dashboardSpeakSummary = bestMarketRow
    ? tr(
        `Namaskaram ${currentUser.fullName}. Best net earnings today is ${bestMarketRow.netEarnings} rupees for 1000 kilograms of ${bestMarketRow.cropName} at ${bestMarketRow.marketName}.`,
        `నమస్కారం ${translateLocation(currentUser.fullName, 'te')}. ఈరోజు 1000 కిలోల ${translateCrop(bestMarketRow.cropName, 'te')} కు ${translateMarketName(bestMarketRow.marketName, 'te')} లో ఉత్తమ నికర ఆదాయం ${bestMarketRow.netEarnings} రూపాయలు.`,
        `नमस्कार ${translateLocation(currentUser.fullName, 'hi')}। आज 1000 किलो ${translateCrop(bestMarketRow.cropName, 'hi')} के लिए ${translateMarketName(bestMarketRow.marketName, 'hi')} में सबसे अधिक शुद्ध आय ${bestMarketRow.netEarnings} रुपये है।`
      )
    : tr(
        `Welcome to RythuMitra, ${currentUser.fullName}.`,
        `రైతుమిత్రకు స్వాగతం, ${translateLocation(currentUser.fullName, 'te')}.`,
        `रैतुमित्र में आपका स्वागत है, ${translateLocation(currentUser.fullName, 'hi')}.`
      );

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-[#F7F4EE] text-[#17231C] flex flex-col overflow-x-hidden">
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      {/* Top Bar: Compact on 360px Mobile, Left Hamburger + Title + 3-Way Language Switch */}
      <header className="flex flex-wrap items-center justify-between gap-2 px-3 sm:px-6 py-2.5 bg-white border-b border-[#E4DEC9] sticky top-0 z-40">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setIsNavMenuOpen((prev) => !prev)}
            aria-label={isNavMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={isNavMenuOpen}
            className={`w-10 h-10 rounded-xl border flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
              isNavMenuOpen
                ? 'bg-[#0F3D2A] text-white border-[#0F3D2A] shadow-xs'
                : 'bg-[#FAF8F3] text-[#0F3D2A] border-[#DFD7C2] hover:bg-[#F1EDE2]'
            }`}
          >
            {isNavMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          <button
            type="button"
            onClick={() => navigateToPage('dashboard')}
            className="group flex items-center gap-2 text-base sm:text-lg font-bold tracking-tight text-[#0F3D2A] font-display min-w-0 cursor-pointer"
          >
            <div className="w-8 h-8 rounded-lg bg-[#0F3D2A] flex items-center justify-center text-amber-300 shadow-xs shrink-0">
              <Sprout className="w-4 h-4" />
            </div>
            <span className="truncate">
              {t.brandTitle} ({t.brandNative})
            </span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openOnboardingGuide}
            aria-label={tr('Replay onboarding tour', 'గైడెడ్ టూర్ చూడండి', 'गाइडेड टूर देखें')}
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 text-xs font-semibold text-[#0F3D2A] bg-[#FAF8F3] hover:bg-[#F1EDE2] border border-[#DFD7C2] rounded-lg cursor-pointer"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>{tr('Tour', 'టూర్', 'टूर')}</span>
          </button>

          <div
            role="group"
            aria-label="Language selection"
            className="inline-flex items-center gap-0.5 p-1 bg-[#F1EDE2] border border-[#DFD7C2] rounded-lg shrink-0"
          >
            {(
              [
                { id: 'en', label: 'EN' },
                { id: 'te', label: 'తెలుగు' },
                { id: 'hi', label: 'हिन्दी' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setLang(opt.id)}
                className={`relative inline-flex items-center justify-center h-8 px-2.5 sm:px-3 text-xs font-semibold leading-none rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  lang === opt.id
                    ? 'text-white'
                    : 'text-[#4A584F] hover:text-[#17231C]'
                }`}
              >
                {lang === opt.id && (
                  <motion.span
                    layoutId="headerLangIndicator"
                    transition={SPRING_SNAPPY}
                    className="absolute inset-0 rounded-md bg-[#0F3D2A] shadow-xs"
                  />
                )}
                <span className="relative z-10">{opt.label}</span>
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Workspace Body */}
      <div className="flex-1 flex flex-col lg:flex-row max-w-[1440px] w-full mx-auto relative">
        <AnimatePresence initial={false}>
          {isNavMenuOpen && (
            <>
              <motion.div
                key="nav-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22, ease: EASE_SMOOTH }}
                onClick={() => setIsNavMenuOpen(false)}
                className="fixed inset-0 bg-black/35 backdrop-blur-[2px] z-30"
              />

              <motion.aside
                key="nav-drawer"
                aria-label={tr('Navigation Menu', 'మెనూ', 'नेविगेशन मेनू')}
                initial={{ x: '-100%', opacity: 0.8 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: '-100%', opacity: 0.8 }}
                transition={SPRING_DRAWER}
                className="fixed top-[61px] left-0 bottom-0 w-[290px] max-w-[85vw] bg-white border-r border-[#E4DEC9] p-4 flex flex-col justify-between z-40 overflow-y-auto shadow-xl will-change-transform"
              >
                <div className="space-y-4">
                  <div className="flex items-center justify-between pb-2 border-b border-[#E4DEC9]">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#0F3D2A]">
                      {tr('Navigation Menu', 'మెనూ', 'नेविगेशन मेनू')}
                    </span>
                    <button
                      type="button"
                      onClick={() => setIsNavMenuOpen(false)}
                      aria-label="Close navigation"
                      className="p-1.5 rounded-lg text-[#5A675E] hover:text-[#17231C] hover:bg-[#F1EDE2] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-4 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9]">
                    <div className="text-[11px] font-mono text-[#C86D24] font-bold tracking-wider uppercase">
                      {translateRole(currentUser.role, lang)}
                    </div>
                    <div className="text-sm font-bold text-[#17231C] truncate mt-0.5">
                      {translateLocation(currentUser.fullName, lang)}
                    </div>
                    <div className="text-xs text-[#4A584F] mt-1 leading-relaxed">
                      {formatFullAddress(currentUser.address, lang)}
                    </div>
                  </div>

                  <nav aria-label="Main workspace navigation" className="flex flex-col gap-1">
                    {navItems.map((item) => {
                      const active = activePage === item.id;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => navigateToPage(item.id)}
                          className={`relative flex items-center gap-2.5 px-3.5 py-2.5 min-h-[42px] text-xs font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            active ? 'text-white' : 'text-[#36443B] hover:bg-[#F1EDE2]'
                          }`}
                        >
                          {active && (
                            <motion.div
                              layoutId="sidebarActiveSlide"
                              transition={SPRING_SNAPPY}
                              className="absolute inset-0 bg-[#0F3D2A] rounded-xl shadow-xs"
                            />
                          )}
                          <span className="relative z-10 flex items-center gap-2.5">
                            {item.icon}
                            <span>{item.label}</span>
                          </span>
                        </button>
                      );
                    })}
                  </nav>
                </div>

                <div className="pt-4 mt-6 border-t border-[#E4DEC9] space-y-2">
                  <button
                    type="button"
                    onClick={openOnboardingGuide}
                    className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 text-xs font-semibold text-[#0F3D2A] bg-[#FAF8F3] hover:bg-[#F1EDE2] border border-[#DFD7C2] rounded-xl transition-colors cursor-pointer"
                  >
                    <Compass className="w-4 h-4" />
                    <span>{tr('Replay Guided Tour', 'టూర్ మళ్ళీ చూడండి', 'गाइडेड टूर दोहराएँ')}</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full inline-flex items-center justify-center gap-2 h-10 px-4 text-xs font-semibold text-[#B91C1C] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FECACA] rounded-xl transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>{t.signOut}</span>
                  </button>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Main Viewport */}
        <main className="flex-1 p-3 sm:p-6 lg:p-8 min-w-0 overflow-x-hidden flex flex-col">
          <div aria-live="polite">
            <AnimatePresence>
              {toastBanner && (
                <motion.div
                  initial={{ opacity: 0, y: -12, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.985 }}
                  transition={{ duration: 0.22, ease: EASE_SMOOTH }}
                  className="p-3.5 rounded-xl bg-[#0F3D2A] text-white text-xs font-semibold flex items-center justify-between gap-3 shadow-md mb-4"
                >
                  <span>{toastBanner}</span>
                  <button
                    type="button"
                    onClick={() => setToastBanner('')}
                    aria-label="Dismiss notification"
                    className="text-emerald-200 hover:text-white shrink-0 cursor-pointer p-1 transition-colors"
                  >
                    ✕
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div
            id="onboarding-guide"
            ref={onboardingRef}
            tabIndex={-1}
            className="scroll-mt-24 outline-none"
          >
            <AnimatePresence>
              {showOnboarding && (
                <div className="mb-5">
                  <OnboardingTour
                    key="onboarding-tour"
                    lang={lang}
                    role={currentUser.role}
                    highlighted={onboardingHighlight}
                    onClose={handleCloseOnboarding}
                    onNavigate={(page) => navigateToPage(page as ActivePage)}
                  />
                </div>
              )}
            </AnimatePresence>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={`${activePage}-${currentUser.id}`}
              initial={{ opacity: 0, x: pageDirection * 18, y: 4 }}
              animate={{ opacity: 1, x: 0, y: 0 }}
              exit={{ opacity: 0, x: pageDirection * -14, y: -2 }}
              transition={PAGE_TRANSITION}
              className="space-y-6 will-change-transform"
            >
              {/* PAGE 1: SIMPLE & ACCESSIBLE DASHBOARD */}
              {activePage === 'dashboard' && (
                <div className="space-y-5">
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className="rm-card rounded-2xl p-4 sm:p-6 space-y-5"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-bold text-[#C86D24]">
                          <span>{translateRole(currentUser.role, lang)}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-[#0F3D2A]">
                            {translateLocation(currentUser.address.city, lang)},{' '}
                            {translateLocation(currentUser.address.district, lang)}
                          </span>
                        </div>
                        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-[#17231C] font-display leading-tight">
                          {tr(
                            `Namaskaram, ${translateLocation(currentUser.fullName, 'en')}`,
                            `నమస్కారం, ${translateLocation(currentUser.fullName, 'te')}`,
                            `नमस्कार, ${translateLocation(currentUser.fullName, 'hi')}`
                          )}
                        </h1>
                        <p className="text-xs text-[#5A675E]">
                          {tr(
                            `AP Yard data (${AP_YARD_STATS.latestDate}) · ${AP_YARD_STATS.marketCount} yards · ${AP_DATASET_STATS.rowCount} data.gov.in price range records`,
                            `AP యార్డు డేటా (${AP_YARD_STATS.latestDate}) · ${AP_YARD_STATS.marketCount} యార్డులు · ${AP_DATASET_STATS.rowCount} data.gov.in ధర రికార్డులు`,
                            `AP मंडी डेटा (${AP_YARD_STATS.latestDate}) · ${AP_YARD_STATS.marketCount} मंडियाँ · ${AP_DATASET_STATS.rowCount} data.gov.in रिकॉर्ड`
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <SpeakButton lang={lang} text={dashboardSpeakSummary} />
                        <button
                          type="button"
                          onClick={openOnboardingGuide}
                          className="min-h-[40px] px-3 text-xs font-semibold text-[#0F3D2A] bg-[#FAF8F3] border border-[#DFD7C2] rounded-xl cursor-pointer hover:bg-[#F1EDE2]"
                        >
                          {tr('Guide', 'సహాయం', 'गाइड')}
                        </button>
                      </div>
                    </div>

                    {/* 4 Large Accessible Role-Specific Quick Action Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {quickActions.map((action) => (
                        <button
                          key={action.id}
                          type="button"
                          onClick={() => navigateToPage(action.id)}
                          className={`min-h-[76px] p-4 rounded-xl text-left flex items-start gap-3 transition-colors cursor-pointer border ${
                            action.primary
                              ? 'bg-[#0F3D2A] hover:bg-[#155239] text-white border-[#0F3D2A] shadow-xs'
                              : 'bg-[#FAF8F3] hover:bg-[#EFEADF] text-[#17231C] border-[#E4DEC9]'
                          }`}
                        >
                          <span
                            className={`p-2 rounded-lg shrink-0 ${
                              action.primary
                                ? 'bg-white/15 text-amber-300'
                                : 'bg-[#E3EFE8] text-[#0F3D2A]'
                            }`}
                          >
                            {action.icon}
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-bold leading-snug">
                              {action.title}
                            </span>
                            <span
                              className={`block text-[11px] mt-0.5 leading-snug ${
                                action.primary ? 'text-stone-200' : 'text-[#5A675E]'
                              }`}
                            >
                              {action.subtitle}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  </motion.div>

                  {/* 4-Column Clean Summary Strip */}
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 items-stretch">
                    {[
                      {
                        title: tr('AP APMC Yards', 'AP APMC యార్డులు', 'AP APMC मंडियाँ'),
                        value: AP_YARD_STATS.marketCount,
                        sub: `yard.csv · ${AP_YARD_STATS.latestDate}`,
                        accent: false,
                      },
                      {
                        title: tr('data.gov.in Records', 'data.gov.in రికార్డులు', 'data.gov.in रिकॉर्ड'),
                        value: AP_DATASET_STATS.rowCount,
                        sub: `${AP_DATASET_STATS.commodityCount} ${tr('crops', 'పంటలు', 'फसलें')}`,
                        accent: false,
                      },
                      {
                        title: tr('Active Crop Lots', 'అందుబాటులో ఉన్న పంటలు', 'सक्रिय फसल लॉट'),
                        value: farmerCrops.length,
                        sub: `${buyerRequirements.length} ${tr('buyer needs', 'కొనుగోలుదారుల అవసరాలు', 'खरीदार मांग')}`,
                        accent: false,
                      },
                      {
                        title: tr('Your Trade Orders', 'మీ ఆర్డర్లు', 'आपके ऑर्डर'),
                        value: tradeRequests.length,
                        sub: `${myRequestsCount} ${tr('pending', 'పెండింగ్', 'लंबित')}`,
                        accent: true,
                      },
                    ].map((stat) => (
                      <div key={stat.title} className="rm-card rounded-2xl p-4 flex flex-col justify-between">
                        <div className="text-xs font-medium text-[#5A675E]">{stat.title}</div>
                        <div
                          className={`text-2xl font-bold font-mono tabular-nums mt-1 ${
                            stat.accent ? 'text-[#0F3D2A]' : 'text-[#17231C]'
                          }`}
                        >
                          {stat.value}
                        </div>
                        <div className="text-[11px] text-[#5A675E] mt-1">{stat.sub}</div>
                      </div>
                    ))}
                  </div>

                  {/* Clean AP Yard Market Price Table (capped at 15 rows by default for speed & simplicity) */}
                  <div className="rm-card rounded-2xl overflow-hidden">
                    <div className="p-4 sm:p-5 border-b border-[#E4DEC9] flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                      <div>
                        <h2 className="text-base sm:text-lg font-bold text-[#17231C] font-display">
                          {tr(
                            'Latest AP APMC Yard Prices (yard.csv · 19-12-2026)',
                            'తాజా AP APMC మార్కెట్ ధరలు (yard.csv · 19-12-2026)',
                            'ताज़ा AP APMC मंडी भाव (yard.csv · 19-12-2026)'
                          )}
                        </h2>
                        <p className="text-xs text-[#5A675E] mt-0.5">
                          {tr(
                            `Showing ${visibleDashMarketRows.length} of ${marketComparisonRows.length} crop quotes from ${translateLocation(currentUser.address.city, 'en')}`,
                            `${marketComparisonRows.length} ధరలలో ${visibleDashMarketRows.length} చూపిస్తున్నాము`,
                            `${marketComparisonRows.length} भावों में से ${visibleDashMarketRows.length} दिखाए जा रहे हैं`
                          )}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <div className="relative w-full sm:w-52">
                          <Search className="w-3.5 h-3.5 text-[#5A675E] absolute left-3 top-1/2 -translate-y-1/2" aria-hidden="true" />
                          <input
                            type="text"
                            aria-label={t.searchCropPlaceholder}
                            value={searchCropQuery}
                            onChange={(e) => setSearchCropQuery(e.target.value)}
                            placeholder={t.searchCropPlaceholder}
                            className="h-10 pl-8 pr-3 text-xs rm-input rounded-lg w-full"
                          />
                        </div>

                        <select
                          aria-label={t.allMarkets}
                          value={selectedMarketFilter}
                          onChange={(e) => setSelectedMarketFilter(e.target.value)}
                          className="h-10 px-3 text-xs rm-input rounded-lg flex-1 sm:flex-none max-w-full sm:max-w-[200px]"
                        >
                          <option value="all">{t.allMarkets}</option>
                          <option value="ap_only">
                            {tr(
                              'Andhra Pradesh Only',
                              'ఆంధ్రప్రదేశ్ మాత్రమే',
                              'केवल आंध्र प्रदेश'
                            )}
                          </option>
                          {markets.slice(0, 40).map((m) => (
                            <option key={m.id} value={m.id}>
                              {translateMarketName(m.marketName, lang)}
                            </option>
                          ))}
                        </select>

                        <select
                          aria-label={t.sortHighestNet}
                          value={marketSortBy}
                          onChange={(e) => setMarketSortBy(e.target.value as typeof marketSortBy)}
                          className="h-10 px-3 text-xs font-semibold rm-input rounded-lg flex-1 sm:flex-none"
                        >
                          <option value="highest_net">{t.sortHighestNet}</option>
                          <option value="highest_price">{t.sortHighestPrice}</option>
                          <option value="lowest_price">{t.sortLowestPrice}</option>
                          <option value="nearest">{t.sortNearestDistance}</option>
                          <option value="lowest_transport">{t.sortLowestTransport}</option>
                        </select>
                      </div>
                    </div>

                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[#E4DEC9] bg-[#F1EDE2]/70 text-[11px] font-bold text-[#36443B] uppercase tracking-wider">
                            <th className="py-3 px-4">{t.cropName}</th>
                            <th className="py-3 px-4">{tr('Market & District', 'మార్కెట్ & జిల్లా', 'मंडी व जिला')}</th>
                            <th className="py-3 px-4 text-right">{t.currentPrice}</th>
                            <th className="py-3 px-4">{t.lastUpdated}</th>
                            <th className="py-3 px-4 text-right">{t.estDistance}</th>
                            {currentUser.role === 'farmer' && (
                              <th className="py-3 px-4 text-right">{t.estNetEarnings}</th>
                            )}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E4DEC9] text-xs">
                          {visibleDashMarketRows.map((row, idx) => (
                            <tr
                              key={`${row.id}-${selectedMarketFilter}-${marketSortBy}-${searchCropQuery}`}
                              className={
                                idx === 0 && marketSortBy === 'highest_net'
                                  ? 'bg-[#EEF6F1] hover:bg-[#E4F0E9]'
                                  : 'hover:bg-[#FAF8F3]'
                              }
                            >
                              <td className="py-3 px-4 font-bold text-[#17231C]">
                                {translateCrop(row.cropName, lang)}
                              </td>
                              <td className="py-3 px-4">
                                <div className="font-semibold text-[#17231C]">
                                  {translateMarketName(row.marketName, lang)}
                                </div>
                                <div className="text-[11px] text-[#5A675E]">
                                  {translateLocation(row.district, lang)}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const marketObj = markets.find((m) => m.id === row.marketId);
                                    const cleanDistrict = normalizeDistrictName(row.district);
                                    const q = buildYardMapQuery({
                                      marketId: row.marketId,
                                      marketName: row.marketName,
                                      marketLocation: row.location,
                                      city: marketObj?.city || row.location,
                                      district: row.district,
                                      state: row.state,
                                      pinCode: row.pinCode,
                                    });
                                    setMapModalTarget({
                                      id: `yard-${row.marketId}`,
                                      kind: 'yard',
                                      name: translateMarketName(row.marketName, lang),
                                      subtitle: `${translateLocation(cleanDistrict, lang)}, ${row.state}`,
                                      addressQuery: q.addressQuery,
                                      fallbackQuery: q.fallbackQuery,
                                      displayAddress: `${translateLocation(row.location, lang)}, ${translateLocation(cleanDistrict, lang)}, ${row.state}${row.pinCode ? ` (${row.pinCode})` : ''}`,
                                      metaText: `${translateCrop(row.cropName, lang)} · ₹${row.pricePerKg}/kg`,
                                      sourceLabel: marketObj
                                        ? getYardSourceLabel(marketObj)
                                        : 'data.gov.in / Agmarknet',
                                    });
                                  }}
                                  className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold text-[#0F3D2A] bg-[#EEF6F1] hover:bg-[#DCECE2] border border-[#C6DFCF] rounded-md transition-colors cursor-pointer"
                                >
                                  <MapPin className="w-3 h-3" aria-hidden="true" />
                                  <span>{tr('View on Map', 'మ్యాప్‌లో చూడండి', 'मैप पर देखें')}</span>
                                </button>
                              </td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                                <span className="font-bold text-[#17231C]">₹{row.pricePerKg}/kg</span>
                                <div className="text-[11px] text-[#5A675E]">
                                  ₹{row.pricePerQuintal.toLocaleString('en-IN')}/q
                                </div>
                              </td>
                              <td className="py-3 px-4 font-mono text-[11px] text-[#5A675E] whitespace-nowrap">
                                {row.lastUpdated}
                              </td>
                              <td className="py-3 px-4 text-right font-mono tabular-nums text-[#36443B] whitespace-nowrap">
                                {row.distanceKm} km
                              </td>
                              {currentUser.role === 'farmer' && (
                                <td className="py-3 px-4 text-right font-mono tabular-nums whitespace-nowrap">
                                  <span className="font-bold text-[#0F3D2A]">
                                    {formatCurrency(row.netEarnings)}
                                  </span>
                                </td>
                              )}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    {marketComparisonRows.length > 15 && (
                      <div className="p-3.5 border-t border-[#E4DEC9] bg-[#FAF8F3] flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => setShowAllDashMarkets((prev) => !prev)}
                          className="min-h-[40px] px-5 text-xs font-semibold text-[#0F3D2A] bg-white border border-[#DFD7C2] hover:bg-[#EEF6F1] rounded-lg cursor-pointer"
                        >
                          {showAllDashMarkets
                            ? tr('Show Top 15 Only', 'మొదటి 15 మాత్రమే చూపించు', 'केवल शीर्ष 15 दिखाएँ')
                            : tr(
                                `Show All ${marketComparisonRows.length} Market Quotes`,
                                `అన్ని ${marketComparisonRows.length} మార్కెట్ ధరలు చూపించు`,
                                `सभी ${marketComparisonRows.length} मंडी भाव देखें`
                              )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* PAGE 2: MARKET PRICES */}
              {activePage === 'market_prices' && (
                <div className="space-y-6">
                  <div className="rm-card rounded-2xl p-4 sm:p-6">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div>
                        <h2 className="text-xl font-bold text-[#17231C] font-display">
                          {tr(
                            'Official Market Price Directory & Net Profit Comparison',
                            'అధికారిక మార్కెట్ ధరల జాబితా & నికర ఆదాయ పోలిక',
                            'आधिकारिक मंडी भाव निर्देशिका एवं शुद्ध लाभ तुलना'
                          )}
                        </h2>
                        <p className="text-xs text-[#5A675E] mt-1">
                          {tr(
                            'Search any crop to compare prices across markets. RythuMitra prioritizes expected net earnings after deducting transport, market fees, and transit spoilage.',
                            'ఏదైనా పంటను ఎంచుకుని వివిధ మార్కెట్లలో ధరలను పోల్చండి. రవాణా ఖర్చు పోను మిగిలే నికర లాభం ఆధారంగా మార్కెట్లను చూడండి.',
                            'किसी भी फसल को खोजें और मंडियों की तुलना करें। परिवहन और मंडी शुल्क घटाकर शुद्ध कमाई के अनुसार रैंक देखें।'
                          )}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          <span
                            className={`px-2 py-0.5 text-[11px] font-semibold rounded-md border ${
                              dataGovStatus?.source === 'live-data-gov'
                                ? 'bg-[#EEF6F1] text-[#0F3D2A] border-[#B7D3C0]'
                                : 'bg-[#FAF8F3] text-[#4A584F] border-[#DFD7C2]'
                            }`}
                          >
                            {dataGovStatus?.source === 'live-data-gov'
                              ? 'data.gov.in · LIVE'
                              : tr(
                                  `data.gov.in / Agmarknet · ${markets.length} Yards`,
                                  `data.gov.in / Agmarknet · ${markets.length} యార్డులు`,
                                  `data.gov.in / Agmarknet · ${markets.length} मंडियाँ`
                                )}
                          </span>
                          {dataGovStatus?.message && (
                            <span className="text-[11px] text-[#5A675E]">{dataGovStatus.message}</span>
                          )}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={handleSyncDataGov}
                        disabled={syncingDataGov}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 text-xs font-semibold text-[#0F3D2A] bg-[#EEF6F1] hover:bg-[#DCECE2] border border-[#B7D3C0] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 self-start"
                      >
                        <RefreshCw
                          className={`w-3.5 h-3.5 ${syncingDataGov ? 'animate-spin' : ''}`}
                          aria-hidden="true"
                        />
                        <span>
                          {syncingDataGov
                            ? tr('Syncing...', 'సింక్ అవుతోంది...', 'सिंक हो रहा है...')
                            : tr('Sync Live data.gov.in', 'data.gov.in లైవ్ సింక్', 'data.gov.in लाइव सिंक')}
                        </span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-4">
                      <input
                        type="text"
                        aria-label={t.searchCropPlaceholder}
                        value={searchCropQuery}
                        onChange={(e) => setSearchCropQuery(e.target.value)}
                        placeholder={t.searchCropPlaceholder}
                        className="h-10 px-3.5 text-xs rm-input rounded-lg"
                      />
                      <select
                        aria-label={t.allMarkets}
                        value={selectedMarketFilter}
                        onChange={(e) => setSelectedMarketFilter(e.target.value)}
                        className="h-10 px-3.5 text-xs rm-input rounded-lg"
                      >
                        <option value="all">{t.allMarkets}</option>
                        <option value="ap_only">
                          {tr(
                            'Andhra Pradesh Only (AP APMC)',
                            'ఆంధ్రప్రదేశ్ మాత్రమే (AP APMC)',
                            'केवल आंध्र प्रदेश (AP APMC)'
                          )}
                        </option>
                        {markets.map((m) => (
                          <option key={m.id} value={m.id}>
                            {translateMarketName(m.marketName, lang)} ({translateLocation(m.city, lang)})
                          </option>
                        ))}
                      </select>
                      <select
                        aria-label={t.sortHighestNet}
                        value={marketSortBy}
                        onChange={(e) => setMarketSortBy(e.target.value as typeof marketSortBy)}
                        className="h-10 px-3.5 text-xs font-semibold rm-input rounded-lg"
                      >
                        <option value="highest_net">{t.sortHighestNet}</option>
                        <option value="highest_price">{t.sortHighestPrice}</option>
                        <option value="lowest_price">{t.sortLowestPrice}</option>
                        <option value="nearest">{t.sortNearestDistance}</option>
                        <option value="lowest_transport">{t.sortLowestTransport}</option>
                      </select>
                    </div>
                  </div>

                  <div className="rm-card rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[#E4DEC9] bg-[#F1EDE2]/70 text-[11px] font-bold text-[#36443B] uppercase tracking-wider">
                            <th className="py-3.5 px-4">{tr('Market Name', 'మార్కెట్ పేరు', 'मंडी का नाम')}</th>
                            <th className="py-3.5 px-4">{tr('Market Location', 'మార్కెట్ ప్రాంతం', 'स्थान')}</th>
                            <th className="py-3.5 px-4">{t.cropName}</th>
                            <th className="py-3.5 px-4 text-right">{t.currentPrice}</th>
                            <th className="py-3.5 px-4">{t.unit}</th>
                            <th className="py-3.5 px-4">{t.lastUpdated}</th>
                            <th className="py-3.5 px-4 text-right">{t.estDistance}</th>
                            <th className="py-3.5 px-4 text-right">{t.estTransport}</th>
                            <th className="py-3.5 px-4 text-right">{t.estNetEarnings} (1,000 kg)</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E4DEC9] text-xs">
                          {marketComparisonRows.map((row) => (
                            <tr key={`mp-${row.id}`} className="hover:bg-[#FAF8F3]">
                              <td className="py-3.5 px-4 font-bold text-[#17231C]">
                                {translateMarketName(row.marketName, lang)}
                              </td>
                              <td className="py-3.5 px-4 text-[#4A584F]">
                                <div>
                                  {translateLocation(row.location, lang)},{' '}
                                  {translateLocation(row.district, lang)} ({row.pinCode})
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const marketObj = markets.find((m) => m.id === row.marketId);
                                    const cleanDistrict = normalizeDistrictName(row.district);
                                    const q = buildYardMapQuery({
                                      marketId: row.marketId,
                                      marketName: row.marketName,
                                      marketLocation: row.location,
                                      city: marketObj?.city || row.location,
                                      district: row.district,
                                      state: row.state,
                                      pinCode: row.pinCode,
                                    });
                                    setMapModalTarget({
                                      id: `yard-${row.marketId}`,
                                      kind: 'yard',
                                      name: translateMarketName(row.marketName, lang),
                                      subtitle: `${translateLocation(cleanDistrict, lang)}, ${row.state}`,
                                      addressQuery: q.addressQuery,
                                      fallbackQuery: q.fallbackQuery,
                                      displayAddress: `${translateLocation(row.location, lang)}, ${translateLocation(cleanDistrict, lang)}, ${row.state}${row.pinCode ? ` (${row.pinCode})` : ''}`,
                                      metaText: `${translateCrop(row.cropName, lang)} · ₹${row.pricePerKg}/kg`,
                                      sourceLabel: marketObj
                                        ? getYardSourceLabel(marketObj)
                                        : 'data.gov.in / Agmarknet',
                                    });
                                  }}
                                  className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold text-[#0F3D2A] bg-[#EEF6F1] hover:bg-[#DCECE2] border border-[#C6DFCF] rounded-md transition-colors cursor-pointer"
                                >
                                  <MapPin className="w-3 h-3" aria-hidden="true" />
                                  <span>{tr('View on Map', 'మ్యాప్‌లో చూడండి', 'मैप पर देखें')}</span>
                                </button>
                              </td>
                              <td className="py-3.5 px-4">
                                <div className="font-bold text-[#17231C]">
                                  {translateCrop(row.cropName, lang)}
                                </div>
                                <div className="text-[11px] font-semibold text-[#0F3D2A]">
                                  {row.qualityAccepted.map((g) => translateGrade(g, lang)).join(', ')}
                                </div>
                              </td>
                              <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold text-[#0F3D2A]">
                                ₹{row.pricePerKg}/kg (₹{row.pricePerQuintal}/q)
                              </td>
                              <td className="py-3.5 px-4 text-[#4A584F]">
                                {translateLocation(row.unit, lang)}
                              </td>
                              <td className="py-3.5 px-4 font-mono text-[11px] text-[#5A675E]">
                                {row.lastUpdated}
                              </td>
                              <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                                {row.distanceKm} km
                              </td>
                              <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#B4342A]">
                                −{formatCurrency(row.transportCost)}
                              </td>
                              <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                                <div className="font-bold text-[#0F3D2A]">
                                  {formatCurrency(row.netEarnings)}
                                </div>
                                <div className="text-[11px] text-[#5A675E]">
                                  {row.netRatioPct}%
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* PAGE: R2 FAIR PRICE GUIDANCE & 7-DAY FORECAST */}
              {activePage === 'price_guidance' && currentUser.role !== 'buyer' && (
                <PriceGuidanceView
                  lang={lang}
                  currentUser={currentUser}
                  markets={markets}
                  buyers={buyerRequirements}
                  availableCrops={availableCrops}
                  onAddCustomCrop={handleAddCustomCrop}
                />
              )}

              {/* PAGE 3: FARMER CROP LISTING WITH VOICE / QUICK-TEXT INPUT (R1.1) */}
              {activePage === 'my_crops' && (
                <div className="space-y-6">
                  <div className="rm-card rounded-2xl p-4 sm:p-6 space-y-5">
                    <div>
                      <h2 className="text-xl font-bold text-[#17231C] font-display">
                        {t.addCropTitle}
                      </h2>
                      <p className="text-xs text-[#5A675E] mt-0.5">
                        {tr(
                          'List your crop in under 1 minute by speaking or typing naturally in English, Telugu, or Hindi.',
                          'ఇంగ్లీష్, తెలుగు లేదా హిందీలో వాయిస్ లేదా టెక్స్ట్ ద్వారా నిమిషంలోపు మీ పంటను నమోదు చేయండి.',
                          'अंग्रेजी, तेलुगु या हिंदी में बोलकर या लिखकर 1 मिनट से कम में अपनी फसल सूचीबद्ध करें।'
                        )}
                      </p>
                    </div>

                    {/* Voice / Quick-Text 1-Minute Auto-Fill Bar */}
                    <div className="p-4 rounded-xl bg-[#EEF6F1] border border-[#C7DFCE] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-xs font-bold text-[#0F3D2A] inline-flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5 shrink-0" />
                          {tr(
                            'Voice or Quick-Text Crop Entry (< 1 min)',
                            'వాయిస్ లేదా క్విక్-టెక్స్ట్ పంట నమోదు (< 1 నిమిషం)',
                            'आवाज़ या त्वरित टेक्स्ट फसल प्रविष्टि (< 1 मिनट)'
                          )}
                        </span>
                        <div className="flex flex-wrap items-center gap-2">
                          <select
                            aria-label={tr(
                              'Voice input language',
                              'వాయిస్ భాష',
                              'वॉइस भाषा'
                            )}
                            value={voiceLang}
                            disabled={isListeningVoice}
                            onChange={(e) => setVoiceLang(e.target.value as Language)}
                            className="h-10 px-2.5 text-xs font-medium bg-white border border-[#B7D3C0] rounded-lg text-[#17231C] disabled:opacity-60"
                          >
                            <option value="en">English (IN)</option>
                            <option value="te">తెలుగు (IN)</option>
                            <option value="hi">हिन्दी (IN)</option>
                          </select>
                          <button
                            type="button"
                            onClick={handleVoiceCapture}
                            aria-pressed={isListeningVoice}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg cursor-pointer min-h-[40px] transition-colors ${
                              isListeningVoice
                                ? 'bg-[#B4342A] hover:bg-[#992B22] text-white'
                                : 'bg-[#0F3D2A] text-white hover:bg-[#155239]'
                            }`}
                          >
                            {isListeningVoice ? (
                              <MicOff className="w-3.5 h-3.5" />
                            ) : (
                              <Mic className="w-3.5 h-3.5" />
                            )}
                            <span>
                              {isListeningVoice
                                ? tr('Stop Listening', 'ఆపండి', 'रोकें')
                                : tr('Speak Crop Details', 'మాట్లాడి నమోదు చేయండి', 'बोलकर भरें')}
                            </span>
                          </button>
                        </div>
                      </div>

                      <div className="relative flex items-center gap-2">
                        <input
                          type="text"
                          aria-label={tr(
                            'Quick voice or text listing input',
                            'వాయిస్ లేదా టెక్స్ట్ పంట వివరాలు',
                            'आवाज़ या टेक्स्ट फसल विवरण'
                          )}
                          value={voiceQuickText}
                          onChange={(e) => handleApplyQuickText(e.target.value)}
                          placeholder={tr(
                            'Try speaking or typing: "1200 kg Grade A Tomatoes 28 rupees"',
                            'ఉదా: "1000 కిలోల టమాటాలు గ్రేడ్ ఎ 26 రూపాయలు"',
                            'उदाहरण: "1000 किलो टमाटर ग्रेड A 26 रुपये"'
                          )}
                          className="w-full h-10 px-3 text-xs bg-white border border-[#B7D3C0] rounded-lg"
                        />
                        {(voiceQuickText || isListeningVoice) && (
                          <button
                            type="button"
                            onClick={handleClearVoiceText}
                            title={tr('Clear', 'తొలగించు', 'साफ़ करें')}
                            aria-label={tr('Clear voice text', 'వాయిస్ టెక్స్ట్ తొలగించు', 'वॉइस टेक्स्ट साफ़ करें')}
                            className="h-10 px-2.5 bg-white hover:bg-[#F1EDE2] text-[#4A584F] border border-[#B7D3C0] rounded-lg inline-flex items-center justify-center shrink-0 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {isListeningVoice && voiceInterimText && (
                        <div className="text-xs text-[#0F3D2A] italic bg-white/70 border border-[#C7DFCE] rounded-lg px-3 py-1.5">
                          {voiceInterimText}...
                        </div>
                      )}

                      {voiceFeedback && (
                        <div
                          role={voiceStatus === 'error' ? 'alert' : 'status'}
                          className={`text-xs rounded-lg px-3 py-2 border flex items-start gap-2 ${
                            voiceStatus === 'error'
                              ? 'bg-[#FDF0EE] border-[#EAB8B2] text-[#8F2820]'
                              : voiceStatus === 'success'
                              ? 'bg-[#E3EFE8] border-[#A7CEB8] text-[#0F3D2A]'
                              : 'bg-white/80 border-[#C7DFCE] text-[#2B4638]'
                          }`}
                        >
                          {voiceStatus === 'error' ? (
                            <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          ) : (
                            <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                          )}
                          <span>{voiceFeedback}</span>
                        </div>
                      )}

                      {voiceMatchedFields.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-semibold">
                          <span className="text-[#36443B]">
                            {tr('Auto-filled:', 'ఆటో-ఫిల్:', 'स्वतः भरा गया:')}
                          </span>
                          {voiceMatchedFields.includes('cropName') && (
                            <span className="px-2 py-0.5 rounded bg-white border border-[#B7D3C0] text-[#0F3D2A]">
                              {translateCrop(newCropName, lang)}
                            </span>
                          )}
                          {voiceMatchedFields.includes('quantityKg') && (
                            <span className="px-2 py-0.5 rounded bg-white border border-[#B7D3C0] text-[#0F3D2A] font-mono">
                              {newCropQty} kg
                            </span>
                          )}
                          {voiceMatchedFields.includes('quality') && (
                            <span className="px-2 py-0.5 rounded bg-white border border-[#B7D3C0] text-[#0F3D2A]">
                              {translateGrade(newCropQuality, lang)}
                            </span>
                          )}
                          {voiceMatchedFields.includes('expectedPricePerKg') && (
                            <span className="px-2 py-0.5 rounded bg-white border border-[#B7D3C0] text-[#0F3D2A] font-mono">
                              ₹{newCropPrice}/kg
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    <form
                      onSubmit={handleAddFarmerCrop}
                      className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4 items-end"
                    >
                      <div>
                        <label htmlFor="crop-name-select" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                          {t.cropName}
                        </label>
                        <CropSelector
                          lang={lang}
                          value={newCropName}
                          crops={availableCrops}
                          onChange={setNewCropName}
                          onAddCustomCrop={handleAddCustomCrop}
                        />
                      </div>

                      <div>
                        <label htmlFor="crop-variety-select" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                          {tr('Crop Variety', 'పంట రకం', 'फसल किस्म')}
                        </label>
                        <VarietySelector
                          id="crop-variety-select"
                          lang={lang}
                          cropName={newCropName}
                          value={newCropVariety}
                          varieties={newCropVarietyOptions}
                          onChange={(nextVar) => {
                            setNewCropVariety(nextVar);
                            if (nextVar.trim()) {
                              const nextPricing = getVarietyQualityPricing(
                                newCropName,
                                nextVar,
                                newCropQuality,
                                markets
                              );
                              setNewCropPrice(nextPricing.recommendedPricePerKg);
                            }
                          }}
                          onAddCustomVariety={(crop, variety) => {
                            handleAddCustomVariety(crop, variety);
                            showToast(
                              tr(
                                `Added custom variety "${variety}" for ${crop}.`,
                                `${crop} కోసం కొత్త రకం "${variety}" జోడించబడింది.`,
                                `${crop} के लिए नई किस्म "${variety}" जोड़ी गई।`
                              )
                            );
                          }}
                        />
                      </div>

                      <div>
                        <label htmlFor="crop-qty-input" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                          {t.availableQty}
                        </label>
                        <input
                          id="crop-qty-input"
                          type="number"
                          min={10}
                          step={10}
                          value={newCropQty}
                          onChange={(e) => setNewCropQty(Number(e.target.value) || 0)}
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg font-mono"
                        />
                      </div>

                      <div>
                        <label htmlFor="crop-grade-select" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                          {t.cropQuality}
                        </label>
                        <select
                          id="crop-grade-select"
                          value={newCropQuality}
                          onChange={(e) => {
                            const nextGrade = e.target.value as CropQuality;
                            setNewCropQuality(nextGrade);
                            const nextPricing = getVarietyQualityPricing(
                              newCropName,
                              newCropVariety,
                              nextGrade,
                              markets
                            );
                            if (
                              nextPricing.requiresDecrease &&
                              newCropPrice > nextPricing.maxAllowedPricePerKg
                            ) {
                              setNewCropPrice(nextPricing.recommendedPricePerKg);
                            }
                          }}
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                        >
                          <option value="Grade A">{translateGrade('Grade A', lang)}</option>
                          <option value="Grade B">{translateGrade('Grade B', lang)}</option>
                          <option value="Grade C">{translateGrade('Grade C', lang)}</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="crop-price-input" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                          {t.expectedSellingPrice}
                        </label>
                        <input
                          id="crop-price-input"
                          type="number"
                          min={1}
                          step={0.5}
                          value={newCropPrice}
                          onChange={(e) => setNewCropPrice(Number(e.target.value) || 0)}
                          className={`w-full h-10 px-3 text-xs rm-input rounded-lg font-mono ${
                            isLowQualityPriceTooHigh
                              ? 'border-red-400 bg-red-50 text-red-900'
                              : isCropPriceAboveFairMax || isCropPriceBelowFairMin
                              ? 'border-amber-400 bg-amber-50 text-amber-950'
                              : ''
                          }`}
                        />
                      </div>

                      <div>
                        <label htmlFor="crop-date-input" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                          {t.harvestDate}
                        </label>
                        <input
                          id="crop-date-input"
                          type="date"
                          value={newCropHarvestDate}
                          onChange={(e) => setNewCropHarvestDate(e.target.value)}
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg font-mono"
                        />
                      </div>

                      <div>
                        <button
                          type="submit"
                          disabled={isLowQualityPriceTooHigh}
                          className="w-full h-10 min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{t.saveCropBtn}</span>
                        </button>
                      </div>
                    </form>

                    {/* Live Variety Quality Check & Price Crossing Warnings (All Grades) */}
                    <div
                      role={isCropPriceAboveFairMax || isCropPriceBelowFairMin ? 'alert' : 'status'}
                      className={`mt-4 p-3.5 rounded-xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                        isLowQualityPriceTooHigh
                          ? 'bg-red-50 border-red-200 text-red-900'
                          : isCropPriceAboveFairMax || isCropPriceBelowFairMin
                          ? 'bg-amber-50 border-amber-300 text-amber-950'
                          : newCropQualityPricing.requiresDecrease
                          ? 'bg-amber-50 border-amber-200 text-amber-950'
                          : 'bg-[#EEF6F1] border-[#B7D7C4] text-[#0F3D2A]'
                      }`}
                    >
                      <div className="space-y-1">
                        <div className="font-bold flex flex-wrap items-center gap-2">
                          {isLowQualityPriceTooHigh ? (
                            <AlertTriangle className="w-4 h-4 text-red-700 shrink-0" />
                          ) : isCropPriceAboveFairMax || isCropPriceBelowFairMin ? (
                            <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 text-[#0F3D2A] shrink-0" />
                          )}
                          <span>
                            {translateCrop(newCropName, lang)}
                            {newCropVariety ? ` — ${translateVariety(newCropVariety, lang)}` : ''} ·{' '}
                            {translateGrade(newCropQuality, lang)} ({newCropQualityPricing.sourceLabel})
                          </span>
                        </div>
                        <div className="font-mono text-[11px]">
                          Grade A Benchmark: ₹{newCropQualityPricing.benchmarkGradeAPerKg}/kg ·{' '}
                          {newCropQualityPricing.requiresDecrease ? (
                            <>
                              Max Allowed for {newCropQuality}: <strong>₹{newCropQualityPricing.maxAllowedPricePerKg}/kg</strong>{' '}
                              (Recommended ₹{newCropQualityPricing.recommendedPricePerKg}/kg, −{newCropQualityPricing.discountPercent}%)
                            </>
                          ) : (
                            <>
                              Suggested Fair Range: ₹{newCropQualityPricing.minFairPricePerKg}–₹{newCropQualityPricing.maxAllowedPricePerKg}/kg
                            </>
                          )}
                        </div>
                        {getVarietyQualityNotes(newCropName, newCropVariety, lang) && (
                          <div className="text-[11px] opacity-90">
                            {tr('Quality Check:', 'నాణ్యత తనిఖీ:', 'गुणवत्ता जांच:')}{' '}
                            {getVarietyQualityNotes(newCropName, newCropVariety, lang)}
                          </div>
                        )}
                        {isLowQualityPriceTooHigh && (
                          <div className="font-bold text-red-800">
                            {tr(
                              `Quality is ${newCropQuality}: please decrease your selling price to ₹${newCropQualityPricing.maxAllowedPricePerKg}/kg or lower to publish.`,
                              `నాణ్యత ${translateGrade(newCropQuality, 'te')} గా ఉంది: ప్రచురించడానికి ధరను ₹${newCropQualityPricing.maxAllowedPricePerKg}/కిలో లేదా అంతకంటే తక్కువకు తగ్గించండి.`,
                              `गुणवत्ता ${translateGrade(newCropQuality, 'hi')} है: प्रकाशित करने के लिए भाव ₹${newCropQualityPricing.maxAllowedPricePerKg}/किग्रा या कम करें।`
                            )}
                          </div>
                        )}
                        {!isLowQualityPriceTooHigh && isCropPriceAboveFairMax && (
                          <div className="font-bold text-amber-900">
                            {tr(
                              `Price Warning: ₹${newCropPrice}/kg crosses above the fair market maximum of ₹${newCropQualityPricing.maxAllowedPricePerKg}/kg (+₹${(newCropPrice - newCropQualityPricing.maxAllowedPricePerKg).toFixed(1)}/kg). Buyers may reject or admin may review this listing.`,
                              `ధర హెచ్చరిక: ₹${newCropPrice}/కిలో మార్కెట్ గరిష్ట ధర ₹${newCropQualityPricing.maxAllowedPricePerKg}/కిలో ను దాటింది (+₹${(newCropPrice - newCropQualityPricing.maxAllowedPricePerKg).toFixed(1)}/కిలో). కొనుగోలుదారులు తిరస్కరించవచ్చు లేదా సమీక్షించబడవచ్చు.`,
                              `भाव चेतावनी: ₹${newCropPrice}/किग्रा उचित मंडी अधिकतम ₹${newCropQualityPricing.maxAllowedPricePerKg}/किग्रा को पार कर गया (+₹${(newCropPrice - newCropQualityPricing.maxAllowedPricePerKg).toFixed(1)}/किग्रा)। खरीदार इसे अस्वीकार कर सकते हैं।`
                            )}
                          </div>
                        )}
                        {isCropPriceBelowFairMin && (
                          <div className="font-bold text-amber-900">
                            {tr(
                              `Low Price Warning: ₹${newCropPrice}/kg crosses below the fair market minimum of ₹${newCropQualityPricing.minFairPricePerKg}/kg (−₹${(newCropQualityPricing.minFairPricePerKg - newCropPrice).toFixed(1)}/kg). Consider increasing your price to avoid loss.`,
                              `తక్కువ ధర హెచ్చరిక: ₹${newCropPrice}/కిలో కనీస గిట్టుబాటు ధర ₹${newCropQualityPricing.minFairPricePerKg}/కిలో కంటే తక్కువగా ఉంది (−₹${(newCropQualityPricing.minFairPricePerKg - newCropPrice).toFixed(1)}/కిలో). నష్టం రాకుండా ధరను పెంచండి.`,
                              `कम भाव चेतावनी: ₹${newCropPrice}/किग्रा न्यूनतम उचित मूल्य ₹${newCropQualityPricing.minFairPricePerKg}/किग्रा से कम है (−₹${(newCropQualityPricing.minFairPricePerKg - newCropPrice).toFixed(1)}/किग्रा)। नुकसान से बचने के लिए भाव बढ़ाएँ।`
                            )}
                          </div>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => setNewCropPrice(newCropQualityPricing.recommendedPricePerKg)}
                        className="shrink-0 h-9 px-3.5 text-xs font-bold rounded-lg bg-white border border-current/25 hover:bg-white/80 cursor-pointer whitespace-nowrap"
                      >
                        {tr(
                          `Apply Fair Price ₹${newCropQualityPricing.recommendedPricePerKg}/kg`,
                          `సరైన ధర పెట్టండి ₹${newCropQualityPricing.recommendedPricePerKg}/కిలో`,
                          `उचित भाव लगाएं ₹${newCropQualityPricing.recommendedPricePerKg}/किग्रा`
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="rm-card rounded-2xl overflow-hidden">
                    <div className="p-5 border-b border-[#E4DEC9]">
                      <h3 className="text-base font-bold text-[#17231C] font-display">
                        {tr('Your Published Crop Listings', 'మీరు ప్రచురించిన పంటల జాబితా', 'आपकी प्रकाशित फसल सूची')}
                      </h3>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[#E4DEC9] bg-[#F1EDE2]/70 text-[11px] font-bold text-[#36443B] uppercase tracking-wider">
                            <th className="py-3.5 px-4">{t.cropName}</th>
                            <th className="py-3.5 px-4 text-right">{t.availableQty}</th>
                            <th className="py-3.5 px-4">{t.cropQuality}</th>
                            <th className="py-3.5 px-4 text-right">{t.expectedSellingPrice}</th>
                            <th className="py-3.5 px-4">{t.harvestDate}</th>
                            <th className="py-3.5 px-4">{t.farmLocation}</th>
                            <th className="py-3.5 px-4 text-right">{tr('Actions', 'చర్యలు', 'कार्य')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E4DEC9] text-xs">
                          {farmerCrops
                            .filter((c) => c.farmerId === currentUser.id)
                            .map((crop) => {
                              const rowPricing = getVarietyQualityPricing(
                                crop.cropName,
                                crop.variety,
                                crop.quality,
                                markets
                              );
                              const rowAboveMax =
                                crop.expectedPricePerKg > rowPricing.maxAllowedPricePerKg;
                              const rowBelowMin =
                                crop.expectedPricePerKg < rowPricing.minFairPricePerKg;

                              return (
                              <tr key={crop.id} className="hover:bg-[#FAF8F3]">
                                <td className="py-3.5 px-4 font-bold text-[#17231C]">
                                  <div>{translateCrop(crop.cropName, lang)}</div>
                                  {crop.variety && (
                                    <div className="text-[11px] font-semibold text-[#0F3D2A] mt-0.5">
                                      {translateVariety(crop.variety, lang)}
                                    </div>
                                  )}
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                                  {crop.quantityKg.toLocaleString('en-IN')} kg
                                </td>
                                <td className="py-3.5 px-4 font-bold text-[#0F3D2A]">
                                  {translateGrade(crop.quality, lang)}
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold">
                                  <div>₹{crop.expectedPricePerKg}/kg</div>
                                  {rowAboveMax && (
                                    <div className="text-[10px] font-sans font-semibold text-amber-800 inline-flex items-center gap-1 mt-0.5">
                                      <AlertTriangle className="w-3 h-3 text-amber-700" aria-hidden="true" />
                                      <span>
                                        {tr(
                                          `Above ₹${rowPricing.maxAllowedPricePerKg}`,
                                          `₹${rowPricing.maxAllowedPricePerKg} కంటే ఎక్కువ`,
                                          `₹${rowPricing.maxAllowedPricePerKg} से अधिक`
                                        )}
                                      </span>
                                    </div>
                                  )}
                                  {rowBelowMin && (
                                    <div className="text-[10px] font-sans font-semibold text-red-700 inline-flex items-center gap-1 mt-0.5">
                                      <AlertTriangle className="w-3 h-3 text-red-600" aria-hidden="true" />
                                      <span>
                                        {tr(
                                          `Below ₹${rowPricing.minFairPricePerKg}`,
                                          `₹${rowPricing.minFairPricePerKg} కంటే తక్కువ`,
                                          `₹${rowPricing.minFairPricePerKg} से कम`
                                        )}
                                      </span>
                                    </div>
                                  )}
                                </td>
                                <td className="py-3.5 px-4 font-mono text-[#5A675E]">
                                  {crop.harvestDate}
                                </td>
                                <td className="py-3.5 px-4 text-[#4A584F]">
                                  <div className="font-semibold text-[#17231C]">
                                    {translateLocation(crop.farmLocation, lang)},{' '}
                                    {translateLocation(crop.district, lang)}
                                  </div>
                                  <div className="text-[11px] text-[#5A675E] mt-0.5">
                                    {formatFullAddress(crop.farmerAddress, lang)}
                                  </div>
                                </td>
                                <td className="py-3.5 px-4 text-right space-x-3 whitespace-nowrap">
                                  <button
                                    type="button"
                                    onClick={() => navigateToPage('profit_calc')}
                                    className="font-bold text-[#0F3D2A] hover:underline cursor-pointer"
                                  >
                                    {tr('Compare Profit →', 'లాభం పోల్చండి →', 'लाभ तुलना →')}
                                  </button>
                                  <button
                                    type="button"
                                    aria-label={tr('Delete crop listing', 'పంట తొలగించు', 'फसल हटाएँ')}
                                    onClick={() => handleDeleteFarmerCrop(crop.id)}
                                    className="text-[#B4342A] hover:underline cursor-pointer p-1"
                                  >
                                    <Trash2 className="w-3.5 h-3.5 inline" />
                                  </button>
                                </td>
                              </tr>
                              );
                            })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* PAGE 4: PROFIT CALCULATOR (STRICTLY FARMER ONLY) */}
              {activePage === 'profit_calc' && currentUser.role === 'farmer' && (
                <ProfitCalculatorView
                  lang={lang}
                  currentUser={currentUser}
                  farmerCrops={farmerCrops}
                  markets={markets}
                  buyers={buyerRequirements}
                  availableCrops={availableCrops}
                  onAddCustomCrop={handleAddCustomCrop}
                  onSendRequestToBuyer={handleSendRequestToBuyer}
                  onViewLocation={setMapModalTarget}
                />
              )}
              {activePage === 'profit_calc' && currentUser.role !== 'farmer' && (
                <div className="rm-card rounded-2xl p-6 text-center space-y-3">
                  <h2 className="text-lg font-bold text-[#17231C] font-display">
                    {tr(
                      'Profit & Transport Calculator is available for Farmers only',
                      'లాభం & రవాణా కాలిక్యులేటర్ రైతులకు మాత్రమే అందుబాటులో ఉంది',
                      'लाभ और परिवहन कैलकुलेटर केवल किसानों के लिए उपलब्ध है'
                    )}
                  </h2>
                  <button
                    type="button"
                    onClick={() => navigateToPage('dashboard')}
                    className="min-h-[42px] px-5 text-xs font-semibold text-white bg-[#0F3D2A] rounded-xl cursor-pointer"
                  >
                    {tr('Back to Dashboard', 'డాష్‌బోర్డ్‌కి వెళ్ళండి', 'डैशबोर्ड पर लौटें')}
                  </button>
                </div>
              )}

              {/* PAGE 5: FARMER VIEW OF BUYER REQUIREMENTS */}
              {activePage === 'buyer_requirements' && (
                <div className="space-y-6">
                  <div className="rm-card rounded-2xl p-4 sm:p-6">
                    <h2 className="text-xl font-bold text-[#17231C] font-display">
                      {tr(
                        'Verified Buyer Requirements — Direct Supply Opportunities',
                        'కొనుగోలుదారుల అవసరాలు — నేరుగా పంట అమ్మే అవకాశాలు',
                        'सत्यापित खरीदार आवश्यकताएँ — सीधी बिक्री के अवसर'
                      )}
                    </h2>
                    <p className="text-xs text-[#5A675E] mt-1">
                      {tr(
                        'Inspect buyer KYC verification status, rating alerts, road distance, transport cost, and expected net earnings before sending a direct offer.',
                        'కొనుగోలుదారు KYC ధృవీకరణ, రేటింగ్ హెచ్చరికలు, దూరం, రవాణా ఖర్చు మరియు నికర ఆదాయాన్ని పోల్చి అభ్యర్థన పంపండి.',
                        'प्रस्ताव भेजने से पहले खरीदार का KYC सत्यापन, रेटिंग चेतावनी, दूरी, परिवहन खर्च और शुद्ध कमाई देखें।'
                      )}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-4">
                    {buyerRequirements.map((req) => {
                      const distKm = estimateRoadDistanceKm(
                        `${currentUser.address.villageOrTown} ${currentUser.address.city}`,
                        `${req.buyerLocation} ${req.city} ${req.district}`,
                        currentUser.address.pinCode,
                        req.buyerAddress.pinCode
                      );
                      const vehicle = selectRecommendedVehicle(req.requiredQuantityKg);
                      const trips = Math.max(
                        1,
                        Math.ceil(req.requiredQuantityKg / vehicle.capacityKg)
                      );
                      const transportCost = distKm * vehicle.ratePerKm * trips;
                      const loadingCost = Math.round(
                        (req.requiredQuantityKg / 1000) * vehicle.loadingChargePerTon
                      );
                      const gross = req.requiredQuantityKg * req.expectedPricePerKg;
                      const spoilageCost = Math.round(gross * 0.012);
                      const expectedNet = Math.round(
                        gross - transportCost - loadingCost - spoilageCost
                      );
                      const netRatioPct =
                        gross > 0 ? Math.max(0, Math.round((expectedNet / gross) * 100)) : 0;

                      return (
                        <div
                          key={req.id}
                          className="rm-card rounded-2xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center"
                        >
                          <div className="lg:col-span-8 space-y-1.5 min-w-0">
                            <div className="flex flex-wrap items-center gap-2 text-xs text-[#5A675E]">
                              <span className="font-bold text-[#17231C]">
                                {translateLocation(req.buyerOrganization, lang)}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span className="font-semibold text-[#0F3D2A]">
                                {req.buyerVerified
                                  ? tr('OTP + GSTIN Verified', 'OTP + GSTIN ధృవీకరించబడింది', 'OTP + GSTIN सत्यापित')
                                  : tr('Verification Pending', 'ధృవీకరణ పెండింగ్', 'सत्यापन लंबित')}
                              </span>
                              {req.buyerFlaggedLowRating && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-bold text-[#B4342A]">
                                    {tr('Flagged (< 3★)', 'ఫ్లాగ్ (< 3★)', 'फ्लैग (< 3★)')}
                                  </span>
                                </>
                              )}
                              <span aria-hidden="true">·</span>
                              <span className="text-[#C86D24] font-semibold">
                                {tr('Delivery by', 'డెలివరీ తేదీ:', 'डिलीवरी तिथि:')} {req.deliveryDate}
                              </span>
                            </div>

                            <h3 className="text-lg font-bold text-[#17231C] font-display">
                              {translateCrop(req.cropName, lang)}
                              {req.variety ? (
                                <span className="text-sm font-semibold text-[#0F3D2A]">
                                  {' '}· {translateVariety(req.variety, lang)}
                                </span>
                              ) : null}{' '}
                              —{' '}
                              <span className="font-mono tabular-nums">
                                {req.requiredQuantityKg.toLocaleString('en-IN')} kg
                              </span>{' '}
                              ({translateGrade(req.requiredQuality, lang)}) @{' '}
                              <span className="text-[#0F3D2A] font-mono">
                                ₹{req.expectedPricePerKg}/kg
                              </span>
                            </h3>

                            <div className="space-y-1.5">
                              <p className="text-xs text-[#36443B]">
                                <span className="font-semibold">
                                  {tr('Buyer Address:', 'కొనుగోలుదారు చిరునామా:', 'खरीदार पता:')}
                                </span>{' '}
                                {formatFullAddress(req.buyerAddress, lang)}
                              </p>
                              <button
                                type="button"
                                onClick={() =>
                                  setMapModalTarget({
                                    id: `buyer-req-${req.id}`,
                                    kind: 'buyer',
                                    name: translateLocation(req.buyerOrganization, lang),
                                    subtitle: `${translateLocation(req.city, lang)}, ${translateLocation(req.district, lang)}`,
                                    addressQuery: `${req.buyerOrganization}, ${req.buyerAddress.streetName || ''}, ${req.buyerAddress.villageOrTown}, ${req.buyerAddress.city}, ${req.buyerAddress.district}, ${req.buyerAddress.state} ${req.buyerAddress.pinCode}, India`,
                                    displayAddress: formatFullAddress(req.buyerAddress, lang),
                                    metaText: `${translateCrop(req.cropName, lang)} · ₹${req.expectedPricePerKg}/kg`,
                                  })
                                }
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#0F3D2A] bg-[#EEF6F1] hover:bg-[#DCECE2] border border-[#C6DFCF] rounded-lg transition-colors cursor-pointer"
                              >
                                <MapPin className="w-3 h-3" aria-hidden="true" />
                                <span>{tr('View on Map', 'మ్యాప్‌లో చూడండి', 'मैप पर देखें')}</span>
                              </button>
                            </div>

                            <p className="text-xs text-[#5A675E]">
                              {translateLocation(req.additionalRequirements, lang)}
                            </p>
                          </div>

                          <div className="lg:col-span-4 flex flex-col sm:flex-row lg:flex-col items-start sm:items-end justify-between gap-3 bg-[#FAF8F3] p-4 rounded-xl border border-[#E4DEC9]">
                            <div className="text-left sm:text-right font-mono tabular-nums space-y-0.5">
                              <div className="text-xs text-[#5A675E]">
                                {t.estDistance}: {distKm} km · {t.estTransport}:{' '}
                                {formatCurrency(transportCost + loadingCost)}
                              </div>
                              <div className="text-xs text-[#36443B]">
                                {tr('Expected Net:', 'అంచనా నికర ఆదాయం:', 'अपेक्षित शुद्ध आय:')} ({netRatioPct}%)
                              </div>
                              <div className="text-xl font-bold text-[#0F3D2A]">
                                {formatCurrency(expectedNet)}
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() =>
                                handleSendRequestToBuyer(
                                  req,
                                  req.requiredQuantityKg,
                                  req.expectedPricePerKg
                                )
                              }
                              className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Send className="w-3.5 h-3.5" />
                              <span>{t.sendRequest}</span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* PAGE 6: BUYER REQUIREMENTS */}
              {activePage === 'my_requirements' && (
                <div className="space-y-6">
                  <div className="rm-card rounded-2xl p-4 sm:p-6">
                    <h2 className="text-xl font-bold text-[#17231C] font-display">
                      {t.addRequirementTitle}
                    </h2>
                    <p className="text-xs text-[#5A675E] mt-0.5">
                      {tr(
                        'Publish your required crop, quantity, quality grade, budget, and delivery date so matching farmers can supply directly.',
                        'మీకు కావలసిన పంట, పరిమాణం, నాణ్యత మరియు ధర వివరాలను ప్రచురించండి.',
                        'अपनी आवश्यक फसल, मात्रा, ग्रेड, बजट और डिलीवरी तिथि प्रकाशित करें।'
                      )}
                    </p>

                    <form
                      onSubmit={handleAddBuyerRequirement}
                      className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-7 gap-4 items-end"
                    >
                      <div>
                        <label htmlFor="req-crop-select" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                          {t.cropName}
                        </label>
                        <CropSelector
                          lang={lang}
                          value={reqCropName}
                          crops={availableCrops}
                          onChange={setReqCropName}
                          onAddCustomCrop={handleAddCustomCrop}
                        />
                      </div>

                      <div>
                        <label htmlFor="req-variety-select" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                          {tr('Crop Variety', 'పంట రకం', 'फसल किस्म')}
                        </label>
                        <VarietySelector
                          id="req-variety-select"
                          lang={lang}
                          cropName={reqCropName}
                          value={reqVariety}
                          varieties={reqVarietyOptions}
                          onChange={setReqVariety}
                          onAddCustomVariety={(crop, variety) => {
                            handleAddCustomVariety(crop, variety);
                            showToast(
                              tr(
                                `Added custom variety "${variety}" for ${crop}.`,
                                `${crop} కోసం కొత్త రకం "${variety}" జోడించబడింది.`,
                                `${crop} के लिए नई किस्म "${variety}" जोड़ी गई।`
                              )
                            );
                          }}
                        />
                      </div>

                      <div>
                        <label htmlFor="req-qty-input" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                          {t.requiredQty}
                        </label>
                        <input
                          id="req-qty-input"
                          type="number"
                          min={10}
                          step={50}
                          value={reqQty}
                          onChange={(e) => setReqQty(Number(e.target.value) || 0)}
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg font-mono"
                        />
                      </div>

                      <div>
                        <label htmlFor="req-grade-select" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                          {t.requiredQuality}
                        </label>
                        <select
                          id="req-grade-select"
                          value={reqQuality}
                          onChange={(e) => setReqQuality(e.target.value as CropQuality)}
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                        >
                          <option value="Grade A">{translateGrade('Grade A', lang)}</option>
                          <option value="Grade B">{translateGrade('Grade B', lang)}</option>
                          <option value="Grade C">{translateGrade('Grade C', lang)}</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="req-budget-input" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                          {t.expectedBudget}
                        </label>
                        <input
                          id="req-budget-input"
                          type="number"
                          min={1}
                          step={0.5}
                          value={reqBudget}
                          onChange={(e) => setReqBudget(Number(e.target.value) || 0)}
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg font-mono"
                        />
                      </div>

                      <div>
                        <label htmlFor="req-date-input" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                          {t.deliveryDate}
                        </label>
                        <input
                          id="req-date-input"
                          type="date"
                          value={reqDeliveryDate}
                          onChange={(e) => setReqDeliveryDate(e.target.value)}
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg font-mono"
                        />
                      </div>

                      <div>
                        <button
                          type="submit"
                          className="w-full h-10 min-h-[40px] inline-flex items-center justify-center gap-1.5 px-4 text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-lg transition-colors cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>{t.saveRequirementBtn}</span>
                        </button>
                      </div>
                    </form>
                  </div>

                  <div className="rm-card rounded-2xl overflow-hidden">
                    <div className="p-5 border-b border-[#E4DEC9]">
                      <h3 className="text-base font-bold text-[#17231C] font-display">
                        {tr('Published Buyer Requirements', 'ప్రచురించిన కొనుగోలు అవసరాలు', 'प्रकाशित खरीद आवश्यकताएँ')}
                      </h3>
                    </div>
                    <div className="divide-y divide-[#E4DEC9]">
                      {buyerRequirements.map((r) => (
                        <div
                          key={r.id}
                          className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs hover:bg-[#FAF8F3]"
                        >
                          <div className="space-y-1">
                            <div className="font-bold text-sm text-[#17231C]">
                              {translateCrop(r.cropName, lang)}
                              {r.variety ? (
                                <span className="text-[#0F3D2A]"> · {translateVariety(r.variety, lang)}</span>
                              ) : null}{' '}
                              ·{' '}
                              <span className="font-mono">
                                {r.requiredQuantityKg.toLocaleString('en-IN')} kg
                              </span>{' '}
                              ({translateGrade(r.requiredQuality, lang)}) @ ₹{r.expectedPricePerKg}/kg
                            </div>
                            <div className="text-[#4A584F]">
                              {translateLocation(r.buyerOrganization, lang)} ·{' '}
                              {formatFullAddress(r.buyerAddress, lang)} ·{' '}
                              {tr('Delivery:', 'డెలివరీ:', 'डिलीवरी:')} {r.deliveryDate}
                            </div>
                            <div className="text-[#5A675E]">
                              {translateLocation(r.additionalRequirements, lang)}
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setMapModalTarget({
                                  id: `buyer-my-req-${r.id}`,
                                  kind: 'buyer',
                                  name: translateLocation(r.buyerOrganization, lang),
                                  subtitle: `${translateLocation(r.city, lang)}, ${translateLocation(r.district, lang)}`,
                                  addressQuery: `${r.buyerOrganization}, ${r.buyerAddress.streetName || ''}, ${r.buyerAddress.villageOrTown}, ${r.buyerAddress.city}, ${r.buyerAddress.district}, ${r.buyerAddress.state} ${r.buyerAddress.pinCode}, India`,
                                  displayAddress: formatFullAddress(r.buyerAddress, lang),
                                  metaText: `${translateCrop(r.cropName, lang)} · ₹${r.expectedPricePerKg}/kg`,
                                })
                              }
                              className="mt-1 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#0F3D2A] bg-[#EEF6F1] hover:bg-[#DCECE2] border border-[#C6DFCF] rounded-lg transition-colors cursor-pointer"
                            >
                              <MapPin className="w-3 h-3" aria-hidden="true" />
                              <span>{tr('View on Map', 'మ్యాప్‌లో చూడండి', 'मैप पर देखें')}</span>
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSearchCropQuery(r.cropName);
                              navigateToPage('find_farmers');
                            }}
                            className="px-3.5 py-2 min-h-[40px] text-xs font-semibold text-[#0F3D2A] bg-[#E3EFE8] hover:bg-[#D4E7DC] rounded-lg whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            {tr('Find Matching Farmers →', 'సరిపోయే రైతులను చూడండి →', 'उपयुक्त किसान खोजें →')}
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* PAGE 7: BUYER MODULE — SEARCH BY CROP & DISTANCE + MAKE OFFER (R1.2) */}
              {activePage === 'find_farmers' && (
                <div className="space-y-6">
                  <div className="rm-card rounded-2xl p-4 sm:p-6 space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                      <div>
                        <h2 className="text-xl font-bold text-[#17231C] font-display">
                          {tr(
                            'Search Farmers by Crop & Distance — Make Direct Offers',
                            'పంట & దూరం ఆధారంగా రైతులను వెతకండి — నేరుగా ఆఫర్ చేయండి',
                            'फसल और दूरी के अनुसार किसान खोजें — सीधा प्रस्ताव भेजें'
                          )}
                        </h2>
                        <p className="text-xs font-mono text-[#4A584F] mt-1">
                          {t.buyerCostFormulaNotice}
                          {searchLatencyMs !== null && ` · Search time: ${searchLatencyMs} ms`}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        aria-label={t.searchCropPlaceholder}
                        value={searchCropQuery}
                        onChange={(e) => setSearchCropQuery(e.target.value)}
                        placeholder={t.searchCropPlaceholder}
                        className="h-10 px-3.5 text-xs rm-input rounded-lg"
                      />
                      <select
                        aria-label={tr('Max distance filter', 'గరిష్ట దూరం', 'अधिकतम दूरी')}
                        value={maxDistanceFilter}
                        onChange={(e) => setMaxDistanceFilter(Number(e.target.value))}
                        className="h-10 px-3.5 text-xs rm-input rounded-lg"
                      >
                        <option value={0}>
                          {tr('All Distances', 'అన్ని దూరాలు', 'सभी दूरियाँ')}
                        </option>
                        <option value={50}>{tr('Within 50 km', '50 కి.మీ లోపు', '50 किमी के भीतर')}</option>
                        <option value={150}>{tr('Within 150 km', '150 కి.మీ లోపు', '150 किमी के भीतर')}</option>
                        <option value={300}>{tr('Within 300 km', '300 కి.మీ లోపు', '300 किमी के भीतर')}</option>
                      </select>
                      <select
                        aria-label={t.cropQuality}
                        value={qualityFilter}
                        onChange={(e) => setQualityFilter(e.target.value)}
                        className="h-10 px-3.5 text-xs rm-input rounded-lg"
                      >
                        <option value="all">{tr('All Quality Grades', 'అన్ని గ్రేడ్లు', 'सभी ग्रेड')}</option>
                        <option value="Grade A">{translateGrade('Grade A', lang)}</option>
                        <option value="Grade B">{translateGrade('Grade B', lang)}</option>
                        <option value="Grade C">{translateGrade('Grade C', lang)}</option>
                      </select>
                    </div>
                  </div>

                  {/* Custom Offer Form Modal / Inline Drawer when Buyer clicks Make Offer */}
                  {activeOfferTarget && (
                    <form
                      onSubmit={handleSubmitBuyerOfferToFarmer}
                      className="rm-card rounded-2xl p-5 border-2 border-[#0F3D2A] bg-[#FAF8F3] space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-base font-bold text-[#0F3D2A] font-display">
                          {tr(
                            `Make Custom Offer to ${activeOfferTarget.farmerName} — ${activeOfferTarget.cropName}${activeOfferTarget.variety ? ` (${activeOfferTarget.variety})` : ''}`,
                            `${translateLocation(activeOfferTarget.farmerName, 'te')} కు ఆఫర్ పంపండి${activeOfferTarget.variety ? ` — ${translateVariety(activeOfferTarget.variety, 'te')}` : ''}`,
                            `${translateLocation(activeOfferTarget.farmerName, 'hi')} को प्रस्ताव भेजें${activeOfferTarget.variety ? ` — ${translateVariety(activeOfferTarget.variety, 'hi')}` : ''}`
                          )}
                        </h3>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setMapModalTarget({
                                id: `farmer-offer-${activeOfferTarget.id}`,
                                kind: 'farmer',
                                name: translateLocation(activeOfferTarget.farmerName, lang),
                                subtitle: `${translateLocation(activeOfferTarget.city, lang)}, ${translateLocation(activeOfferTarget.district, lang)}`,
                                addressQuery: `${activeOfferTarget.farmLocation || ''}, ${activeOfferTarget.farmerAddress.villageOrTown}, ${activeOfferTarget.farmerAddress.city}, ${activeOfferTarget.farmerAddress.district}, ${activeOfferTarget.farmerAddress.state} ${activeOfferTarget.farmerAddress.pinCode}, India`,
                                displayAddress: formatFullAddress(activeOfferTarget.farmerAddress, lang),
                                metaText: `${translateCrop(activeOfferTarget.cropName, lang)} · ${activeOfferTarget.quantityKg.toLocaleString('en-IN')} kg`,
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#0F3D2A] bg-[#EEF6F1] hover:bg-[#DCECE2] border border-[#C6DFCF] rounded-lg transition-colors cursor-pointer"
                          >
                            <MapPin className="w-3 h-3" aria-hidden="true" />
                            <span>{tr('View on Map', 'మ్యాప్‌లో చూడండి', 'मैप पर देखें')}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveOfferTarget(null)}
                            className="text-xs font-semibold text-[#5A675E] hover:text-[#17231C] cursor-pointer"
                          >
                            ✕
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                        <div>
                          <label htmlFor="offer-qty" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                            {t.requiredQty}
                          </label>
                          <input
                            id="offer-qty"
                            type="number"
                            min={10}
                            max={activeOfferTarget.quantityKg}
                            value={offerQtyInput}
                            onChange={(e) => setOfferQtyInput(Number(e.target.value) || 0)}
                            className="w-full h-10 px-3 text-xs rm-input rounded-lg font-mono"
                          />
                        </div>
                        <div>
                          <label htmlFor="offer-price" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                            {tr('Your Offer Price (₹/kg)', 'మీ ఆఫర్ ధర (₹/కిలో)', 'आपका प्रस्तावित भाव (₹/किग्रा)')}
                          </label>
                          <input
                            id="offer-price"
                            type="number"
                            min={1}
                            step={0.5}
                            value={offerPriceInput}
                            onChange={(e) => setOfferPriceInput(Number(e.target.value) || 0)}
                            className="w-full h-10 px-3 text-xs rm-input rounded-lg font-mono"
                          />
                        </div>
                        <button
                          type="submit"
                          className="h-10 min-h-[40px] px-4 text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-lg cursor-pointer"
                        >
                          {t.sendRequest}
                        </button>
                      </div>

                      {offerModalFairness && (
                        <div
                          role={
                            offerModalFairness.isBelowFairRange || offerModalFairness.isAboveFairRange
                              ? 'alert'
                              : 'status'
                          }
                          className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
                            offerModalFairness.isBelowFairRange
                              ? 'bg-[#FEF6EB] border-[#E5C298] text-[#9A4E12]'
                              : offerModalFairness.isAboveFairRange
                              ? 'bg-amber-50 border-amber-300 text-amber-950'
                              : 'bg-[#EEF6F1] border-[#B7D3C0] text-[#0F3D2A]'
                          }`}
                        >
                          {offerModalFairness.isBelowFairRange || offerModalFairness.isAboveFairRange ? (
                            <AlertTriangle className="w-4 h-4 shrink-0" />
                          ) : (
                            <CheckCircle2 className="w-4 h-4 shrink-0" />
                          )}
                          <span>
                            {offerModalFairness.isBelowFairRange
                              ? tr(
                                  `Low-Offer Warning: ₹${offerPriceInput}/kg is ₹${offerModalFairness.shortfallPerKg}/kg below fair mandi range (₹${offerModalFairness.fairMinPerKg}–₹${offerModalFairness.fairMaxPerKg}/kg).`,
                                  `తక్కువ ధర హెచ్చరిక: ₹${offerPriceInput}/కిలో సరైన మార్కెట్ ధర పరిధి (₹${offerModalFairness.fairMinPerKg}–₹${offerModalFairness.fairMaxPerKg}/కిలో) కంటే తక్కువగా ఉంది.`,
                                  `कम भाव चेतावनी: ₹${offerPriceInput}/किग्रा उचित मंडी सीमा (₹${offerModalFairness.fairMinPerKg}–₹${offerModalFairness.fairMaxPerKg}/किग्रा) से कम है।`
                                )
                              : offerModalFairness.isAboveFairRange
                              ? tr(
                                  `High-Price Warning: ₹${offerPriceInput}/kg crosses ₹${offerModalFairness.excessPerKg}/kg above fair mandi range (₹${offerModalFairness.fairMinPerKg}–₹${offerModalFairness.fairMaxPerKg}/kg).`,
                                  `అధిక ధర హెచ్చరిక: ₹${offerPriceInput}/కిలో సరైన మార్కెట్ ధర పరిధి (₹${offerModalFairness.fairMinPerKg}–₹${offerModalFairness.fairMaxPerKg}/కిలో) ను దాటింది.`,
                                  `अधिक भाव चेतावनी: ₹${offerPriceInput}/किग्रा उचित मंडी सीमा (₹${offerModalFairness.fairMinPerKg}–₹${offerModalFairness.fairMaxPerKg}/किग्रा) से ऊपर है।`
                                )
                              : tr(
                                  `Fair offer within mandi range (₹${offerModalFairness.fairMinPerKg}–₹${offerModalFairness.fairMaxPerKg}/kg).`,
                                  `సరైన ఆఫర్ (మార్కెట్ పరిధి ₹${offerModalFairness.fairMinPerKg}–₹${offerModalFairness.fairMaxPerKg}/కిలో).`,
                                  `उचित प्रस्ताव (मंडी सीमा ₹${offerModalFairness.fairMinPerKg}–₹${offerModalFairness.fairMaxPerKg}/किग्रा)।`
                                )}
                          </span>
                        </div>
                      )}
                    </form>
                  )}

                  <div className="rm-card rounded-2xl overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[#E4DEC9] bg-[#F1EDE2]/70 text-[11px] font-bold text-[#36443B] uppercase tracking-wider">
                            <th className="py-3.5 px-4">{tr('Farmer & Address', 'రైతు & చిరునామా', 'किसान व पता')}</th>
                            <th className="py-3.5 px-4">{tr('Crop & Grade', 'పంట & నాణ్యత', 'फसल व ग्रेड')}</th>
                            <th className="py-3.5 px-4 text-right">{tr('Quantity', 'పరిమాణం', 'मात्रा')}</th>
                            <th className="py-3.5 px-4 text-right">{tr('Farmer Ask', 'రైతు ధర', 'अपेक्षित भाव')}</th>
                            <th className="py-3.5 px-4 text-right">{t.estDistance}</th>
                            <th className="py-3.5 px-4 text-right">{t.estTransport}</th>
                            <th className="py-3.5 px-4 text-right">{tr('Total Cost', 'మొత్తం ఖర్చు', 'कुल लागत')}</th>
                            <th className="py-3.5 px-4 text-right">{tr('Action', 'చర్య', 'कार्य')}</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E4DEC9] text-xs">
                          {displayedFarmerCropsForBuyer.map((fc) => {
                            const distKm = fc.distanceKm;
                            const vehicle = selectRecommendedVehicle(fc.quantityKg);
                            const trips = Math.max(
                              1,
                              Math.ceil(fc.quantityKg / vehicle.capacityKg)
                            );
                            const transportCost = distKm * vehicle.ratePerKm * trips;
                            const otherCharges = Math.round(
                              (fc.quantityKg / 1000) * vehicle.loadingChargePerTon
                            );
                            const cropPurchaseAmount = fc.quantityKg * fc.expectedPricePerKg;
                            const totalPurchaseCost =
                              cropPurchaseAmount + transportCost + otherCharges;
                            const landedPerKg = +(totalPurchaseCost / fc.quantityKg).toFixed(2);

                            const buyerReq = buyerRequirements.find(
                              (r) => r.cropName.toLowerCase() === fc.cropName.toLowerCase()
                            );
                            const meetsQty = buyerReq
                              ? fc.quantityKg >= buyerReq.requiredQuantityKg * 0.5
                              : true;
                            const meetsQuality = buyerReq
                              ? qualityRank(fc.quality) >= qualityRank(buyerReq.requiredQuality)
                              : true;

                            return (
                              <tr key={fc.id} className="hover:bg-[#FAF8F3]">
                                <td className="py-3.5 px-4">
                                  <div className="font-bold text-[#17231C]">
                                    {translateLocation(fc.farmerName, lang)}
                                  </div>
                                  <div className="text-[11px] text-[#5A675E] mt-0.5">
                                    {formatFullAddress(fc.farmerAddress, lang)}
                                  </div>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setMapModalTarget({
                                        id: `farmer-lot-${fc.id}`,
                                        kind: 'farmer',
                                        name: translateLocation(fc.farmerName, lang),
                                        subtitle: `${translateLocation(fc.city, lang)}, ${translateLocation(fc.district, lang)}`,
                                        addressQuery: `${fc.farmLocation || ''}, ${fc.farmerAddress.villageOrTown}, ${fc.farmerAddress.city}, ${fc.farmerAddress.district}, ${fc.farmerAddress.state} ${fc.farmerAddress.pinCode}, India`,
                                        displayAddress: formatFullAddress(fc.farmerAddress, lang),
                                        metaText: `${translateCrop(fc.cropName, lang)} · ${fc.quantityKg.toLocaleString('en-IN')} kg`,
                                      })
                                    }
                                    className="mt-1 inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-semibold text-[#0F3D2A] bg-[#EEF6F1] hover:bg-[#DCECE2] border border-[#C6DFCF] rounded-md transition-colors cursor-pointer"
                                  >
                                    <MapPin className="w-3 h-3" aria-hidden="true" />
                                    <span>{tr('View on Map', 'మ్యాప్‌లో చూడండి', 'मैप पर देखें')}</span>
                                  </button>
                                </td>
                                <td className="py-3.5 px-4">
                                  <div className="font-bold text-[#17231C]">
                                    {translateCrop(fc.cropName, lang)}
                                  </div>
                                  {fc.variety && (
                                    <div className="text-[11px] font-semibold text-[#0F3D2A]">
                                      {translateVariety(fc.variety, lang)}
                                    </div>
                                  )}
                                  <div className="text-[11px] text-[#0F3D2A] font-bold">
                                    {translateGrade(fc.quality, lang)} · {fc.harvestDate}
                                  </div>
                                  {meetsQty && meetsQuality ? (
                                    <div className="text-[11px] text-[#156042] flex items-center gap-1 mt-0.5">
                                      <CheckCircle2 className="w-3 h-3" />{' '}
                                      {tr('Meets quality & qty', 'సరిపోతుంది', 'उपयुक्त')}
                                    </div>
                                  ) : (
                                    <div className="text-[11px] text-[#C86D24] flex items-center gap-1 mt-0.5">
                                      <AlertTriangle className="w-3 h-3" />{' '}
                                      {tr('Partial match', 'పాక్షిక సరిపోలిక', 'आंशिक मिलान')}
                                    </div>
                                  )}
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono tabular-nums font-bold">
                                  {fc.quantityKg.toLocaleString('en-IN')} kg
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                                  ₹{fc.expectedPricePerKg}/kg
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                                  {distKm} km
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono tabular-nums text-[#36443B]">
                                  +{formatCurrency(transportCost + otherCharges)}
                                </td>
                                <td className="py-3.5 px-4 text-right font-mono tabular-nums">
                                  <div className="font-bold text-sm text-[#17231C]">
                                    {formatCurrency(totalPurchaseCost)}
                                  </div>
                                  <div className="text-[11px] text-[#5A675E]">
                                    ₹{landedPerKg}/kg
                                  </div>
                                </td>
                                <td className="py-3.5 px-4 text-right">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setActiveOfferTarget(fc);
                                      setOfferQtyInput(fc.quantityKg);
                                      setOfferPriceInput(fc.expectedPricePerKg);
                                    }}
                                    className="px-3.5 py-2 min-h-[38px] text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                                  >
                                    {tr('Make Offer', 'ఆఫర్ చేయండి', 'प्रस्ताव भेजें')}
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              )}

              {/* PAGE 8: UNIFIED TRADE HUB (NOTIFICATION BELL, MY ORDERS, 4-STAGE TIMELINE & ORDER CHAT) */}
              {activePage === 'trade' && (
                <TradeHubView
                  lang={lang}
                  currentUser={currentUser}
                  requests={tradeRequests}
                  markets={markets}
                  highlightedOrderId={selectedChatOrderId}
                  onRefresh={hydrateFromServer}
                  onUpdateStatus={handleUpdateRequestStatus}
                  onPayOrder={handlePayOrder}
                  onPayAdvance={handlePayAdvance}
                  onRateOrder={handleRateOrder}
                  onRaiseDispute={handleRaiseDispute}
                  onSendMessage={handleSendChatMessage}
                  onViewLocation={setMapModalTarget}
                />
              )}

              {/* PAGE: TRUST, PHOTO QUALITY GRADING, BUYER OTP+GSTIN & DISPUTES */}
              {activePage === 'trust_quality' && (
                <TrustAndQualityView
                  lang={lang}
                  currentUser={currentUser}
                  disputes={disputes}
                  onUserVerified={(updated) => {
                    setCurrentUser(updated);
                    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
                  }}
                  onDisputeUpdated={(updated) => {
                    setDisputes((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
                  }}
                  onNotify={showToast}
                />
              )}

              {/* PAGE 9: MARKET ADMIN CONSOLE */}
              {activePage === 'manage_markets' && (
                <MarketAdminView
                  lang={lang}
                  currentUser={currentUser}
                  markets={markets}
                  availableCrops={availableCrops}
                  onAddCustomCrop={handleAddCustomCrop}
                  onAddMarket={handleAddMarket}
                  onAddOrUpdateCropPrice={handleAddOrUpdateCropPrice}
                />
              )}

              {/* PAGE 10: ADMIN CONTROL CENTER (8 MODULES) */}
              {activePage === 'audit_logs' && currentUser.role === 'market_admin' && (
                <MainAdminView
                  lang={lang}
                  currentUser={currentUser}
                  users={users}
                  farmerCrops={farmerCrops}
                  buyerRequirements={buyerRequirements}
                  tradeRequests={tradeRequests}
                  disputes={disputes}
                  markets={markets}
                  activityLogs={activityLogs}
                  availableCrops={availableCrops}
                  onUserUpdated={(updated) => {
                    setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
                    if (updated.id === currentUser.id) {
                      setCurrentUser(updated);
                    }
                  }}
                  onCropUpdated={(updated) => {
                    setFarmerCrops((prev) =>
                      prev.map((c) => (c.id === updated.id ? updated : c))
                    );
                  }}
                  onDisputeUpdated={(updated) => {
                    setDisputes((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
                  }}
                  onToggleApproveMarketAdmin={handleToggleApproveMarketAdmin}
                  onRemoveFarmerCrop={handleDeleteFarmerCrop}
                  onRemoveBuyerRequirement={async (id) => {
                    try {
                      await api.deleteRequirement(id);
                      setBuyerRequirements((prev) => prev.filter((b) => b.id !== id));
                    } catch (err: unknown) {
                      showToast(err instanceof Error ? err.message : 'Failed to remove.');
                    }
                  }}
                  onNotify={showToast}
                />
              )}

              {/* PAGE 11: PROFILE */}
              {activePage === 'profile' && profileForm && (
                <div className="rm-card rounded-2xl p-4 sm:p-6 max-w-4xl">
                  <h2 className="text-xl font-bold text-[#17231C] font-display">
                    {tr(
                      'User Profile & 12-Field Registered Address Details',
                      'వినియోగదారు ప్రొఫైల్ & పూర్తి చిరునామా వివరాలు',
                      'उपयोगकर्ता प्रोफ़ाइल और पंजीकृत पता विवरण'
                    )}
                  </h2>
                  <p className="text-xs text-[#5A675E] mt-1">{t.addressHelper}</p>

                  <div className="mt-4 p-4 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9] space-y-1">
                    <div className="text-[11px] font-mono font-bold text-[#C86D24] uppercase tracking-wider">
                      {translateRole(profileForm.role, lang)} ·{' '}
                      {tr('Registered Full Address', 'నమోదైన పూర్తి చిరునామా', 'पंजीकृत पूरा पता')}
                    </div>
                    <div className="text-sm font-bold text-[#17231C]">
                      {translateLocation(profileForm.fullName, lang)}
                    </div>
                    <div className="text-xs text-[#36443B]">
                      {formatFullAddress(profileForm.address, lang)}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setMapModalTarget({
                          id: `profile-${profileForm.id}`,
                          kind:
                            profileForm.role === 'buyer'
                              ? 'buyer'
                              : profileForm.role === 'farmer'
                              ? 'farmer'
                              : 'yard',
                          name: translateLocation(profileForm.fullName, lang),
                          subtitle: `${translateRole(profileForm.role, lang)} · ${translateLocation(profileForm.address.city, lang)}`,
                          addressQuery: `${profileForm.address.streetName || ''}, ${profileForm.address.villageOrTown}, ${profileForm.address.city}, ${profileForm.address.district}, ${profileForm.address.state} ${profileForm.address.pinCode}, India`,
                          displayAddress: formatFullAddress(profileForm.address, lang),
                        })
                      }
                      className="mt-1.5 inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#0F3D2A] bg-[#EEF6F1] hover:bg-[#DCECE2] border border-[#C6DFCF] rounded-lg transition-colors cursor-pointer"
                    >
                      <MapPin className="w-3 h-3" aria-hidden="true" />
                      <span>{tr('View on Map', 'మ్యాప్‌లో చూడండి', 'मैप पर देखें')}</span>
                    </button>
                  </div>

                  <form
                    onSubmit={async (e) => {
                      e.preventDefault();
                      try {
                        const res = await api.updateProfile({
                          fullName: profileForm.fullName,
                          email: profileForm.email,
                          phone: profileForm.phone,
                          address: profileForm.address,
                        });
                        setUsers((prev) =>
                          prev.map((u) => (u.id === res.user.id ? res.user : u))
                        );
                        setCurrentUser(res.user);
                        showToast(
                          tr(
                            'Profile and address updated. All road distances recalculated!',
                            'ప్రొఫైల్ మరియు చిరునామా నవీకరించబడ్డాయి!',
                            'प्रोफ़ाइल और पता अपडेट हो गया!'
                          )
                        );
                      } catch (err: unknown) {
                        showToast(err instanceof Error ? err.message : 'Profile update failed.');
                      }
                    }}
                    className="mt-6 space-y-5"
                  >
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="prof-fullname" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                          {t.fullName}
                        </label>
                        <input
                          id="prof-fullname"
                          type="text"
                          value={profileForm.fullName}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, fullName: e.target.value })
                          }
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                        />
                      </div>
                      <div>
                        <label htmlFor="prof-username" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                          {t.username}
                        </label>
                        <input
                          id="prof-username"
                          type="text"
                          value={profileForm.username}
                          disabled
                          className="w-full h-10 px-3 text-xs bg-[#F1EDE2] border border-[#E4DEC9] rounded-lg font-mono text-[#5A675E]"
                        />
                      </div>
                      <div>
                        <label htmlFor="prof-email" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                          {t.emailAddress}
                        </label>
                        <input
                          id="prof-email"
                          type="email"
                          value={profileForm.email}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, email: e.target.value })
                          }
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                        />
                      </div>
                      <div>
                        <label htmlFor="prof-phone" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                          {t.phoneNumber}
                        </label>
                        <input
                          id="prof-phone"
                          type="text"
                          value={profileForm.phone}
                          onChange={(e) =>
                            setProfileForm({ ...profileForm, phone: e.target.value })
                          }
                          className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                        />
                      </div>
                    </div>

                    <div className="pt-4 border-t border-[#E4DEC9]">
                      <h3 className="text-xs font-bold text-[#0F3D2A] mb-3">
                        {t.addressSectionTitle}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label htmlFor="prof-house" className="block text-xs font-medium text-[#36443B] mb-1.5">
                            {t.houseNumber}
                          </label>
                          <input
                            id="prof-house"
                            type="text"
                            value={profileForm.address.houseNumber}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                address: { ...profileForm.address, houseNumber: e.target.value },
                              })
                            }
                            className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                          />
                        </div>
                        <div>
                          <label htmlFor="prof-street" className="block text-xs font-medium text-[#36443B] mb-1.5">
                            {t.streetName}
                          </label>
                          <input
                            id="prof-street"
                            type="text"
                            value={profileForm.address.streetName}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                address: { ...profileForm.address, streetName: e.target.value },
                              })
                            }
                            className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                          />
                        </div>
                        <div>
                          <label htmlFor="prof-village" className="block text-xs font-medium text-[#36443B] mb-1.5">
                            {t.villageOrTown}
                          </label>
                          <input
                            id="prof-village"
                            type="text"
                            value={profileForm.address.villageOrTown}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                address: { ...profileForm.address, villageOrTown: e.target.value },
                              })
                            }
                            className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                          />
                        </div>
                        <div>
                          <label htmlFor="prof-city" className="block text-xs font-medium text-[#36443B] mb-1.5">
                            {t.city}
                          </label>
                          <input
                            id="prof-city"
                            type="text"
                            value={profileForm.address.city}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                address: { ...profileForm.address, city: e.target.value },
                              })
                            }
                            className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                          />
                        </div>
                        <div>
                          <label htmlFor="prof-district" className="block text-xs font-medium text-[#36443B] mb-1.5">
                            {t.district}
                          </label>
                          <input
                            id="prof-district"
                            type="text"
                            value={profileForm.address.district}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                address: { ...profileForm.address, district: e.target.value },
                              })
                            }
                            className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                          />
                        </div>
                        <div>
                          <label htmlFor="prof-state" className="block text-xs font-medium text-[#36443B] mb-1.5">
                            {t.state}
                          </label>
                          <input
                            id="prof-state"
                            type="text"
                            value={profileForm.address.state}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                address: { ...profileForm.address, state: e.target.value },
                              })
                            }
                            className="w-full h-10 px-3 text-xs rm-input rounded-lg"
                          />
                        </div>
                        <div>
                          <label htmlFor="prof-pin" className="block text-xs font-medium text-[#36443B] mb-1.5">
                            {t.pinCode}
                          </label>
                          <input
                            id="prof-pin"
                            type="text"
                            value={profileForm.address.pinCode}
                            onChange={(e) =>
                              setProfileForm({
                                ...profileForm,
                                address: { ...profileForm.address, pinCode: e.target.value },
                              })
                            }
                            className="w-full h-10 px-3 text-xs rm-input rounded-lg font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="h-10 min-h-[40px] px-5 text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-xl transition-colors cursor-pointer"
                    >
                      {tr(
                        'Save Profile & Recalculate Distances',
                        'చిరునామా వివరాలు సేవ్ చేయండి',
                        'प्रोफ़ाइल सहेजें व दूरी पुनः गणना करें'
                      )}
                    </button>
                  </form>
                </div>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <LocationMapModal
        target={mapModalTarget}
        currentUser={currentUser}
        lang={lang}
        onClose={() => setMapModalTarget(null)}
      />
    </div>
    </MotionConfig>
  );
}
