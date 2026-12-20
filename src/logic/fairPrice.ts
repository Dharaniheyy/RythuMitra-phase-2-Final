import {
  BuyerRequirement,
  CropQuality,
  DemandAreaStat,
  MandiMarketQuote,
  MarketRecord,
  PriceGuidanceResult,
} from '../types';
import { estimateRoadDistanceKm } from '../data/seedData';
import { getCsvCropPriceRange, getCsvYardRowsForCrop } from '../data/apCsvMandiData';
import { generate7DayPriceForecast } from './forecasting';

export interface OfferEvaluation {
  isBelowFairRange: boolean;
  isAboveFairRange: boolean;
  fairMinPerKg: number;
  fairMaxPerKg: number;
  fairMedianPerKg: number;
  offeredPricePerKg: number;
  shortfallPerKg: number;
  shortfallPercent: number;
  excessPerKg: number;
  excessPercent: number;
}

export function getNearestMandiQuotes(params: {
  cropName: string;
  originLocationText: string;
  originPinCode?: string;
  markets: MarketRecord[];
  limit?: number;
  source?: 'data.gov.in' | 'agmarknet-cache';
}): MandiMarketQuote[] {
  const {
    cropName,
    originLocationText,
    originPinCode,
    markets,
    limit = 5,
    source = 'agmarknet-cache',
  } = params;
  const q = cropName.trim().toLowerCase();
  const csvRows = getCsvYardRowsForCrop(cropName);

  // If real AP yard/dataset rows exist for this crop, prioritize them first so min/modal/max come straight from CSV!
  if (csvRows.length > 0) {
    const csvQuotes: MandiMarketQuote[] = csvRows.map((row, idx) => {
      const distanceKm = estimateRoadDistanceKm(
        originLocationText,
        `${row.market} ${row.district}`,
        originPinCode
      );
      return {
        marketId: `csv-${idx}-${row.market.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        marketName: `${row.market} (${row.variety})`,
        city: row.market.replace(/\s*APMC\s*/i, '').trim() || row.district,
        district: row.district,
        state: row.state,
        distanceKm,
        modalPricePerKg: row.modalPerKg,
        minPricePerKg: row.minPerKg,
        maxPricePerKg: row.maxPerKg,
        arrivalDate: row.arrivalDate,
        source: 'data.gov.in',
      };
    });
    return csvQuotes.sort((a, b) => a.distanceKm - b.distanceKm).slice(0, limit);
  }

  const quotes: MandiMarketQuote[] = markets.map((m, idx) => {
    const matched = m.crops.find(
      (c) => c.cropName.toLowerCase().includes(q) || q.includes(c.cropName.toLowerCase())
    );
    const baseModal = matched ? matched.pricePerKg : 26 + ((idx * 3) % 9);
    const distanceKm = estimateRoadDistanceKm(
      originLocationText,
      `${m.marketLocation} ${m.city} ${m.district}`,
      originPinCode,
      m.pinCode
    );
    return {
      marketId: m.id,
      marketName: m.marketName,
      city: m.city,
      district: m.district,
      state: m.state,
      distanceKm,
      modalPricePerKg: +baseModal.toFixed(2),
      minPricePerKg: +(baseModal * 0.91).toFixed(2),
      maxPricePerKg: +(baseModal * 1.09).toFixed(2),
      arrivalDate: matched?.lastUpdated || new Date().toISOString().slice(0, 10),
      source,
    };
  });

  return quotes.sort((a, b) => a.distanceKm - b.distanceKm).slice(0, limit);
}

export function computeFairPriceRange(
  quotes: MandiMarketQuote[],
  quality: CropQuality = 'Grade A'
): { minPerKg: number; maxPerKg: number; medianPerKg: number } {
  if (quotes.length === 0) {
    return { minPerKg: 20, maxPerKg: 28, medianPerKg: 24 };
  }
  const gradeMult = quality === 'Grade A' ? 1.0 : quality === 'Grade B' ? 0.92 : 0.82;
  const sorted = [...quotes].map((q) => q.modalPricePerKg * gradeMult).sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  const median =
    sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];

  const minRaw = Math.min(...quotes.map((q) => q.minPricePerKg * gradeMult), median * 0.93);
  const maxRaw = Math.max(...quotes.map((q) => q.maxPricePerKg * gradeMult), median * 1.08);

  return {
    minPerKg: +minRaw.toFixed(2),
    maxPerKg: +maxRaw.toFixed(2),
    medianPerKg: +median.toFixed(2),
  };
}

export function evaluateOfferFairness(
  offeredPricePerKg: number,
  fairPriceRange: { minPerKg: number; maxPerKg: number; medianPerKg: number }
): OfferEvaluation {
  const isBelowFairRange = offeredPricePerKg < fairPriceRange.minPerKg;
  const isAboveFairRange = offeredPricePerKg > fairPriceRange.maxPerKg;
  const shortfallPerKg = isBelowFairRange
    ? +(fairPriceRange.minPerKg - offeredPricePerKg).toFixed(2)
    : 0;
  const shortfallPercent =
    isBelowFairRange && fairPriceRange.minPerKg > 0
      ? +((shortfallPerKg / fairPriceRange.minPerKg) * 100).toFixed(1)
      : 0;
  const excessPerKg = isAboveFairRange
    ? +(offeredPricePerKg - fairPriceRange.maxPerKg).toFixed(2)
    : 0;
  const excessPercent =
    isAboveFairRange && fairPriceRange.maxPerKg > 0
      ? +((excessPerKg / fairPriceRange.maxPerKg) * 100).toFixed(1)
      : 0;

  return {
    isBelowFairRange,
    isAboveFairRange,
    fairMinPerKg: fairPriceRange.minPerKg,
    fairMaxPerKg: fairPriceRange.maxPerKg,
    fairMedianPerKg: fairPriceRange.medianPerKg,
    offeredPricePerKg,
    shortfallPerKg,
    shortfallPercent,
    excessPerKg,
    excessPercent,
  };
}

export function aggregateDemandByArea(
  cropName: string,
  buyers: BuyerRequirement[]
): DemandAreaStat[] {
  const q = cropName.trim().toLowerCase();
  const matching = buyers.filter(
    (b) =>
      !b.flagged &&
      (!q || b.cropName.toLowerCase().includes(q) || q.includes(b.cropName.toLowerCase()))
  );
  const pool = matching.length > 0 ? matching : buyers.filter((b) => !b.flagged);

  const map = new Map<
    string,
    { area: string; district: string; totalDemandKg: number; buyerIds: Set<string>; priceSum: number; count: number }
  >();

  for (const req of pool) {
    const key = `${req.city}|${req.district}`;
    const existing = map.get(key);
    if (existing) {
      existing.totalDemandKg += req.requiredQuantityKg;
      existing.buyerIds.add(req.buyerId);
      existing.priceSum += req.expectedPricePerKg;
      existing.count += 1;
    } else {
      map.set(key, {
        area: req.city,
        district: req.district,
        totalDemandKg: req.requiredQuantityKg,
        buyerIds: new Set([req.buyerId]),
        priceSum: req.expectedPricePerKg,
        count: 1,
      });
    }
  }

  return Array.from(map.values())
    .map((item) => ({
      area: item.area,
      district: item.district,
      totalDemandKg: item.totalDemandKg,
      buyerCount: item.buyerIds.size,
      avgOfferedPricePerKg: +(item.priceSum / Math.max(1, item.count)).toFixed(2),
    }))
    .sort((a, b) => b.totalDemandKg - a.totalDemandKg);
}

export function buildPriceGuidance(params: {
  cropName: string;
  quality?: CropQuality;
  originLocationText: string;
  originPinCode?: string;
  markets: MarketRecord[];
  buyers: BuyerRequirement[];
  externalQuotes?: MandiMarketQuote[];
}): PriceGuidanceResult {
  const {
    cropName,
    quality = 'Grade A',
    originLocationText,
    originPinCode,
    markets,
    buyers,
    externalQuotes,
  } = params;

  const nearestMarkets =
    externalQuotes && externalQuotes.length > 0
      ? externalQuotes.slice(0, 5)
      : getNearestMandiQuotes({
          cropName,
          originLocationText,
          originPinCode,
          markets,
          limit: 5,
          source: 'agmarknet-cache',
        });

  const quoteRange = computeFairPriceRange(nearestMarkets, quality);
  const csvRange = getCsvCropPriceRange(cropName);
  const gradeMult = quality === 'Grade A' ? 1.0 : quality === 'Grade B' ? 0.92 : 0.82;
  const fairPriceRange = csvRange
    ? {
        minPerKg: +(csvRange.minPerKg * gradeMult).toFixed(2),
        maxPerKg: +(csvRange.maxPerKg * gradeMult).toFixed(2),
        medianPerKg: +(csvRange.modalPerKg * gradeMult).toFixed(2),
      }
    : quoteRange;
  const { historicalSeries, forecast7Day, mapePercent, modelName } = generate7DayPriceForecast(
    cropName,
    fairPriceRange.medianPerKg
  );
  const demandByArea = aggregateDemandByArea(cropName, buyers);

  return {
    cropName,
    dataSource: nearestMarkets[0]?.source || 'agmarknet-cache',
    nearestMarkets,
    fairPriceRange,
    historicalSeries,
    forecast7Day,
    mapePercent,
    modelName,
    demandByArea,
  };
}
