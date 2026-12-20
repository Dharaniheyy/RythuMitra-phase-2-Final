import { GoogleGenAI } from '@google/genai';

export type SupportedTtsLang = 'en' | 'te' | 'hi';

interface TtsLangConfig {
  bcp47: string;
  voice: string;
  style: string;
}

const TTS_LANG_CONFIG: Record<SupportedTtsLang, TtsLangConfig> = {
  en: {
    bcp47: 'en-IN',
    voice: 'Kore',
    style:
      'Warm, clear, friendly Indian English assistant reading aloud clearly for farmers and buyers.',
  },
  te: {
    bcp47: 'te-IN',
    voice: 'Kore',
    style:
      'Warm, clear, natural Telugu assistant speaking politely in authentic Telugu for farmers and buyers.',
  },
  hi: {
    bcp47: 'hi-IN',
    voice: 'Kore',
    style:
      'Warm, clear, natural Hindi assistant speaking politely in authentic Hindi for farmers and buyers.',
  },
};

const TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const MAX_CACHE_ENTRIES = 120;

let cachedAudioAi: GoogleGenAI | null = null;
let cachedApiKey: string | null = null;
const ttsCache = new Map<string, string>();

function getAudioClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error('AI voice service is not configured on the server.');
    (err as Error & { statusCode?: number; code?: string }).statusCode = 503;
    (err as Error & { statusCode?: number; code?: string }).code = 'TTS_UNAVAILABLE';
    throw err;
  }

  if (!cachedAudioAi || cachedApiKey !== apiKey) {
    cachedAudioAi = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    cachedApiKey = apiKey;
  }
  return cachedAudioAi;
}

function setCachedAudio(key: string, audioBase64: string): void {
  if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) {
      ttsCache.delete(oldestKey);
    }
  }
  ttsCache.set(key, audioBase64);
}

export interface SynthesizeSpeechResult {
  audioBase64: string;
  mimeType: 'audio/wav';
  language: string;
  lang: SupportedTtsLang;
  cached: boolean;
}

export async function synthesizeSpeech(
  text: string,
  lang: SupportedTtsLang
): Promise<SynthesizeSpeechResult> {
  const cfg = TTS_LANG_CONFIG[lang];
  const cleanedText = text.trim();
  const cacheKey = `${cfg.bcp47}::${cleanedText}`;

  const hit = ttsCache.get(cacheKey);
  if (hit) {
    return {
      audioBase64: hit,
      mimeType: 'audio/wav',
      language: cfg.bcp47,
      lang,
      cached: true,
    };
  }

  const audioAi = getAudioClient();
  const interaction = await audioAi.interactions.create({
    model: TTS_MODEL,
    input: [
      {
        type: 'text',
        text: cleanedText,
        annotations: [
          {
            type: 'speech_metadata',
            style: cfg.style,
          },
        ],
      },
    ],
    response_format: { type: 'audio' },
    generation_config: {
      speech_config: [
        {
          language: cfg.bcp47,
          voice: cfg.voice,
        },
      ],
    },
    store: false,
  });

  const audioBase64 = interaction.output_audio?.data;
  if (!audioBase64) {
    const err = new Error('AI voice model returned empty audio output.');
    (err as Error & { statusCode?: number; code?: string }).statusCode = 502;
    (err as Error & { statusCode?: number; code?: string }).code = 'TTS_EMPTY_OUTPUT';
    throw err;
  }

  setCachedAudio(cacheKey, audioBase64);

  return {
    audioBase64,
    mimeType: 'audio/wav',
    language: cfg.bcp47,
    lang,
    cached: false,
  };
}
