import type { MarketRecord } from '../types.ts';

const DISTRICT_SPELLING_FIXES: Record<string, string> = {
  chittor: 'Chittoor',
  vijayanagaram: 'Vizianagaram',
  tirupathi: 'Tirupati',
  anakapally: 'Anakapalli',
  markapuram: 'Prakasam',
  'dr.b.r.a.konaseema': 'Dr. B.R. Ambedkar Konaseema',
};

// Verified exact PIN codes & street addresses for flagship AP/Telangana AMC yards
const VERIFIED_FLAGSHIP_IDS: Record<string, string> = {
  'mkt-madanapalle':
    'Agricultural Market Committee Madanapalle, Bypass Road, Devareddigaripalle, Annamayya, Andhra Pradesh 517330, India',
  'mkt-guntur':
    'Guntur Mirchi Yard, Old Mirchi Market Yard, G.T. Road, Chuttugunta, Guntur, Andhra Pradesh 522004, India',
  'mkt-duggirala':
    'Agricultural Market Committee Duggirala, Emani Road, Duggirala, Guntur, Andhra Pradesh 522330, India',
  'mkt-vijayawada':
    'Agricultural Market Yard Gollapudi, Market Yard Road, Gollapudi, Vijayawada, Andhra Pradesh 521225, India',
  'mkt-kurnool':
    'Agricultural Market Committee Kurnool, Sita Rama Nagar, Kurnool, Andhra Pradesh 518004, India',
  'mkt-anantapur':
    'Agricultural Market Committee Ananthapuramu, Gooty Road, Anantapur, Andhra Pradesh 515001, India',
  'mkt-tirupati':
    'Mango Market Yard Tirupati, Tanapalli Cross, Tiruchanur Road, Tirupati, Andhra Pradesh 517502, India',
  'mkt-rajahmundry':
    'Agricultural Market Committee Rajamahendravaram, Rajahmundry, East Godavari, Andhra Pradesh 533101, India',
  'mkt-bowenpally':
    'Dr. B.R. Ambedkar Bowenpally Vegetable Market Yard, Hasmatpet Road, Secunderabad, Telangana 500009, India',
};

export function normalizeDistrictName(district: string): string {
  const trimmed = district.trim().replace(/\s+/g, ' ');
  const fix = DISTRICT_SPELLING_FIXES[trimmed.toLowerCase()];
  return fix || trimmed;
}

function toTitleCaseIfAllCaps(text: string): string {
  if (!text) return text;
  const letters = text.replace(/[^A-Za-z]/g, '');
  if (letters.length > 3 && letters === letters.toUpperCase()) {
    return text
      .toLowerCase()
      .replace(/\b([a-z])/g, (m) => m.toUpperCase())
      .replace(/\bApmc\b/g, 'APMC')
      .replace(/\bAmc\b/g, 'AMC')
      .replace(/\bHq\b/g, 'HQ');
  }
  return text;
}

export function normalizeYardName(marketName: string): string {
  const cleaned = marketName.trim().replace(/\s+/g, ' ');
  return toTitleCaseIfAllCaps(cleaned);
}

/**
 * Extracts the real town/HQ locality from raw data.gov.in market strings like
 * "Divi (HQ-Avanigadda) APMC" -> "Avanigadda", "Penamaluru (HQ-Kankipadu) APMC" -> "Kankipadu",
 * "Kakinada (Urban) APMC" -> "Kakinada".
 */
export function extractYardTown(marketName: string, cityFallback: string): string {
  const hqMatch = marketName.match(/\(HQ\s*[-–]\s*([^)]+)\)/i);
  if (hqMatch?.[1]) {
    return toTitleCaseIfAllCaps(hqMatch[1].trim());
  }
  const stripped = marketName
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\b(APMC|AMC|Market|Yard|Agricultural|Committee|Mirchi|Turmeric|Wholesale)\b/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  return toTitleCaseIfAllCaps(stripped || cityFallback.trim());
}

export interface YardMapQueries {
  addressQuery: string;
  fallbackQuery: string;
}

/**
 * Builds accurate Google Maps Places (New) search queries for real AP/Telangana APMC yards.
 * Avoids injecting generic district-HQ fallback PIN codes from CSV snapshots so Google Maps
 * resolves the actual physical Agricultural Market Yard in the target town.
 */
export function buildYardMapQuery(params: {
  marketId: string;
  marketName: string;
  marketLocation?: string;
  city: string;
  district: string;
  state: string;
  pinCode?: string;
}): YardMapQueries {
  const district = normalizeDistrictName(params.district);
  const state = params.state?.trim() || 'Andhra Pradesh';
  const town = extractYardTown(params.marketName, params.city);
  const cleanName = normalizeYardName(params.marketName)
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  const verifiedQuery = VERIFIED_FLAGSHIP_IDS[params.marketId];
  if (verifiedQuery) {
    return {
      addressQuery: verifiedQuery,
      fallbackQuery: `Agricultural Market Committee ${town}, ${district}, ${state}, India`,
    };
  }

  return {
    addressQuery: `Agricultural Market Committee ${town}, ${district}, ${state}, India`,
    fallbackQuery: `${cleanName}, ${town}, ${district}, ${state}, India`,
  };
}

export function getYardSourceLabel(market: Pick<MarketRecord, 'id' | 'crops'>): string {
  const updates = market.crops.map((c) => c.lastUpdated || '').join(' ');
  if (/data\.gov\.in\s*LIVE/i.test(updates)) {
    return 'data.gov.in · LIVE';
  }
  if (market.id.startsWith('mkt-dgov-')) {
    return 'data.gov.in · LIVE';
  }
  if (market.id.startsWith('mkt-yard-') || /yard\.csv/i.test(updates)) {
    return 'data.gov.in / Agmarknet (AP Yard)';
  }
  return 'Agmarknet / AP AMC Yard';
}

export function isVerifiedDataGovYard(market: Pick<MarketRecord, 'id' | 'crops'>): boolean {
  if (market.id.startsWith('mkt-dgov-') || market.id.startsWith('mkt-yard-')) return true;
  return market.crops.some((c) => /data\.gov\.in|yard\.csv|agmarknet/i.test(c.lastUpdated || ''));
}
