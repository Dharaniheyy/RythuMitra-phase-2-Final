import { describe, expect, it } from 'vitest';
import {
  buildHistoricalPriceSeries,
  computeHoldoutMape,
  generate7DayPriceForecast,
  holtLinearForecast,
} from '../src/logic/forecasting';
import {
  aggregateDemandByArea,
  buildPriceGuidance,
  computeFairPriceRange,
  evaluateOfferFairness,
  getNearestMandiQuotes,
} from '../src/logic/fairPrice';
import { getSpeechLangCode, parseVoiceCropListing } from '../src/logic/voiceParser';
import { INITIAL_BUYER_REQUIREMENTS, INITIAL_MARKETS } from '../src/data/seedData';

describe('R2 Forecasting Engine', () => {
  it('builds a 21-day historical series ending near the modal price', () => {
    const series = buildHistoricalPriceSeries('Tomatoes', 28, 21);
    expect(series).toHaveLength(21);
    expect(series[series.length - 1].pricePerKg).toBe(28);
    expect(series.every((p) => p.pricePerKg >= 2)).toBe(true);
  });

  it('computes Holt linear 7-day forecast and holdout MAPE', () => {
    const values = [22, 23, 24, 23.5, 25, 26, 25.5, 27, 27.5, 28, 29, 28.5, 30, 31, 30.5, 32, 32.5, 33];
    const { fitted, forecast } = holtLinearForecast(values, 7);
    expect(fitted).toHaveLength(values.length);
    expect(forecast).toHaveLength(7);
    const mape = computeHoldoutMape(values, 7);
    expect(mape).toBeGreaterThanOrEqual(0);
    expect(mape).toBeLessThan(25);
  });

  it('produces complete 7-day guidance forecast with confidence bounds and MAPE', () => {
    const out = generate7DayPriceForecast('Onions', 34);
    expect(out.forecast7Day).toHaveLength(7);
    expect(out.mapePercent).toBeGreaterThanOrEqual(0);
    expect(out.forecast7Day[0].lowerBound).toBeLessThanOrEqual(out.forecast7Day[0].predictedPricePerKg);
    expect(out.forecast7Day[0].upperBound).toBeGreaterThanOrEqual(out.forecast7Day[0].predictedPricePerKg);
  });
});

describe('R2 Fair Price Guidance & Demand Aggregation', () => {
  it('returns up to 5 nearest markets sorted by distance', () => {
    const quotes = getNearestMandiQuotes({
      cropName: 'Tomatoes',
      originLocationText: 'Pedakakani Guntur',
      originPinCode: '522509',
      markets: INITIAL_MARKETS,
      limit: 5,
    });
    expect(quotes.length).toBeGreaterThan(0);
    expect(quotes.length).toBeLessThanOrEqual(5);
    for (let i = 1; i < quotes.length; i++) {
      expect(quotes[i].distanceKm).toBeGreaterThanOrEqual(quotes[i - 1].distanceKm);
    }
  });

  it('computes fair price range and flags low offers below range', () => {
    const quotes = getNearestMandiQuotes({
      cropName: 'Tomatoes',
      originLocationText: 'Guntur',
      originPinCode: '522001',
      markets: INITIAL_MARKETS,
    });
    const range = computeFairPriceRange(quotes, 'Grade A');
    expect(range.minPerKg).toBeLessThan(range.maxPerKg);

    const lowEval = evaluateOfferFairness(range.minPerKg - 5, range);
    expect(lowEval.isBelowFairRange).toBe(true);
    expect(lowEval.shortfallPerKg).toBeGreaterThan(0);

    const fairEval = evaluateOfferFairness(range.medianPerKg, range);
    expect(fairEval.isBelowFairRange).toBe(false);
    expect(fairEval.shortfallPerKg).toBe(0);
  });

  it('aggregates buyer demand by district and builds full price guidance', () => {
    const demand = aggregateDemandByArea('Tomatoes', INITIAL_BUYER_REQUIREMENTS);
    expect(demand.length).toBeGreaterThan(0);
    expect(demand[0].totalDemandKg).toBeGreaterThan(0);

    const guidance = buildPriceGuidance({
      cropName: 'Tomatoes',
      quality: 'Grade A',
      originLocationText: 'Guntur',
      originPinCode: '522509',
      markets: INITIAL_MARKETS,
      buyers: INITIAL_BUYER_REQUIREMENTS,
    });
    expect(guidance.nearestMarkets.length).toBeLessThanOrEqual(5);
    expect(guidance.forecast7Day).toHaveLength(7);
    expect(guidance.demandByArea.length).toBeGreaterThan(0);
  });
});

describe('R1 & R5 Multilingual Voice Parser & Speech Language Mapping', () => {
  it('parses English voice/text crop listing', () => {
    const res = parseVoiceCropListing('1200 kg Grade A Tomatoes 28 rupees');
    expect(res.cropName).toBe('Tomatoes');
    expect(res.quantityKg).toBe(1200);
    expect(res.quality).toBe('Grade A');
    expect(res.expectedPricePerKg).toBe(28);
  });

  it('parses Telugu voice/text crop listing', () => {
    const res = parseVoiceCropListing('500 కిలోల ఉల్లిపాయలు గ్రేడ్ బి 32 రూపాయలు');
    expect(res.cropName).toBe('Onions');
    expect(res.quantityKg).toBe(500);
    expect(res.quality).toBe('Grade B');
    expect(res.expectedPricePerKg).toBe(32);
  });

  it('parses Hindi voice/text crop listing including quintals', () => {
    const res = parseVoiceCropListing('8 क्विंटल प्याज ग्रेड A ₹35');
    expect(res.cropName).toBe('Onions');
    expect(res.quantityKg).toBe(800);
    expect(res.quality).toBe('Grade A');
    expect(res.expectedPricePerKg).toBe(35);
  });

  it('maps UI language codes to BCP-47 speech codes', () => {
    expect(getSpeechLangCode('en')).toBe('en-IN');
    expect(getSpeechLangCode('te')).toBe('te-IN');
    expect(getSpeechLangCode('hi')).toBe('hi-IN');
  });

  it('handles commas, tons, spoken number words, grade variants, and avoids false price on quintals', () => {
    const commaRes = parseVoiceCropListing('1,200 kg first grade tomatoes rate 30');
    expect(commaRes.cropName).toBe('Tomatoes');
    expect(commaRes.quantityKg).toBe(1200);
    expect(commaRes.quality).toBe('Grade A');
    expect(commaRes.expectedPricePerKg).toBe(30);

    const quintalNoPrice = parseVoiceCropListing('8 quintals onions grade b');
    expect(quintalNoPrice.cropName).toBe('Onions');
    expect(quintalNoPrice.quantityKg).toBe(800);
    expect(quintalNoPrice.quality).toBe('Grade B');
    expect(quintalNoPrice.expectedPricePerKg).toBeUndefined();

    const tonRes = parseVoiceCropListing('2 tons paddy at 24 per kg');
    expect(tonRes.cropName).toBe('Paddy (BPT-5204)');
    expect(tonRes.quantityKg).toBe(2000);
    expect(tonRes.expectedPricePerKg).toBe(24);

    const wordRes = parseVoiceCropListing('five hundred kg b grade red chilli twenty eight rupees');
    expect(wordRes.cropName).toBe('Guntur Red Chilli');
    expect(wordRes.quantityKg).toBe(500);
    expect(wordRes.quality).toBe('Grade B');
    expect(wordRes.expectedPricePerKg).toBe(28);

    const teluguRate = parseVoiceCropListing('500కిలోల టమాటాలు గ్రేడ్ 1 రేటు 27');
    expect(teluguRate.cropName).toBe('Tomatoes');
    expect(teluguRate.quantityKg).toBe(500);
    expect(teluguRate.quality).toBe('Grade A');
    expect(teluguRate.expectedPricePerKg).toBe(27);

    const customCrop = parseVoiceCropListing('300 kg mangoes grade a 65 rupees', ['Mangoes']);
    expect(customCrop.cropName).toBe('Mangoes');
    expect(customCrop.quantityKg).toBe(300);
    expect(customCrop.expectedPricePerKg).toBe(65);
  });
});

import {
  AP_DATASET_ROWS,
  AP_YARD_MARKETS,
  AP_YARD_ROWS,
  getCsvCropPriceRange,
} from '../src/data/apCsvMandiData';
import { getVarietyQualityPricing } from '../src/data/cropVarieties';

describe('AP data.gov.in DATASETT.csv & YARD.csv Integration', () => {
  it('parses all valid rows cleanly and converts INR/quintal to INR/kg', () => {
    expect(AP_DATASET_ROWS.length).toBe(86);
    expect(AP_YARD_ROWS.length).toBe(138);
    expect(AP_YARD_MARKETS.length).toBe(98);

    const sample = AP_DATASET_ROWS[0];
    expect(sample.modalPerKg).toBeCloseTo(sample.modalPerQuintal / 100, 2);
  });

  it('returns real CSV crop price ranges and wires them into variety quality pricing', () => {
    const chilliRange = getCsvCropPriceRange('Guntur Red Chilli');
    expect(chilliRange).not.toBeNull();
    expect(chilliRange!.sourceFile).toBe('DATASETT.csv');
    expect(chilliRange!.minPerKg).toBeGreaterThanOrEqual(100);

    const paddyPricing = getVarietyQualityPricing('Paddy (BPT-5204)', 'MTU-1001', 'Grade A');
    expect(paddyPricing.sourceLabel).toContain('data.gov.in CSV');
    const paddyGradeC = getVarietyQualityPricing('Paddy (BPT-5204)', 'MTU-1001', 'Grade C');
    expect(paddyGradeC.requiresDecrease).toBe(true);
    expect(paddyGradeC.maxAllowedPricePerKg).toBeLessThan(paddyPricing.benchmarkGradeAPerKg);
  });
});

