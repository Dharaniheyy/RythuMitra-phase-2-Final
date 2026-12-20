import React, { useEffect, useMemo, useState } from 'react';
import { TrendingUp, AlertTriangle, CheckCircle2, MapPin, BarChart3 } from 'lucide-react';
import {
  BuyerRequirement,
  CropQuality,
  Language,
  MarketRecord,
  PriceGuidanceResult,
  UserAccount,
} from '../types';
import { api } from '../api/client';
import { buildPriceGuidance, evaluateOfferFairness } from '../logic/fairPrice';
import { formatCurrency, translateCrop, translateGrade, translateLocation, translateMarketName } from '../i18n';
import { CropSelector } from './CropSelector';
import { SpeakButton } from './SpeakButton';

interface PriceGuidanceViewProps {
  lang: Language;
  currentUser: UserAccount;
  markets: MarketRecord[];
  buyers: BuyerRequirement[];
  availableCrops: string[];
  onAddCustomCrop: (name: string) => void;
}

export const PriceGuidanceView: React.FC<PriceGuidanceViewProps> = ({
  lang,
  currentUser,
  markets,
  buyers,
  availableCrops,
  onAddCustomCrop,
}) => {
  const [selectedCrop, setSelectedCrop] = useState('Tomatoes');
  const [quality, setQuality] = useState<CropQuality>('Grade A');
  const [testOfferPrice, setTestOfferPrice] = useState<number>(20);
  const [guidance, setGuidance] = useState<PriceGuidanceResult>(() =>
    buildPriceGuidance({
      cropName: 'Tomatoes',
      quality: 'Grade A',
      originLocationText: `${currentUser.address.villageOrTown} ${currentUser.address.city}`,
      originPinCode: currentUser.address.pinCode,
      markets,
      buyers,
    })
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    api
      .getPriceGuidance(selectedCrop, quality)
      .then((res) => {
        if (!cancelled) setGuidance(res);
      })
      .catch(() => {
        if (!cancelled) {
          setGuidance(
            buildPriceGuidance({
              cropName: selectedCrop,
              quality,
              originLocationText: `${currentUser.address.villageOrTown} ${currentUser.address.city}`,
              originPinCode: currentUser.address.pinCode,
              markets,
              buyers,
            })
          );
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedCrop, quality, currentUser.address.villageOrTown, currentUser.address.city, currentUser.address.pinCode, markets, buyers]);

  const fairness = useMemo(
    () => evaluateOfferFairness(testOfferPrice, guidance.fairPriceRange),
    [testOfferPrice, guidance.fairPriceRange]
  );

  // SVG Chart geometry for historical + 7-day forecast
  const chartData = useMemo(() => {
    const hist = guidance.historicalSeries.slice(-10).map((h, i) => ({
      label: h.date.slice(5),
      price: h.pricePerKg,
      isForecast: false,
      low: h.pricePerKg,
      high: h.pricePerKg,
      idx: i,
    }));
    const fore = guidance.forecast7Day.map((f, i) => ({
      label: f.dateLabel.slice(5),
      price: f.predictedPricePerKg,
      isForecast: true,
      low: f.lowerBound,
      high: f.upperBound,
      idx: hist.length + i,
    }));
    const all = [...hist, ...fore];
    const minP = Math.max(0, Math.floor(Math.min(...all.map((d) => d.low)) * 0.92));
    const maxP = Math.ceil(Math.max(...all.map((d) => d.high)) * 1.06);
    const span = Math.max(1, maxP - minP);
    const w = 640;
    const h = 210;
    const padX = 36;
    const padY = 20;
    const plotW = w - padX * 2;
    const plotH = h - padY * 2;

    const toX = (i: number) => padX + (i / Math.max(1, all.length - 1)) * plotW;
    const toY = (val: number) => padY + plotH - ((val - minP) / span) * plotH;

    const histPath = hist
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(p.idx).toFixed(1)} ${toY(p.price).toFixed(1)}`)
      .join(' ');

    const foreStart = hist[hist.length - 1];
    const forePoints = foreStart ? [foreStart, ...fore] : fore;
    const forePath = forePoints
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toX(p.idx).toFixed(1)} ${toY(p.price).toFixed(1)}`)
      .join(' ');

    const bandUpper = forePoints.map((p) => `${toX(p.idx).toFixed(1)},${toY(p.high).toFixed(1)}`);
    const bandLower = [...forePoints]
      .reverse()
      .map((p) => `${toX(p.idx).toFixed(1)},${toY(p.low).toFixed(1)}`);
    const bandPolygon = [...bandUpper, ...bandLower].join(' ');

    return { all, hist, fore, minP, maxP, w, h, padX, padY, plotH, toX, toY, histPath, forePath, bandPolygon };
  }, [guidance]);

  const ttsSummary =
    lang === 'te'
      ? `${translateCrop(selectedCrop, 'te')} సరైన ధర పరిధి కిలోకు ${guidance.fairPriceRange.minPerKg} నుండి ${guidance.fairPriceRange.maxPerKg} రూపాయలు. 7 రోజుల అంచనా MAPE ${guidance.mapePercent} శాతం. ${
          fairness.isBelowFairRange
            ? `హెచ్చరిక: ${testOfferPrice} రూపాయల ఆఫర్ సరైన ధర కంటే ${fairness.shortfallPerKg} రూపాయలు తక్కువగా ఉంది.`
            : fairness.isAboveFairRange
            ? `హెచ్చరిక: ${testOfferPrice} రూపాయల ధర గరిష్ట మార్కెట్ పరిధి కంటే ${fairness.excessPerKg} రూపాయలు ఎక్కువగా ఉంది.`
            : `${testOfferPrice} రూపాయల ఆఫర్ సరైన ధర పరిధిలో ఉంది.`
        }`
      : lang === 'hi'
      ? `${translateCrop(selectedCrop, 'hi')} का उचित मूल्य ${guidance.fairPriceRange.minPerKg} से ${guidance.fairPriceRange.maxPerKg} रुपये प्रति किलो है। 7-दिन का पूर्वानुमान त्रुटि (MAPE) ${guidance.mapePercent} प्रतिशत है। ${
          fairness.isBelowFairRange
            ? `चेतावनी: ${testOfferPrice} रुपये का प्रस्ताव उचित मूल्य से ${fairness.shortfallPerKg} रुपये कम है।`
            : fairness.isAboveFairRange
            ? `चेतावनी: ${testOfferPrice} रुपये का भाव अधिकतम मंडी सीमा से ${fairness.excessPerKg} रुपये अधिक है।`
            : `${testOfferPrice} रुपये का प्रस्ताव उचित मूल्य सीमा के भीतर है।`
        }`
      : `Fair price range for ${selectedCrop} (${quality}) is ${guidance.fairPriceRange.minPerKg} to ${guidance.fairPriceRange.maxPerKg} rupees per kg. 7-day forecast MAPE is ${guidance.mapePercent} percent. ${
          fairness.isBelowFairRange
            ? `Warning: An offer of ${testOfferPrice} rupees per kg is below the fair price range by ${fairness.shortfallPerKg} rupees per kg.`
            : fairness.isAboveFairRange
            ? `Warning: A price of ${testOfferPrice} rupees per kg crosses above the fair price maximum by ${fairness.excessPerKg} rupees per kg.`
            : `An offer of ${testOfferPrice} rupees per kg is within the fair price range.`
        }`;

  return (
    <div className="space-y-6">
      {/* Header & Controls */}
      <div className="rm-card rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E4DEC9]">
          <div>
            <h2 className="text-lg sm:text-xl font-bold text-[#17231C] font-display flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#0F3D2A] text-amber-300 flex items-center justify-center shrink-0">
                <TrendingUp className="w-4 h-4" aria-hidden="true" />
              </div>
              <span>
                {lang === 'te'
                  ? 'గిట్టుబాటు ధర మార్గదర్శి & 7-రోజుల అంచనా'
                  : lang === 'hi'
                  ? 'उचित मूल्य मार्गदर्शन व 7-दिन का पूर्वानुमान'
                  : 'Fair Price Guidance & 7-Day Mandi Forecast'}
              </span>
            </h2>
            <p className="text-xs text-[#5A675E] mt-1">
              {lang === 'te'
                ? `మూలం: ${guidance.dataSource === 'data.gov.in' ? 'data.gov.in ప్రత్యక్ష డేటా' : 'Agmarknet 5 సమీప మార్కెట్లు'}`
                : lang === 'hi'
                ? `स्रोत: ${guidance.dataSource === 'data.gov.in' ? 'data.gov.in लाइव मंडी डेटा' : 'Agmarknet 5 निकटतम मंडियाँ'}`
                : `Source: ${guidance.dataSource === 'data.gov.in' ? 'Live data.gov.in Agmarknet Feed' : 'Agmarknet Reference Feed (5 Nearest Markets)'}`}
            </p>
          </div>
          <SpeakButton lang={lang} text={ttsSummary} />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label htmlFor="guidance-crop" className="block text-xs font-semibold text-[#36443B] mb-1.5">
              {lang === 'te' ? 'పంట పేరు' : lang === 'hi' ? 'फसल चुनें' : 'Select Crop'}
            </label>
            <CropSelector
              lang={lang}
              value={selectedCrop}
              crops={availableCrops}
              onChange={setSelectedCrop}
              onAddCustomCrop={onAddCustomCrop}
            />
          </div>

          <div>
            <label htmlFor="guidance-quality" className="block text-xs font-semibold text-[#36443B] mb-1.5">
              {lang === 'te' ? 'నాణ్యత గ్రేడ్' : lang === 'hi' ? 'गुणवत्ता ग्रेड' : 'Quality Grade'}
            </label>
            <select
              id="guidance-quality"
              value={quality}
              onChange={(e) => setQuality(e.target.value as CropQuality)}
              className="w-full h-11 px-3 text-xs rm-input rounded-lg"
            >
              <option value="Grade A">{translateGrade('Grade A', lang)}</option>
              <option value="Grade B">{translateGrade('Grade B', lang)}</option>
              <option value="Grade C">{translateGrade('Grade C', lang)}</option>
            </select>
          </div>

          <div>
            <label htmlFor="guidance-test-offer" className="block text-xs font-semibold text-[#36443B] mb-1.5">
              {lang === 'te'
                ? 'ఆఫర్ ధరను తనిఖీ చేయండి (₹/కిలో)'
                : lang === 'hi'
                ? 'बोली मूल्य जाँचें (₹/किग्रा)'
                : 'Check Buyer Offer Fairness (₹/kg)'}
            </label>
            <input
              id="guidance-test-offer"
              type="number"
              min={1}
              step={0.5}
              value={testOfferPrice}
              onChange={(e) => setTestOfferPrice(Number(e.target.value) || 0)}
              className="w-full h-11 px-3 text-sm rm-input rounded-lg font-mono"
            />
          </div>
        </div>

        {/* Fair Price Range & Low Offer Warning */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-6 p-4 rounded-xl bg-[#0F3D2A] text-white space-y-2">
            <div className="text-xs font-semibold text-amber-300">
              {lang === 'te'
                ? 'సరైన గిట్టుబాటు ధర పరిధి (Fair Price Range)'
                : lang === 'hi'
                ? 'उचित मूल्य सीमा (Fair Price Range)'
                : 'Recommended Fair Price Range'}
            </div>
            <div className="text-2xl sm:text-3xl font-bold font-mono tabular-nums">
              ₹{guidance.fairPriceRange.minPerKg} – ₹{guidance.fairPriceRange.maxPerKg}/kg
            </div>
            <div className="text-xs text-emerald-100 font-mono">
              {lang === 'te' ? 'సగటు మధ్యస్థ ధర:' : lang === 'hi' ? 'औसत मंडी मध्य मूल्य:' : 'Median Benchmark:'}{' '}
              ₹{guidance.fairPriceRange.medianPerKg}/kg ·{' '}
              {lang === 'te' ? 'గ్రేడ్:' : lang === 'hi' ? 'ग्रेड:' : 'Grade:'} {translateGrade(quality, lang)}
            </div>
          </div>

          <div
            role="status"
            aria-live="polite"
            className={`lg:col-span-6 p-4 rounded-xl border flex items-start gap-3 ${
              fairness.isBelowFairRange
                ? 'bg-red-50 border-red-300 text-red-900'
                : fairness.isAboveFairRange
                ? 'bg-amber-50 border-amber-300 text-amber-950'
                : 'bg-[#EEF6F1] border-[#B7D7C4] text-[#0F3D2A]'
            }`}
          >
            {fairness.isBelowFairRange ? (
              <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" aria-hidden="true" />
            ) : fairness.isAboveFairRange ? (
              <AlertTriangle className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="w-5 h-5 text-[#0F3D2A] shrink-0 mt-0.5" aria-hidden="true" />
            )}
            <div className="space-y-1 text-xs">
              <div className="font-bold text-sm">
                {fairness.isBelowFairRange
                  ? lang === 'te'
                    ? `తక్కువ ధర హెచ్చరిక: ₹${testOfferPrice}/kg ఆఫర్ చాలా తక్కువ!`
                    : lang === 'hi'
                    ? `कम बोली चेतावनी: ₹${testOfferPrice}/किग्रा उचित मूल्य से कम है!`
                    : `Low Offer Warning: ₹${testOfferPrice}/kg is below fair range`
                  : fairness.isAboveFairRange
                  ? lang === 'te'
                    ? `అధిక ధర హెచ్చరిక: ₹${testOfferPrice}/kg గరిష్ట పరిధిని దాటింది!`
                    : lang === 'hi'
                    ? `अधिक भाव चेतावनी: ₹${testOfferPrice}/किग्रा अधिकतम सीमा से ऊपर है!`
                    : `High Price Warning: ₹${testOfferPrice}/kg crosses above fair range`
                  : lang === 'te'
                  ? `సరైన ధర: ₹${testOfferPrice}/kg ఆమోదయోగ్యం`
                  : lang === 'hi'
                  ? `उचित प्रस्ताव: ₹${testOfferPrice}/किग्रा मान्य सीमा में है`
                  : `Fair Offer: ₹${testOfferPrice}/kg meets market benchmark`}
              </div>
              <p className="leading-relaxed">
                {fairness.isBelowFairRange
                  ? lang === 'te'
                    ? `ఈ ఆఫర్ కనీస గిట్టుబాటు ధర (₹${fairness.fairMinPerKg}/kg) కంటే కిలోకు ₹${fairness.shortfallPerKg} (${fairness.shortfallPercent}%) తక్కువగా ఉంది. మెరుగైన ధర అడగండి.`
                    : lang === 'hi'
                    ? `यह प्रस्ताव न्यूनतम उचित मूल्य (₹${fairness.fairMinPerKg}/किग्रा) से ₹${fairness.shortfallPerKg} (${fairness.shortfallPercent}%) कम है। बेहतर भाव मांगें।`
                    : `This offer is ₹${fairness.shortfallPerKg}/kg (${fairness.shortfallPercent}%) below the nearest mandi fair minimum of ₹${fairness.fairMinPerKg}/kg. Counter-offer or check higher-net buyers.`
                  : fairness.isAboveFairRange
                  ? lang === 'te'
                    ? `ఈ ధర గరిష్ట మార్కెట్ పరిధి (₹${fairness.fairMaxPerKg}/kg) కంటే కిలోకు ₹${fairness.excessPerKg} (+${fairness.excessPercent}%) ఎక్కువగా ఉంది. కొనుగోలుదారులు దీనిని తిరస్కరించవచ్చు లేదా సమీక్షించబడవచ్చు.`
                    : lang === 'hi'
                    ? `यह भाव अधिकतम उचित मंडी सीमा (₹${fairness.fairMaxPerKg}/किग्रा) से ₹${fairness.excessPerKg} (+${fairness.excessPercent}%) अधिक है। खरीदार इसे अस्वीकार कर सकते हैं या इसकी समीक्षा हो सकती है।`
                    : `This price is ₹${fairness.excessPerKg}/kg (+${fairness.excessPercent}%) above the nearest mandi fair maximum of ₹${fairness.fairMaxPerKg}/kg. Verify grading or market trend before accepting or publishing.`
                  : lang === 'te'
                  ? `5 సమీప మార్కెట్ల ధరలతో పోలిస్తే ఈ ధర సరైన పరిధిలో ఉంది.`
                  : lang === 'hi'
                  ? `5 निकटतम मंडियों की तुलना में यह प्रस्ताव उचित सीमा में है।`
                  : `Offer aligns with the 5-nearest-market fair price band for ${translateCrop(selectedCrop, 'en')}.`}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 7-Day Price Forecast with MAPE */}
      <div className="rm-card rounded-2xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-[#E4DEC9]">
          <div>
            <h3 className="text-base font-bold text-[#17231C] font-display flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#0F3D2A]" aria-hidden="true" />
              <span>
                {lang === 'te'
                  ? '7-రోజుల ధర అంచనా & గత డేటాపై MAPE ఖచ్చితత్వం'
                  : lang === 'hi'
                  ? '7-दिन का मूल्य पूर्वानुमान व ऐतिहासिक MAPE सटीकता'
                  : '7-Day Price Forecast & Backtest MAPE'}
              </span>
            </h3>
            <p className="text-xs text-[#5A675E] mt-0.5">{guidance.modelName}</p>
          </div>
          <div className="font-mono text-xs font-bold text-[#0F3D2A] bg-[#EEF6F1] border border-[#C6DFD1] px-3 py-1.5 rounded-lg self-start">
            MAPE (7-Day Holdout): {guidance.mapePercent}%
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartData.w} ${chartData.h}`}
            role="img"
            aria-label={`7-day price forecast chart for ${selectedCrop} with MAPE ${guidance.mapePercent}%`}
            className="w-full min-w-[300px] h-52"
          >
            {/* Grid lines */}
            {[0, 0.25, 0.5, 0.75, 1].map((t) => {
              const y = chartData.padY + chartData.plotH * t;
              const val = (chartData.maxP - (chartData.maxP - chartData.minP) * t).toFixed(1);
              return (
                <g key={t}>
                  <line
                    x1={chartData.padX}
                    y1={y}
                    x2={chartData.w - chartData.padX}
                    y2={y}
                    stroke="#E4DEC9"
                    strokeDasharray="3 3"
                  />
                  <text x={4} y={y + 4} fontSize="10" fill="#5A675E" fontFamily="monospace">
                    ₹{val}
                  </text>
                </g>
              );
            })}

            {/* Confidence band */}
            {chartData.bandPolygon && (
              <polygon points={chartData.bandPolygon} fill="#156042" fillOpacity="0.14" />
            )}

            {/* Historical line */}
            <path d={chartData.histPath} fill="none" stroke="#0F3D2A" strokeWidth="2.5" />

            {/* Forecast line */}
            <path
              d={chartData.forePath}
              fill="none"
              stroke="#C86D24"
              strokeWidth="2.5"
              strokeDasharray="6 4"
            />

            {/* Data points */}
            {chartData.all.map((pt) => (
              <circle
                key={pt.idx}
                cx={chartData.toX(pt.idx)}
                cy={chartData.toY(pt.price)}
                r={pt.isForecast ? 3.5 : 2.5}
                fill={pt.isForecast ? '#C86D24' : '#0F3D2A'}
              />
            ))}
          </svg>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
          {guidance.forecast7Day.map((day) => (
            <div
              key={day.dayIndex}
              className="p-2.5 rounded-xl bg-[#FAF8F3] border border-[#E4DEC9] text-center font-mono tabular-nums"
            >
              <div className="text-[11px] text-[#5A675E]">{day.dateLabel.slice(5)}</div>
              <div className="text-sm font-bold text-[#0F3D2A] mt-0.5">
                ₹{day.predictedPricePerKg}
              </div>
              <div className="text-[10px] text-[#5A675E]">
                ₹{day.lowerBound}–{day.upperBound}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 5 Nearest Markets & Demand by Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 rm-card rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-[#E4DEC9]">
            <h3 className="text-base font-bold text-[#17231C] font-display">
              {lang === 'te'
                ? '5 సమీప మార్కెట్ల మండి ధరలు'
                : lang === 'hi'
                ? '5 निकटतम मंडियों के भाव'
                : '5 Nearest Mandi Prices'}
            </h3>
            <p className="text-xs text-[#5A675E] mt-0.5">
              {loading
                ? lang === 'te'
                  ? 'లోడ్ అవుతోంది...'
                  : lang === 'hi'
                  ? 'लोड हो रहा है...'
                  : 'Loading live quotes...'
                : `${guidance.nearestMarkets.length} markets sorted by road distance`}
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E4DEC9] bg-[#F1EDE2]/70 text-[11px] font-bold text-[#36443B] uppercase">
                  <th className="py-3 px-4">{lang === 'te' ? 'మార్కెట్' : lang === 'hi' ? 'मंडी' : 'Market'}</th>
                  <th className="py-3 px-4 text-right">{lang === 'te' ? 'దూరం' : lang === 'hi' ? 'दूरी' : 'Dist.'}</th>
                  <th className="py-3 px-4 text-right">{lang === 'te' ? 'కనిష్ట–గరిష్ట' : lang === 'hi' ? 'न्यूनतम–अधिकतम' : 'Min–Max'}</th>
                  <th className="py-3 px-4 text-right">{lang === 'te' ? 'మోడల్ ధర' : lang === 'hi' ? 'मॉडल भाव' : 'Modal'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4DEC9] text-xs">
                {guidance.nearestMarkets.map((m) => (
                  <tr key={m.marketId} className="hover:bg-[#FAF8F3]">
                    <td className="py-3 px-4">
                      <div className="font-bold text-[#17231C]">{translateMarketName(m.marketName, lang)}</div>
                      <div className="text-[11px] text-[#5A675E]">
                        {translateLocation(m.city, lang)}, {translateLocation(m.district, lang)}
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums">{m.distanceKm} km</td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums text-[#5A675E]">
                      ₹{m.minPricePerKg}–₹{m.maxPricePerKg}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-bold text-[#0F3D2A]">
                      ₹{m.modalPricePerKg}/kg
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="lg:col-span-5 rm-card rounded-2xl overflow-hidden">
          <div className="p-5 border-b border-[#E4DEC9]">
            <h3 className="text-base font-bold text-[#17231C] font-display flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#C86D24]" aria-hidden="true" />
              <span>
                {lang === 'te'
                  ? 'ప్రాంతాల వారీగా కొనుగోలు డిమాండ్'
                  : lang === 'hi'
                  ? 'क्षेत्रवार खरीदार मांग'
                  : 'Buyer Demand by Area'}
              </span>
            </h3>
          </div>
          <div className="divide-y divide-[#E4DEC9]">
            {guidance.demandByArea.length === 0 ? (
              <div className="p-6 text-xs text-[#5A675E]">
                {lang === 'te'
                  ? 'ప్రస్తుతం సక్రియ డిమాండ్ లేదు.'
                  : lang === 'hi'
                  ? 'अभी कोई सक्रिय मांग नहीं है।'
                  : 'No active buyer demand recorded yet.'}
              </div>
            ) : (
              guidance.demandByArea.map((d) => (
                <div key={`${d.area}-${d.district}`} className="p-4 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-[#17231C]">
                      {translateLocation(d.area, lang)} ({translateLocation(d.district, lang)})
                    </div>
                    <div className="text-[11px] text-[#5A675E] mt-0.5">
                      {d.buyerCount}{' '}
                      {lang === 'te' ? 'మంది కొనుగోలుదారులు' : lang === 'hi' ? 'सक्रिय खरीदार' : 'active buyers'}
                    </div>
                  </div>
                  <div className="text-right font-mono tabular-nums">
                    <div className="font-bold text-[#0F3D2A]">
                      {d.totalDemandKg.toLocaleString('en-IN')} kg
                    </div>
                    <div className="text-[11px] text-[#C86D24] font-semibold">
                      Avg {formatCurrency(d.avgOfferedPricePerKg)}/kg
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
