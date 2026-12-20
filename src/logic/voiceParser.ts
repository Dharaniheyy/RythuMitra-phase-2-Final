import { CropQuality, Language } from '../types';

export interface ParsedVoiceListing {
  cropName?: string;
  quantityKg?: number;
  quality?: CropQuality;
  expectedPricePerKg?: number;
  rawText: string;
  matchedFields: string[];
}

const CROP_KEYWORDS: Array<{ cropName: string; aliases: string[] }> = [
  {
    cropName: 'Green Chilli',
    aliases: [
      'green chilli',
      'green chili',
      'green chillies',
      'green chilies',
      'pachi mirchi',
      'hari mirch',
      'పచ్చి మిర్చి',
      'పచ్చిమిర్చి',
      'हरी मिर्च',
    ],
  },
  {
    cropName: 'Guntur Red Chilli',
    aliases: [
      'guntur red chilli',
      'guntur chilli',
      'red chilli',
      'red chili',
      'red chillies',
      'dry chilli',
      'dry chili',
      'endu mirchi',
      'mirapakaya',
      'chilli',
      'chili',
      'chillies',
      'mirchi',
      'mirch',
      'గుంటూరు ఎండు మిర్చి',
      'ఎండు మిర్చి',
      'ఎండుమిర్చి',
      'మిరపకాయలు',
      'మిరపకాయ',
      'మిరప',
      'మిర్చి',
      'लाल मिर्च',
      'मिर्च',
    ],
  },
  {
    cropName: 'Tomatoes',
    aliases: [
      'tomatoes',
      'tomato',
      'tamatar',
      'టమాటాలు',
      'టమోటాలు',
      'టొమాటోలు',
      'టమాటా',
      'టమోటా',
      'టొమాటో',
      'టమాట',
      'टमाटर',
    ],
  },
  {
    cropName: 'Onions',
    aliases: [
      'onions',
      'onion',
      'pyaaz',
      'pyaz',
      'ullipayalu',
      'kanda',
      'ఉల్లిపాయలు',
      'ఉల్లిగడ్డలు',
      'ఉల్లిపాయ',
      'ఉల్లిగడ్డ',
      'ఉల్లి',
      'प्याज़',
      'प्याज',
      'कांदा',
    ],
  },
  {
    cropName: 'Paddy (BPT-5204)',
    aliases: [
      'paddy (bpt-5204)',
      'bpt-5204',
      'bpt 5204',
      'paddy',
      'rice',
      'bpt',
      'dhan',
      'chawal',
      'వరి ధాన్యం',
      'వరిధాన్యం',
      'ధాన్యం',
      'బియ్యం',
      'వరి',
      'धान',
      'चावल',
    ],
  },
  {
    cropName: 'Turmeric',
    aliases: ['turmeric', 'haldi', 'pasupu', 'పసుపు', 'हल्दी'],
  },
  {
    cropName: 'Groundnut',
    aliases: [
      'groundnuts',
      'groundnut',
      'peanuts',
      'peanut',
      'verusenaga',
      'moongfali',
      'వేరుశెనగ',
      'వేరుశనగ',
      'పల్లీలు',
      'పల్లీ',
      'మూంగ్ఫలీ',
      'मूंगफली',
    ],
  },
  {
    cropName: 'Cotton',
    aliases: ['cotton', 'kapas', 'patti', 'పత్తి', 'कपास'],
  },
  {
    cropName: 'Potatoes',
    aliases: ['potatoes', 'potato', 'aloo', 'బంగాళాదుంపలు', 'బంగాళాదుంప', 'బంగాళదుంప', 'ఆలు', 'आलू'],
  },
  {
    cropName: 'Maize',
    aliases: ['maize', 'corn', 'makka', 'మొక్కజొన్న', 'मक्का'],
  },
];

const WORD_UNITS: Record<string, number> = {
  zero: 0,
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
  eleven: 11,
  twelve: 12,
  thirteen: 13,
  fourteen: 14,
  fifteen: 15,
  sixteen: 16,
  seventeen: 17,
  eighteen: 18,
  nineteen: 19,
  twenty: 20,
  thirty: 30,
  forty: 40,
  fifty: 50,
  sixty: 60,
  seventy: 70,
  eighty: 80,
  ninety: 90,
};

function convertSimpleEnglishNumberWords(input: string): string {
  // Handle phrases like "one thousand two hundred", "five hundred", "twenty eight", "two"
  const numWord =
    '(?:zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand)';
  const seqRegex = new RegExp(`\\b${numWord}(?:[\\s-]+(?:and\\s+)?${numWord})*\\b`, 'gi');

  return input.replace(seqRegex, (phrase) => {
    const tokens = phrase
      .toLowerCase()
      .split(/[\s-]+/)
      .filter((t) => t && t !== 'and');
    if (tokens.length === 0) return phrase;

    let total = 0;
    let current = 0;
    let matchedAny = false;
    for (const token of tokens) {
      if (token in WORD_UNITS) {
        current += WORD_UNITS[token];
        matchedAny = true;
      } else if (token === 'hundred') {
        current = (current === 0 ? 1 : current) * 100;
        matchedAny = true;
      } else if (token === 'thousand') {
        total += (current === 0 ? 1 : current) * 1000;
        current = 0;
        matchedAny = true;
      } else {
        return phrase;
      }
    }
    if (!matchedAny) return phrase;
    return String(total + current);
  });
}

function normalizeSpokenText(raw: string): string {
  // 1. Strip commas inside numbers (e.g. "1,200" -> "1200", "1,00,000" -> "100000")
  let normalized = raw.replace(/(\d),(?=\d)/g, '$1');
  // 2. Convert Indian Devanagari/Telugu digits if returned by speech engine
  const digitMaps: Array<[RegExp, number]> = [
    [/[\u0C66-\u0C6F]/g, 0x0c66], // Telugu digits
    [/[\u0966-\u096F]/g, 0x0966], // Devanagari digits
  ];
  for (const [rx, base] of digitMaps) {
    normalized = normalized.replace(rx, (ch) => String(ch.charCodeAt(0) - base));
  }
  // 3. Convert simple spoken English number words
  normalized = convertSimpleEnglishNumberWords(normalized);
  // 4. Normalize rupee phrasing variants
  normalized = normalized.replace(/\brupee\b/gi, 'rupees');
  return normalized;
}

/**
 * Parses a natural spoken/typed crop listing in English, Telugu, or Hindi.
 * Examples:
 * - "1,200 kg Grade A Tomatoes 28 rupees"
 * - "five hundred kg first grade tomatoes rate 30"
 * - "500 కిలోల టమాటాలు గ్రేడ్ ఎ 26 రూపాయలు"
 * - "8 क्विंटल प्याज ग्रेड B ₹32"
 */
export function parseVoiceCropListing(
  transcript: string,
  extraCropNames: string[] = []
): ParsedVoiceListing {
  const raw = (transcript || '').trim();
  const normalized = normalizeSpokenText(raw);
  const lower = normalized.toLowerCase();
  const result: ParsedVoiceListing = {
    rawText: raw,
    matchedFields: [],
  };

  if (!raw) return result;

  // 1. Crop name detection (specific multi-word aliases ordered before general ones)
  for (const entry of CROP_KEYWORDS) {
    if (entry.aliases.some((alias) => lower.includes(alias.toLowerCase()))) {
      result.cropName = entry.cropName;
      result.matchedFields.push('cropName');
      break;
    }
  }
  if (!result.cropName && extraCropNames.length > 0) {
    const sortedExtras = [...extraCropNames]
      .filter((n) => n && n.trim().length >= 3)
      .sort((a, b) => b.length - a.length);
    for (const crop of sortedExtras) {
      if (lower.includes(crop.toLowerCase())) {
        result.cropName = crop;
        result.matchedFields.push('cropName');
        break;
      }
    }
  }

  // 2. Quality grade detection (Grade A / Grade B / Grade C in en/te/hi)
  let workingForNumbers = normalized;
  const gradeCRx =
    /(?:grade[\s:.-]*(?:c|3|three|third)|(?:c|3|3rd|third)[\s-]*grade|గ్రేడ్[\s:.-]*(?:సి|c|3)|సి[\s-]*గ్రేడ్|మూడవ[\s-]*గ్రేడ్|ग्रेड[\s:.-]*(?:c|सी|3)|सी[\s-]*ग्रेड|तीसरा[\s-]*ग्रेड|\bprocessing\b)/i;
  const gradeBRx =
    /(?:grade[\s:.-]*(?:b|2|two|second)|(?:b|2|2nd|second)[\s-]*grade|గ్రేడ్[\s:.-]*(?:బి|b|2)|బి[\s-]*గ్రేడ్|రెండవ[\s-]*గ్రేడ్|సాధారణ|ग्रेड[\s:.-]*(?:b|बी|2)|बी[\s-]*ग्रेड|दूसरा[\s-]*ग्रेड|\bstandard\b|\bmedium\b|साधारण)/i;
  const gradeARx =
    /(?:grade[\s:.-]*(?:a\+|a|1|one|first)|(?:a\+|a|1|1st|first)[\s-]*grade|గ్రేడ్[\s:.-]*(?:ఎ|a|1)|ఎ[\s-]*గ్రేడ్|మొదటి[\s-]*గ్రేడ్|ఉత్తమ|ग्रेड[\s:.-]*(?:a|ए|1)|ए[\s-]*ग्रेड|पहला[\s-]*ग्रेड|उत्तम|\bprime\b|\bexport\b|\bpremium\b|\bbest\b)/i;

  if (gradeCRx.test(normalized)) {
    result.quality = 'Grade C';
    result.matchedFields.push('quality');
    workingForNumbers = workingForNumbers.replace(gradeCRx, ' ');
  } else if (gradeBRx.test(normalized)) {
    result.quality = 'Grade B';
    result.matchedFields.push('quality');
    workingForNumbers = workingForNumbers.replace(gradeBRx, ' ');
  } else if (gradeARx.test(normalized)) {
    result.quality = 'Grade A';
    result.matchedFields.push('quality');
    workingForNumbers = workingForNumbers.replace(gradeARx, ' ');
  }

  // 3. Quantity in ton / quintal / kg (remove matched quantity phrase so fallback price never steals it)
  const tonMatch = workingForNumbers.match(
    /(\d+(?:\.\d+)?)\s*(?:(?:tons?|tonnes?)\b|టన్నులు|టన్ను|टन)/i
  );
  const quintalMatch = workingForNumbers.match(
    /(\d+(?:\.\d+)?)\s*(?:quintals?|quintal|qtl|క్వింటాళ్లు|క్వింటాల్|క్వింటా|क्विंटल)/i
  );
  const kgMatch = workingForNumbers.match(
    /(\d+(?:\.\d+)?)\s*(?:kgs?|kilos?|kilograms?|కిలోలు|కిలోల|కిలో|కిలోగ్రాములు|किग्रा|किलोग्राम|किलो)/i
  );

  if (tonMatch) {
    result.quantityKg = Math.round(parseFloat(tonMatch[1]) * 1000);
    result.matchedFields.push('quantityKg');
    workingForNumbers = workingForNumbers.replace(tonMatch[0], ' ');
  } else if (quintalMatch) {
    result.quantityKg = Math.round(parseFloat(quintalMatch[1]) * 100);
    result.matchedFields.push('quantityKg');
    workingForNumbers = workingForNumbers.replace(quintalMatch[0], ' ');
  } else if (kgMatch) {
    result.quantityKg = Math.round(parseFloat(kgMatch[1]));
    result.matchedFields.push('quantityKg');
    workingForNumbers = workingForNumbers.replace(kgMatch[0], ' ');
  }

  // 4. Price per kg (explicit prefix/suffix keywords in en/te/hi)
  const priceAfterSymbol = workingForNumbers.match(
    /(?:₹|rs\.?|inr|price|rate|cost|at|@|రేటు|రెటు|ధర|भाव|दाम|कीमत)\s*(?:of|is|:|₹)?\s*(\d+(?:\.\d+)?)/i
  );
  const pricePerKgPrefix = workingForNumbers.match(
    /(?:per\s*kg|\/kg|కిలోకు|ప్రతి\s*కిలో|प्रति\s*किलो|पर\s*किलो)\s*(?:₹|rs\.?)?\s*(\d+(?:\.\d+)?)/i
  );
  const priceBeforeUnit = workingForNumbers.match(
    /(\d+(?:\.\d+)?)\s*(?:rupees?|rs\.?|inr|bucks?|\/kg|per\s*kg|a\s*kg|each\s*kg|రూపాయలకు|రూపాయలు|రూపాయ|రూపాయి|రేటు|రెటు|ధర|रुपये|रुपए|रुपया|प्रति\s*किलो|पर\s*किलो)/i
  );
  const matchedPrice =
    priceAfterSymbol?.[1] || priceBeforeUnit?.[1] || pricePerKgPrefix?.[1];

  if (matchedPrice) {
    const val = parseFloat(matchedPrice);
    if (val > 0 && val <= 5000) {
      result.expectedPricePerKg = val;
      result.matchedFields.push('expectedPricePerKg');
    }
  } else {
    // Only use remaining standalone numbers (Unicode-safe) after quantity & grade tokens are removed
    const remainingNumbers = Array.from(
      workingForNumbers.matchAll(/(?<![0-9.])\d+(?:\.\d+)?(?![0-9.])/g)
    ).map((m) => parseFloat(m[0]));

    if (result.quantityKg !== undefined) {
      // Quantity was already stripped from workingForNumbers; any remaining reasonable price number is the price
      const candidate = remainingNumbers.find((n) => n > 0 && n <= 1000);
      if (candidate !== undefined) {
        result.expectedPricePerKg = candidate;
        result.matchedFields.push('expectedPricePerKg');
      }
    } else if (remainingNumbers.length === 1 && result.cropName) {
      // e.g. "Tomatoes 28" vs "Tomatoes 1000"
      const n = remainingNumbers[0];
      if (n >= 100) {
        result.quantityKg = Math.round(n);
        result.matchedFields.push('quantityKg');
      } else if (n > 0) {
        result.expectedPricePerKg = n;
        result.matchedFields.push('expectedPricePerKg');
      }
    }
  }

  return result;
}

export function getSpeechLangCode(lang: Language): string {
  if (lang === 'te') return 'te-IN';
  if (lang === 'hi') return 'hi-IN';
  return 'en-IN';
}

export type SpeechPlaybackState = 'idle' | 'loading' | 'speaking';

let activeSpeakTimer: number | null = null;
let currentAudio: HTMLAudioElement | null = null;
let currentObjectUrl: string | null = null;
let currentAbortController: AbortController | null = null;
let activeStateListener: ((state: SpeechPlaybackState) => void) | null = null;
let playbackSessionId = 0;

const MAX_CLIENT_TTS_CACHE = 48;
const clientTtsCache = new Map<string, string>();

function setClientTtsCache(key: string, audioBase64: string): void {
  if (clientTtsCache.size >= MAX_CLIENT_TTS_CACHE) {
    const oldestKey = clientTtsCache.keys().next().value;
    if (oldestKey) {
      clientTtsCache.delete(oldestKey);
    }
  }
  clientTtsCache.set(key, audioBase64);
}

function base64ToWavObjectUrl(base64: string): string {
  const binary = window.atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: 'audio/wav' });
  return URL.createObjectURL(blob);
}

function cleanupAudioElement(): void {
  if (currentAudio) {
    currentAudio.onended = null;
    currentAudio.onerror = null;
    currentAudio.onplay = null;
    try {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      currentAudio.src = '';
    } catch {
      // Ignore audio cleanup errors
    }
    currentAudio = null;
  }
  if (currentObjectUrl) {
    try {
      URL.revokeObjectURL(currentObjectUrl);
    } catch {
      // Ignore revoke errors
    }
    currentObjectUrl = null;
  }
}

function pickBestVoice(voices: SpeechSynthesisVoice[], targetLang: string): SpeechSynthesisVoice | null {
  const targetLower = targetLang.toLowerCase();
  const prefix = targetLower.slice(0, 2);
  return (
    voices.find((v) => v.lang.toLowerCase() === targetLower) ||
    voices.find((v) => v.lang.toLowerCase().startsWith(prefix)) ||
    null
  );
}

export function speakText(
  text: string,
  lang: Language,
  onEnd?: () => void
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window) || !text.trim()) {
    onEnd?.();
    return false;
  }
  try {
    if (activeSpeakTimer !== null) {
      window.clearTimeout(activeSpeakTimer);
      activeSpeakTimer = null;
    }
    const synth = window.speechSynthesis;
    synth.cancel();
    if (synth.paused) {
      synth.resume();
    }

    const doSpeak = () => {
      const utterance = new SpeechSynthesisUtterance(text);
      const targetLang = getSpeechLangCode(lang);
      utterance.lang = targetLang;
      utterance.rate = 0.95;

      const bestVoice = pickBestVoice(synth.getVoices(), targetLang);
      if (bestVoice) {
        utterance.voice = bestVoice;
      }

      utterance.onend = () => onEnd?.();
      utterance.onerror = () => onEnd?.();
      synth.speak(utterance);
    };

    const voices = synth.getVoices();
    if (voices.length === 0) {
      const handleVoices = () => {
        synth.removeEventListener?.('voiceschanged', handleVoices);
        if (activeSpeakTimer !== null) {
          window.clearTimeout(activeSpeakTimer);
          activeSpeakTimer = null;
        }
        doSpeak();
      };
      synth.addEventListener?.('voiceschanged', handleVoices);
      activeSpeakTimer = window.setTimeout(() => {
        synth.removeEventListener?.('voiceschanged', handleVoices);
        activeSpeakTimer = null;
        doSpeak();
      }, 250);
    } else {
      // Short defer after cancel() avoids Chrome dropping the utterance silently
      activeSpeakTimer = window.setTimeout(() => {
        activeSpeakTimer = null;
        doSpeak();
      }, 40);
    }
    return true;
  } catch {
    onEnd?.();
    return false;
  }
}

export function stopSpeaking(): void {
  playbackSessionId += 1;
  if (currentAbortController) {
    currentAbortController.abort();
    currentAbortController = null;
  }
  cleanupAudioElement();
  if (typeof window !== 'undefined') {
    if (activeSpeakTimer !== null) {
      window.clearTimeout(activeSpeakTimer);
      activeSpeakTimer = null;
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }
  const listener = activeStateListener;
  activeStateListener = null;
  listener?.('idle');
}

export interface SpeakWithAiOptions {
  synthesize: (
    text: string,
    lang: Language,
    signal: AbortSignal
  ) => Promise<{ audioBase64: string; mimeType: string }>;
  onStateChange: (state: SpeechPlaybackState) => void;
  onFallback?: (reason: string) => void;
}

export async function speakWithAiVoice(
  text: string,
  lang: Language,
  options: SpeakWithAiOptions
): Promise<void> {
  const cleaned = text.trim();
  if (!cleaned) {
    options.onStateChange('idle');
    return;
  }

  stopSpeaking();
  const sessionId = playbackSessionId;
  activeStateListener = options.onStateChange;

  const isCurrent = () => sessionId === playbackSessionId;
  const finish = () => {
    if (!isCurrent()) return;
    cleanupAudioElement();
    activeStateListener = null;
    options.onStateChange('idle');
  };

  const playBase64Wav = async (audioBase64: string): Promise<void> => {
    if (!isCurrent()) return;
    const objectUrl = base64ToWavObjectUrl(audioBase64);
    if (!isCurrent()) {
      URL.revokeObjectURL(objectUrl);
      return;
    }
    currentObjectUrl = objectUrl;
    const audio = new Audio(objectUrl);
    currentAudio = audio;

    audio.onplay = () => {
      if (isCurrent()) {
        options.onStateChange('speaking');
      }
    };
    audio.onended = () => finish();
    audio.onerror = () => {
      if (!isCurrent()) return;
      cleanupAudioElement();
      options.onFallback?.('Audio playback error');
      options.onStateChange('speaking');
      const ok = speakText(cleaned, lang, finish);
      if (!ok) finish();
    };

    options.onStateChange('speaking');
    await audio.play();
  };

  const cacheKey = `${lang}::${cleaned}`;
  const cachedBase64 = clientTtsCache.get(cacheKey);
  if (cachedBase64) {
    try {
      await playBase64Wav(cachedBase64);
      return;
    } catch {
      clientTtsCache.delete(cacheKey);
    }
  }

  const controller = new AbortController();
  currentAbortController = controller;
  options.onStateChange('loading');

  try {
    const res = await options.synthesize(cleaned, lang, controller.signal);
    if (!isCurrent()) return;
    currentAbortController = null;

    if (!res?.audioBase64) {
      throw new Error('Empty audio response');
    }

    setClientTtsCache(cacheKey, res.audioBase64);
    await playBase64Wav(res.audioBase64);
  } catch (err: unknown) {
    if (!isCurrent()) return;
    currentAbortController = null;
    if (err instanceof DOMException && err.name === 'AbortError') {
      finish();
      return;
    }
    const reason = err instanceof Error ? err.message : 'AI voice unavailable';
    options.onFallback?.(reason);
    options.onStateChange('speaking');
    const started = speakText(cleaned, lang, finish);
    if (!started) {
      finish();
    }
  }
}

