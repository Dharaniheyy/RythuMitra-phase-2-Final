import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { EASE_SMOOTH } from '../lib/motion';
import { ChevronLeft, ChevronRight, X, CheckCircle2, Sprout } from 'lucide-react';
import { Language } from '../types';
import { SpeakButton } from './SpeakButton';

interface OnboardingTourProps {
  lang: Language;
  role?: 'farmer' | 'buyer' | 'market_admin';
  highlighted?: boolean;
  onClose: () => void;
  onNavigate?: (page: string) => void;
}

const STEPS: Array<{
  title: Record<Language, string>;
  body: Record<Language, string>;
  targetPage: string;
}> = [
  {
    title: {
      en: '1. List Your Crop in Under 1 Minute',
      te: '1. నిమిషంలోపు మీ పంటను నమోదు చేయండి',
      hi: '1. 1 मिनट से कम में अपनी फसल सूचीबद्ध करें',
    },
    body: {
      en: 'Use voice or text in English, Telugu, or Hindi on "My Crops" to auto-fill crop name, quantity, grade, and expected price. You can also grade crop photos.',
      te: '"నా పంటల వివరాలు" పేజీలో వాయిస్ లేదా టెక్స్ట్ ద్వారా పంట పేరు, పరిమాణం, గ్రేడ్ మరియు ధరను సెకన్లలో నమోదు చేయండి.',
      hi: '"मेरी फसलें" पर आवाज़ या टेक्स्ट से फसल का नाम, मात्रा, ग्रेड और मूल्य तुरंत भरें और फोटो से गुणवत्ता जांचें।',
    },
    targetPage: 'my_crops',
  },
  {
    title: {
      en: '2. Check Fair Price Guidance & 7-Day Forecast',
      te: '2. గిట్టుబాటు ధర & 7-రోజుల అంచనా చూడండి',
      hi: '2. उचित मूल्य मार्गदर्शन और 7-दिन का पूर्वानुमान देखें',
    },
    body: {
      en: 'View mandi prices across your 5 nearest markets, see the fair price range, check 7-day forecasted trends with MAPE accuracy, and spot buyer demand by area.',
      te: 'మీ దగ్గరలోని 5 మార్కెట్ల ధరలు, సరైన ధర పరిధి, 7-రోజుల ధర అంచనా (MAPE) మరియు ఏ ప్రాంతంలో డిమాండ్ ఉందో చూడండి.',
      hi: 'अपने सबसे नजदीकी 5 मंडियों के भाव, उचित मूल्य सीमा, 7-दिन का पूर्वानुमान (MAPE) और क्षेत्रवार खरीदार मांग देखें।',
    },
    targetPage: 'price_guidance',
  },
  {
    title: {
      en: '3. Compare Transport Cost & Net Profit',
      te: '3. రవాణా ఖర్చు & నికర లాభం పోల్చండి',
      hi: '3. परिवहन लागत और शुद्ध लाभ की तुलना करें',
    },
    body: {
      en: 'Never rely only on headline prices. RythuMitra deducts transport, market fees, loading, and spoilage to rank the highest take-home net profit option.',
      te: 'కేవలం పంట ధర మాత్రమే కాకుండా రవాణా, మార్కెట్ ఫీజు మరియు తరుగుదల ఖర్చులు తీసివేసి అత్యధిక నికర లాభం వచ్చే ఎంపికను ఎంచుకోండి.',
      hi: 'केवल बोली मूल्य न देखें। रैतुमित्र परिवहन, मंडी शुल्क और नुकसान घटाकर सबसे अधिक शुद्ध लाभ वाला विकल्प दिखाता है।',
    },
    targetPage: 'profit_calc',
  },
  {
    title: {
      en: '4. Trade with Verified Buyers & Safe Trust',
      te: '4. ధృవీకరించబడిన కొనుగోలుదారులతో సురక్షిత వ్యాపారం',
      hi: '4. सत्यापित खरीदारों के साथ सुरक्षित व्यापार',
    },
    body: {
      en: 'Check OTP and GSTIN verification status, get automatic warnings on low offers below fair range, and see buyer star ratings before accepting.',
      te: 'OTP మరియు GSTIN ధృవీకరణ, తక్కువ ధర ఆఫర్‌లపై హెచ్చరికలు మరియు కొనుగోలుదారు రేటింగ్‌లను చూసి ఆమోదించండి.',
      hi: 'ओटीपी और जीएसटीआईएन सत्यापन, कम बोली पर चेतावनी और खरीदार रेटिंग देखकर ही प्रस्ताव स्वीकार करें।',
    },
    targetPage: 'trade',
  },
  {
    title: {
      en: '5. Track Delivery, Payment Receipt & Disputes',
      te: '5. డెలివరీ, చెల్లింపు రసీదు & వివాద పరిష్కారం',
      hi: '5. डिलीवरी, भुगतान रसीद और विवाद समाधान ट्रैक करें',
    },
    body: {
      en: 'Track orders from Accepted to Picked Up, Delivered, and Paid via Razorpay sandbox with a downloadable receipt, rating, and 48-hour dispute support.',
      te: 'ఆమోదం నుండి పికప్, డెలివరీ మరియు చెల్లింపు రసీదు వరకు ట్రాక్ చేయండి. 48 గంటలలోపు వివాదాలను నమోదు చేయవచ్చు.',
      hi: 'स्वीकृत से पिकअप, डिलीवरी और सैंडबॉक्स भुगतान रसीद तक ऑर्डर ट्रैक करें। डिलीवरी के 48 घंटे के भीतर विवाद दर्ज करें।',
    },
    targetPage: 'trade',
  },
];

function resolveTargetPage(
  targetPage: string,
  role?: 'farmer' | 'buyer' | 'market_admin'
): string {
  if (role === 'buyer') {
    if (targetPage === 'my_crops') return 'find_farmers';
    if (targetPage === 'price_guidance') return 'market_prices';
    if (targetPage === 'profit_calc') return 'my_requirements';
  }
  if (role === 'market_admin') {
    if (targetPage === 'my_crops') return 'manage_markets';
    if (targetPage === 'profit_calc') return 'trust_quality';
    if (targetPage === 'trade') return 'trust_quality';
  }
  return targetPage;
}

export const OnboardingTour: React.FC<OnboardingTourProps> = ({
  lang,
  role,
  highlighted = false,
  onClose,
  onNavigate,
}) => {
  const [stepIdx, setStepIdx] = useState(0);
  const [stepDir, setStepDir] = useState<1 | -1>(1);
  const step = STEPS[stepIdx];
  const resolvedTargetPage = resolveTargetPage(step.targetPage, role);
  const fullSpeech = `${step.title[lang]}. ${step.body[lang]}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.985 }}
      transition={{ duration: 0.24, ease: EASE_SMOOTH }}
      role="region"
      aria-label={
        lang === 'te'
          ? 'రైతుమిత్ర పరిచయ మార్గదర్శి'
          : lang === 'hi'
          ? 'रैतुमित्र मार्गदर्शन'
          : 'RythuMitra Guided Onboarding'
      }
      className={`rm-card rounded-2xl p-5 border-2 border-[#0F3D2A] bg-white space-y-4 transition-shadow ${
        highlighted ? 'ring-4 ring-amber-400/70 shadow-lg' : ''
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[#E4DEC9]">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-[#0F3D2A] text-amber-300 flex items-center justify-center shrink-0">
            <Sprout className="w-5 h-5" aria-hidden="true" />
          </div>
          <div>
            <div className="text-xs font-mono font-bold text-[#C86D24]">
              {lang === 'te'
                ? `దశ ${stepIdx + 1} / ${STEPS.length}`
                : lang === 'hi'
                ? `चरण ${stepIdx + 1} / ${STEPS.length}`
                : `Step ${stepIdx + 1} of ${STEPS.length}`}
            </div>
            <h3 className="text-base font-bold text-[#17231C] font-display">
              {step.title[lang]}
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <SpeakButton lang={lang} text={fullSpeech} />
          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'te' ? 'మూసివేయండి' : lang === 'hi' ? 'बंद करें' : 'Close tour'}
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-lg border border-[#E4DEC9] bg-[#FAF8F3] hover:bg-[#F1EDE2] text-[#36443B] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.p
          key={`step-body-${stepIdx}`}
          initial={{ opacity: 0, x: stepDir * 16 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: stepDir * -16 }}
          transition={{ duration: 0.2, ease: EASE_SMOOTH }}
          className="text-sm text-[#36443B] leading-relaxed"
        >
          {step.body[lang]}
        </motion.p>
      </AnimatePresence>

      {/* Progress dots */}
      <div className="flex items-center gap-1.5" aria-hidden="true">
        {STEPS.map((_, idx) => (
          <div
            key={idx}
            className={`h-2 rounded-full transition-all ${
              idx === stepIdx ? 'w-8 bg-[#0F3D2A]' : 'w-2.5 bg-[#DFD7C2]'
            }`}
          />
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={stepIdx === 0}
            onClick={() => {
              setStepDir(-1);
              setStepIdx((i) => Math.max(0, i - 1));
            }}
            className="inline-flex items-center gap-1 min-h-[44px] px-3.5 text-xs font-semibold rounded-xl border border-[#DFD7C2] bg-[#FAF8F3] hover:bg-[#F1EDE2] disabled:opacity-40 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>{lang === 'te' ? 'వెనుకకు' : lang === 'hi' ? 'पिछला' : 'Back'}</span>
          </button>

          {onNavigate && (
            <button
              type="button"
              onClick={() => onNavigate(resolvedTargetPage)}
              className="min-h-[44px] px-3.5 text-xs font-semibold text-[#0F3D2A] bg-[#EEF6F1] hover:bg-[#DFECE4] rounded-xl cursor-pointer"
            >
              {lang === 'te'
                ? 'ఈ పేజీకి వెళ్లండి →'
                : lang === 'hi'
                ? 'इस पेज पर जाएँ →'
                : 'Open Screen →'}
            </button>
          )}
        </div>

        {stepIdx < STEPS.length - 1 ? (
          <button
            type="button"
            onClick={() => {
              setStepDir(1);
              setStepIdx((i) => Math.min(STEPS.length - 1, i + 1));
            }}
            className="inline-flex items-center gap-1 min-h-[44px] px-4 text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-xl cursor-pointer"
          >
            <span>{lang === 'te' ? 'తరువాత' : lang === 'hi' ? 'अगला' : 'Next'}</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-xl cursor-pointer"
          >
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>{lang === 'te' ? 'పూర్తయింది' : lang === 'hi' ? 'समाप्त' : 'Finish Tour'}</span>
          </button>
        )}
      </div>
    </motion.div>
  );
};
