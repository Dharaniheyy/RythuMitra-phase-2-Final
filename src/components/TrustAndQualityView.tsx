import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CARD_TRANSITION } from '../lib/motion';
import {
  Camera,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  Upload,
  FileCheck2,
  FlaskConical,
  Loader2,
  Mail,
  Lock,
  Eye,
  EyeOff,
} from 'lucide-react';
import {
  DisputeRecord,
  DisputeStatus,
  Language,
  PhotoGradeResult,
  UserAccount,
} from '../types';
import {
  Benchmark40Summary,
  classifyCropImageFromPixels,
  run40ImageBenchmark,
} from '../logic/cropGrader';
import { api } from '../api/client';
import { SpeakButton } from './SpeakButton';

interface TrustAndQualityViewProps {
  lang: Language;
  currentUser: UserAccount;
  disputes: DisputeRecord[];
  onUserVerified: (updated: UserAccount) => void;
  onDisputeUpdated: (updated: DisputeRecord) => void;
  onNotify: (msg: string) => void;
}

const SAMPLE_PHOTOS = [
  { label: 'Tomatoes', url: '/src/assets/images/crop_tomatoes_1793342840644.jpg' },
  { label: 'Green Chilli', url: '/src/assets/images/crop_green_chilli_1793342841275.jpg' },
  { label: 'Onions', url: '/src/assets/images/crop_onions_1793342842316.jpg' },
  { label: 'Turmeric', url: '/src/assets/images/crop_turmeric_1793342845339.jpg' },
];

export const TrustAndQualityView: React.FC<TrustAndQualityViewProps> = ({
  lang,
  currentUser,
  disputes,
  onUserVerified,
  onDisputeUpdated,
  onNotify,
}) => {
  // Photo Grader State
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [gradeResult, setGradeResult] = useState<PhotoGradeResult | null>(null);
  const [benchmark, setBenchmark] = useState<Benchmark40Summary | null>(null);
  const [gradingError, setGradingError] = useState('');

  // Buyer Email & Password + GSTIN + Trade Licence Verification State
  const [emailInput, setEmailInput] = useState(currentUser.email || '');
  const [passwordInput, setPasswordInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [gstinInput, setGstinInput] = useState('37AABCU9603R1ZM');
  const [licenceFileName, setLicenceFileName] = useState('');
  const [licenceMimeType, setLicenceMimeType] = useState('');
  const [licenceBase64, setLicenceBase64] = useState('');
  const [licenceSizeKb, setLicenceSizeKb] = useState(0);
  const [verifyError, setVerifyError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const verifyInFlightRef = useRef<boolean>(false);

  // Admin Dispute Resolution notes
  const [resolutionNotes, setResolutionNotes] = useState<Record<string, string>>({});

  const gradeImageElement = (src: string) => {
    setGradingError('');
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = canvasRef.current || document.createElement('canvas');
      canvas.width = 64;
      canvas.height = 64;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, 64, 64);
      const imageData = ctx.getImageData(0, 0, 64, 64);
      const result = classifyCropImageFromPixels(imageData.data);
      setGradeResult(result);
    };
    img.onerror = () => {
      setGradingError(
        lang === 'te'
          ? 'ఫోటోను చదవడంలో లోపం జరిగింది.'
          : lang === 'hi'
          ? 'फोटो पढ़ने में त्रुटि हुई।'
          : 'Could not read image pixels. Please try a JPG/PNG file.'
      );
    };
    img.src = src;
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setPreviewUrl(dataUrl);
      gradeImageElement(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleRun40Benchmark = () => {
    const summary = run40ImageBenchmark();
    setBenchmark(summary);
  };

  const handleConfirmVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyInFlightRef.current || verifying) return;
    setVerifyError('');

    const cleanEmail = emailInput.trim();
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setVerifyError(
        lang === 'te'
          ? 'దయచేసి సరైన ఈమెయిల్ చిరునామాను నమోదు చేయండి.'
          : lang === 'hi'
          ? 'कृपया एक मान्य ईमेल पता दर्ज करें।'
          : 'Please enter a valid registered email address.'
      );
      return;
    }
    if (!passwordInput || passwordInput.length < 6) {
      setVerifyError(
        lang === 'te'
          ? 'దయచేసి మీ ఖాతా పాస్‌వర్డ్ (కనీసం 6 అక్షరాలు) నమోదు చేయండి.'
          : lang === 'hi'
          ? 'कृपया अपना खाता पासवर्ड (कम से कम 6 अक्षर) दर्ज करें।'
          : 'Please enter your account password (minimum 6 characters).'
      );
      return;
    }
    if (!licenceFileName.trim() || !licenceBase64 || !licenceMimeType) {
      setVerifyError(
        lang === 'te'
          ? 'చెల్లని లైసెన్స్: దయచేసి మీ ప్రభుత్వ ట్రేడ్ లైసెన్స్ లేదా GST సర్టిఫికెట్ (PDF, JPG, PNG) అప్‌లోడ్ చేయండి.'
          : lang === 'hi'
          ? 'अमान्य लाइसेंस: कृपया अपना सरकारी ट्रेड लाइसेंस या GST प्रमाणपत्र (PDF, JPG, PNG) अपलोड करें।'
          : 'Invalid licence: Please upload your government trade licence, GST certificate, or APMC licence (PDF, JPG, PNG, or WEBP).'
      );
      return;
    }

    verifyInFlightRef.current = true;
    setVerifying(true);
    try {
      const res = await api.confirmBuyerVerification({
        email: cleanEmail,
        password: passwordInput,
        gstin: gstinInput.trim().toUpperCase(),
        tradeLicenceFileName: licenceFileName.trim(),
        tradeLicenceMimeType: licenceMimeType,
        tradeLicenceBase64: licenceBase64,
      });

      setPasswordInput('');
      onUserVerified(res.user);
      const docTypeLabel = res.documentVerification?.documentType || 'Government Licence';
      onNotify(
        lang === 'te'
          ? `ప్రభుత్వ పత్రం (${docTypeLabel}) ధృవీకరించబడింది! మీ ఖాతా విజయవంతంగా వెరిఫై చేయబడింది.`
          : lang === 'hi'
          ? `सरकारी दस्तावेज़ (${docTypeLabel}) सत्यापित हो गया! आपका खरीदार खाता सत्यापित है।`
          : `Verified government document (${docTypeLabel})! Buyer account verified.`
      );
    } catch (err: unknown) {
      setVerifyError(
        err instanceof Error ? err.message : 'Invalid licence: Could not verify uploaded document.'
      );
    } finally {
      verifyInFlightRef.current = false;
      setVerifying(false);
    }
  };

  const handleDisputeAction = async (
    disputeId: string,
    status: Exclude<DisputeStatus, 'Open'>
  ) => {
    const note =
      (resolutionNotes[disputeId] || '').trim() || `Marked as ${status} by administrator.`;
    try {
      const res = await api.updateDispute(disputeId, status, note);
      onDisputeUpdated(res.dispute);
      onNotify(`Dispute ${disputeId} updated to ${status}.`);
    } catch (err: unknown) {
      onNotify(err instanceof Error ? err.message : 'Could not update dispute');
    }
  };

  const gradeSpeech = gradeResult
    ? lang === 'te'
      ? gradeResult.summaryTe
      : lang === 'hi'
      ? gradeResult.summaryHi
      : gradeResult.summaryEn
    : '';

  return (
    <div className="space-y-6">
      <canvas ref={canvasRef} className="hidden" aria-hidden="true" />

      {/* 1. Crop Photo Quality Grader (2 Grades + 40-image accuracy benchmark) */}
      <div className="rm-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E4DEC9]">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#17231C] font-display flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#0F3D2A] text-amber-300 flex items-center justify-center shrink-0">
                <Camera className="w-4 h-4" aria-hidden="true" />
              </div>
              <span>
                {lang === 'te'
                  ? 'పంట ఫోటో నాణ్యత తనిఖీ (2 గ్రేడ్‌లు: గ్రేడ్ A / గ్రేడ్ B)'
                  : lang === 'hi'
                  ? 'फसल फोटो गुणवत्ता ग्रेडर (2 ग्रेड: ग्रेड A / ग्रेड B)'
                  : 'Crop Photo Quality Grader (Grade A / Grade B)'}
              </span>
            </h2>
            <p className="text-xs text-[#5A675E] mt-1">
              {lang === 'te'
                ? 'పంట ఫోటోను అప్‌లోడ్ చేయండి లేదా నమూనా ఫోటోను ఎంచుకుని రంగు, మచ్చలు మరియు నాణ్యతను పరీక్షించండి.'
                : lang === 'hi'
                ? 'रंग, चमक और दाग-धब्बों से 2-ग्रेड गुणवत्ता जांचने के लिए फोटो अपलोड करें या नमूना चुनें।'
                : 'Analyzes pixel vibrancy, surface uniformity, and blemish ratio to classify Grade A vs Grade B.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRun40Benchmark}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 text-xs font-semibold text-[#0F3D2A] bg-[#EEF6F1] hover:bg-[#DFECE4] border border-[#C6DFD1] rounded-xl cursor-pointer self-start"
          >
            <FlaskConical className="w-4 h-4" aria-hidden="true" />
            <span>
              {lang === 'te'
                ? '40-ఫోటో ఖచ్చితత్వ పరీక్ష'
                : lang === 'hi'
                ? '40-फोटो सटीकता परीक्षण'
                : 'Run 40-Image Accuracy Check'}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-6 space-y-3">
            <label
              htmlFor="crop-photo-upload"
              className="flex flex-col items-center justify-center gap-2 p-5 border-2 border-dashed border-[#D7CFB8] rounded-xl bg-[#FAF8F3] hover:bg-[#F1EDE2] cursor-pointer transition-colors min-h-[120px]"
            >
              <Upload className="w-6 h-6 text-[#0F3D2A]" aria-hidden="true" />
              <span className="text-xs font-semibold text-[#17231C]">
                {lang === 'te'
                  ? 'పంట ఫోటోను అప్‌లోడ్ చేయండి (JPG/PNG)'
                  : lang === 'hi'
                  ? 'फसल की फोटो अपलोड करें (JPG/PNG)'
                  : 'Upload Crop Photo (JPG / PNG)'}
              </span>
              <input
                id="crop-photo-upload"
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="sr-only"
              />
            </label>

            <div>
              <div className="text-xs font-semibold text-[#36443B] mb-2">
                {lang === 'te'
                  ? 'లేదా నమూనా ఫోటోతో పరీక్షించండి:'
                  : lang === 'hi'
                  ? 'या नमूना फसल फोटो आज़माएँ:'
                  : 'Or test with sample harvest photos:'}
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {SAMPLE_PHOTOS.map((sp) => (
                  <button
                    key={sp.label}
                    type="button"
                    onClick={() => {
                      setPreviewUrl(sp.url);
                      gradeImageElement(sp.url);
                    }}
                    className="min-h-[40px] px-2.5 py-2 text-xs font-semibold rounded-lg border border-[#E4DEC9] bg-white hover:bg-[#EEF6F1] text-[#17231C] cursor-pointer truncate"
                  >
                    {sp.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 space-y-3">
            {gradingError && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                {gradingError}
              </div>
            )}

            <AnimatePresence mode="wait">
              {previewUrl && (
                <motion.div
                  key={previewUrl}
                  initial={{ opacity: 0, y: 10, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -6, scale: 0.985 }}
                  transition={CARD_TRANSITION}
                  className="flex items-center gap-4 p-3 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9]"
                >
                  <img
                    src={previewUrl}
                    alt="Uploaded crop sample"
                    referrerPolicy="no-referrer"
                    className="w-20 h-20 rounded-lg object-cover border border-[#D7CFB8] shrink-0"
                  />
                  {gradeResult && (
                    <div className="space-y-1 min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-base font-bold text-[#0F3D2A] font-display">
                          {gradeResult.grade} ({gradeResult.confidence}%)
                        </span>
                        <SpeakButton lang={lang} text={gradeSpeech} />
                      </div>
                      <p className="text-xs text-[#36443B] leading-relaxed">{gradeSpeech}</p>
                      <div className="text-[11px] font-mono text-[#5A675E]">
                        Vibrancy {gradeResult.metrics.vibrancyScore} · Blemish{' '}
                        {(gradeResult.metrics.blemishRatio * 100).toFixed(1)}% · Uniformity{' '}
                        {gradeResult.metrics.uniformityScore}
                      </div>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>

            {benchmark && (
              <div className="p-4 rounded-xl bg-[#0F3D2A] text-white space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono text-amber-300">
                  <span>40-Image Validation Benchmark</span>
                  <span>{benchmark.passedThreshold80 ? 'PASS (≥ 80%)' : 'BELOW TARGET'}</span>
                </div>
                <div className="text-xl font-bold font-mono tabular-nums">
                  {benchmark.correctPredictions}/{benchmark.totalImages} Correct ({benchmark.accuracyPercent}% Accuracy)
                </div>
                <div className="text-[11px] text-emerald-100 font-mono">
                  Grade A Precision: {benchmark.gradeAPrecision}% · Grade B Precision:{' '}
                  {benchmark.gradeBPrecision}%
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Buyer Verification (Email & Password + GSTIN + Trade Licence) */}
      {currentUser.role === 'buyer' && (
        <div className="rm-card rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E4DEC9]">
            <div>
              <h2 className="text-lg font-bold text-[#17231C] font-display flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-[#0F3D2A]" aria-hidden="true" />
                <span>
                  {lang === 'te'
                    ? 'కొనుగోలుదారు నమ్మక ధృవీకరణ (ఈమెయిల్ & పాస్‌వర్డ్ + GSTIN / ట్రేడ్ లైసెన్స్)'
                    : lang === 'hi'
                    ? 'खरीदार सत्यापन (ईमेल और पासवर्ड + जीएसटीआईएन / ट्रेड लाइसेंस)'
                    : 'Buyer Trust Verification (Email & Password + GSTIN & Trade Licence)'}
                </span>
              </h2>
            </div>
            <div className="text-xs font-bold">
              {(currentUser.verification?.emailVerified || currentUser.verification?.phoneVerified) &&
              currentUser.verification?.tradeLicenceVerified ? (
                <span className="inline-flex items-center gap-1 text-[#0F3D2A]">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  {lang === 'te'
                    ? 'ధృవీకరించబడింది'
                    : lang === 'hi'
                    ? 'सत्यापित खरीदार'
                    : 'Verified Buyer'}
                </span>
              ) : (
                <span className="text-[#C86D24]">
                  {lang === 'te'
                    ? 'ధృవీకరణ పెండింగ్‌లో ఉంది'
                    : lang === 'hi'
                    ? 'सत्यापन लंबित'
                    : 'Verification Pending'}
                </span>
              )}
            </div>
          </div>

          {(currentUser.verification?.emailVerified || currentUser.verification?.phoneVerified) &&
          currentUser.verification?.tradeLicenceVerified ? (
            <div className="p-4 rounded-xl bg-[#EEF6F1] border border-[#C6DFD1] text-xs space-y-1 text-[#0F3D2A]">
              <div className="font-bold flex items-center gap-1.5">
                <FileCheck2 className="w-4 h-4" aria-hidden="true" />
                <span>
                  {lang === 'te'
                    ? 'మీ ఖాతా పూర్తిగా ధృవీకరించబడింది'
                    : lang === 'hi'
                    ? 'आपका खरीदार खाता सत्यापित है'
                    : 'Your buyer account is verified for direct farmer trades'}
                </span>
              </div>
              <div className="font-mono">
                {lang === 'te' ? 'ఈమెయిల్:' : lang === 'hi' ? 'ईमेल:' : 'Email:'} {currentUser.email} · GSTIN:{' '}
                {currentUser.verification.gstin} · Licence:{' '}
                {currentUser.verification.tradeLicenceFileName}
              </div>
              {(currentUser.verification.documentType || currentUser.verification.issuingAuthority) && (
                <div className="text-[11px] font-medium text-[#156042]">
                  {currentUser.verification.documentType}
                  {currentUser.verification.issuingAuthority
                    ? ` · ${currentUser.verification.issuingAuthority}`
                    : ''}
                  {currentUser.verification.documentLicenceNumber
                    ? ` · No: ${currentUser.verification.documentLicenceNumber}`
                    : ''}
                </div>
              )}
            </div>
          ) : (
            <form onSubmit={handleConfirmVerify} className="space-y-4">
              {currentUser.hasLocalPassword === false && (
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-950 leading-relaxed">
                  {lang === 'te'
                    ? 'మీరు Google తో సైన్ ఇన్ చేసారు. ఇక్కడ మీరు నమోదు చేసే పాస్‌వర్డ్ మీ ఖాతా పాస్‌వర్డ్‌గా సేవ్ చేయబడుతుంది — తదుపరిసారి ఈమెయిల్ & పాస్‌వర్డ్‌తో కూడా లాగిన్ అవ్వవచ్చు.'
                    : lang === 'hi'
                    ? 'आपने Google से साइन इन किया है। यहाँ दर्ज किया गया पासवर्ड आपके खाते के लिए सहेजा जाएगा, ताकि आप अगली बार ईमेल और पासवर्ड से भी लॉगिन कर सकें।'
                    : 'You signed in with Google and have not set a password yet. The password you enter below will be saved securely for future email & password sign-in too.'}
                </div>
              )}

              {verifyError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800 leading-relaxed"
                >
                  {verifyError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-end">
                <div>
                  <label htmlFor="verify-email" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                    {lang === 'te'
                      ? 'నమోదు చేసిన ఈమెయిల్ చిరునామా'
                      : lang === 'hi'
                      ? 'पंजीकृत ईमेल पता'
                      : 'Registered Email Address'}
                  </label>
                  <div className="relative">
                    <Mail
                      className="w-4 h-4 text-[#5A675E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="verify-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="buyer@example.com"
                      className="w-full h-11 pl-9 pr-3 text-xs rm-input rounded-lg font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="verify-password" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                    {lang === 'te'
                      ? 'ఖాతా పాస్‌వర్డ్'
                      : lang === 'hi'
                      ? 'खाता पासवर्ड'
                      : 'Account Password'}
                  </label>
                  <div className="relative">
                    <Lock
                      className="w-4 h-4 text-[#5A675E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                      aria-hidden="true"
                    />
                    <input
                      id="verify-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      required
                      minLength={6}
                      value={passwordInput}
                      onChange={(e) => setPasswordInput(e.target.value)}
                      placeholder="••••••••"
                      className="w-full h-11 pl-9 pr-10 text-xs rm-input rounded-lg font-mono"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 text-[#5A675E] hover:text-[#17231C] cursor-pointer"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
                <div>
                  <label htmlFor="verify-gstin" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                    GSTIN (15-character · AP/TS)
                  </label>
                  <input
                    id="verify-gstin"
                    type="text"
                    maxLength={15}
                    value={gstinInput}
                    onChange={(e) => setGstinInput(e.target.value.toUpperCase())}
                    placeholder="37AABCU9603R1ZM"
                    className="w-full h-11 px-3 text-xs rm-input rounded-lg font-mono uppercase"
                  />
                </div>

                <div>
                  <label htmlFor="verify-licence" className="block text-xs font-semibold text-[#36443B] mb-1.5">
                    {lang === 'te'
                      ? 'ప్రభుత్వ ట్రేడ్ లైసెన్స్ / GST (PDF, JPG, PNG)'
                      : lang === 'hi'
                      ? 'सरकारी ट्रेड लाइसेंस / GST (PDF, JPG, PNG)'
                      : 'Gov Trade Licence / GST (PDF, JPG, PNG)'}
                  </label>
                  <input
                    id="verify-licence"
                    type="file"
                    accept="application/pdf,image/jpeg,image/png,image/webp"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      setVerifyError('');
                      if (!f) {
                        setLicenceFileName('');
                        setLicenceMimeType('');
                        setLicenceBase64('');
                        setLicenceSizeKb(0);
                        return;
                      }
                      const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
                      if (!allowed.includes(f.type)) {
                        setLicenceFileName('');
                        setLicenceMimeType('');
                        setLicenceBase64('');
                        setLicenceSizeKb(0);
                        setVerifyError(
                          lang === 'te'
                            ? 'చెల్లని లైసెన్స్: దయచేసి PDF, JPG, PNG లేదా WEBP ఫైల్ మాత్రమే అప్‌లోడ్ చేయండి.'
                            : lang === 'hi'
                            ? 'अमान्य लाइसेंस: कृपया केवल PDF, JPG, PNG या WEBP फ़ाइल अपलोड करें।'
                            : 'Invalid licence: Only PDF, JPG, PNG, or WEBP government documents are accepted.'
                        );
                        return;
                      }
                      if (f.size > 4 * 1024 * 1024) {
                        setLicenceFileName('');
                        setLicenceMimeType('');
                        setLicenceBase64('');
                        setLicenceSizeKb(0);
                        setVerifyError(
                          lang === 'te'
                            ? 'ఫైల్ పరిమాణం 4MB కంటే తక్కువగా ఉండాలి.'
                            : lang === 'hi'
                            ? 'फ़ाइल का आकार 4MB से कम होना चाहिए।'
                            : 'Document file size must be 4MB or smaller.'
                        );
                        return;
                      }
                      const reader = new FileReader();
                      reader.onload = () => {
                        const result = String(reader.result || '');
                        const base64Part = result.includes(',')
                          ? result.slice(result.indexOf(',') + 1)
                          : result;
                        setLicenceFileName(f.name);
                        setLicenceMimeType(f.type);
                        setLicenceBase64(base64Part);
                        setLicenceSizeKb(Math.max(1, Math.round(f.size / 1024)));
                      };
                      reader.onerror = () => {
                        setVerifyError('Invalid licence: Could not read the selected file.');
                      };
                      reader.readAsDataURL(f);
                    }}
                    className="w-full text-xs text-[#36443B] file:mr-2 file:py-2 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-[#F1EDE2] file:text-[#0F3D2A]"
                  />
                  {licenceFileName && licenceSizeKb > 0 && (
                    <div className="mt-1 text-[11px] text-[#0F3D2A] font-medium truncate">
                      {licenceFileName} ({licenceSizeKb} KB)
                    </div>
                  )}
                </div>

                <div>
                  <button
                    type="submit"
                    disabled={verifying}
                    className="w-full h-11 px-4 text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] disabled:bg-stone-300 rounded-lg cursor-pointer inline-flex items-center justify-center gap-2 transition-colors"
                  >
                    {verifying && <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />}
                    <span>
                      {verifying
                        ? lang === 'te'
                          ? 'పత్రాన్ని తనిఖీ చేస్తోంది...'
                          : lang === 'hi'
                          ? 'दस्तावेज़ जाँचा जा रहा है...'
                          : 'Reading & Verifying...'
                        : lang === 'te'
                        ? 'ధృవీకరణ పూర్తి చేయండి'
                        : lang === 'hi'
                        ? 'सत्यापन पूरा करें'
                        : 'Verify Document & Confirm'}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          )}
        </div>
      )}

      {/* 3. Disputes Tracker (48h window, tracked to closure) */}
      <div className="rm-card rounded-2xl overflow-hidden">
        <div className="p-5 border-b border-[#E4DEC9]">
          <h2 className="text-base sm:text-lg font-bold text-[#17231C] font-display flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-[#C86D24]" aria-hidden="true" />
            <span>
              {lang === 'te'
                ? 'వివాదాల ట్రాకింగ్ (48 గంటల లోపు)'
                : lang === 'hi'
                ? 'विवाद ट्रैकिंग (48 घंटे की सीमा)'
                : 'Order Disputes & Resolution Tracker'}
            </span>
          </h2>
          <p className="text-xs text-[#5A675E] mt-0.5">
            {lang === 'te'
              ? 'డెలివరీ అయిన 48 గంటలలోపు నమోదైన వివాదాలు పరిష్కారం వరకు ట్రాక్ చేయబడతాయి.'
              : lang === 'hi'
              ? 'डिलीवरी के 48 घंटे के भीतर दर्ज विवाद बंद होने तक ट्रैक किए जाते हैं।'
              : 'Disputes raised within 48 hours of delivery are tracked from Open through Resolved/Closed.'}
          </p>
        </div>

        <div className="divide-y divide-[#E4DEC9]">
          {disputes.length === 0 ? (
            <div className="p-6 text-xs text-[#5A675E]">
              {lang === 'te'
                ? 'ప్రస్తుతం వివాదాలు ఏవీ లేవు. ఆర్డర్ డెలివరీ అయిన తర్వాత "అభ్యర్థనలు & చాట్" పేజీ నుండి వివాదం నమోదు చేయవచ్చు.'
                : lang === 'hi'
                ? 'अभी कोई विवाद दर्ज नहीं है। डिलीवरी के बाद "ऑर्डर और चैट" पेज से विवाद दर्ज किया जा सकता है।'
                : 'No disputes raised. Delivered orders can raise a dispute within 48 hours from the Orders & Chat screen.'}
            </div>
          ) : (
            disputes.map((d) => (
              <div key={d.id} className="p-4 sm:p-5 space-y-2.5 text-xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-mono font-bold text-[#17231C]">
                    {d.id} · Order {d.orderId}
                  </div>
                  <span
                    className={`font-bold ${
                      d.status === 'Closed' || d.status === 'Resolved'
                        ? 'text-[#0F3D2A]'
                        : 'text-[#C86D24]'
                    }`}
                  >
                    {d.status}
                  </span>
                </div>
                <div className="font-semibold text-[#17231C]">
                  {d.reason} — <span className="font-normal text-[#4A584F]">{d.raisedByName}</span>
                </div>
                <p className="text-[#36443B]">{d.description}</p>
                {d.resolutionNote && (
                  <p className="text-[#0F3D2A] bg-[#EEF6F1] p-2.5 rounded-lg">
                    Resolution: {d.resolutionNote}
                  </p>
                )}

                {currentUser.role === 'market_admin' &&
                  d.status !== 'Closed' && (
                    <div className="pt-2 flex flex-col sm:flex-row gap-2">
                      <input
                        type="text"
                        placeholder="Resolution note..."
                        value={resolutionNotes[d.id] || ''}
                        onChange={(e) =>
                          setResolutionNotes((prev) => ({ ...prev, [d.id]: e.target.value }))
                        }
                        className="flex-1 h-10 px-3 text-xs rm-input rounded-lg"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleDisputeAction(d.id, 'Under Review')}
                          className="h-10 px-3 text-xs font-semibold rounded-lg bg-[#F1EDE2] hover:bg-[#E4DEC9] cursor-pointer"
                        >
                          Review
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDisputeAction(d.id, 'Resolved')}
                          className="h-10 px-3 text-xs font-semibold text-white bg-[#0F3D2A] hover:bg-[#155239] rounded-lg cursor-pointer"
                        >
                          Resolve
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDisputeAction(d.id, 'Closed')}
                          className="h-10 px-3 text-xs font-semibold text-white bg-[#36443B] hover:bg-[#17231C] rounded-lg cursor-pointer"
                        >
                          Close
                        </button>
                      </div>
                    </div>
                  )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
