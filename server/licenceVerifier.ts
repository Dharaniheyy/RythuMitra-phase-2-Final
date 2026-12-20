import { GoogleGenAI } from '@google/genai';

export type AllowedLicenceMimeType =
  | 'application/pdf'
  | 'image/jpeg'
  | 'image/png'
  | 'image/webp';

export const ALLOWED_LICENCE_MIME_TYPES: AllowedLicenceMimeType[] = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp',
];

const VERIFIER_MODEL = 'gemini-helium';

let cachedAi: GoogleGenAI | null = null;
let cachedKey: string | null = null;

function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    const err = new Error(
      'Government document verification service is not configured on the server.'
    );
    (err as Error & { statusCode?: number; code?: string }).statusCode = 503;
    (err as Error & { statusCode?: number; code?: string }).code = 'DOC_VERIFIER_UNAVAILABLE';
    throw err;
  }
  if (!cachedAi || cachedKey !== apiKey) {
    cachedAi = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
    cachedKey = apiKey;
  }
  return cachedAi;
}

export interface LicenceDocumentVerificationResult {
  accepted: boolean;
  isGovernmentDocument: boolean;
  isValidTradeOrBusinessLicence: boolean;
  documentType: string;
  issuingAuthority: string;
  licenceNumber: string;
  extractedGstin: string;
  gstinMatchesInput: boolean;
  confidence: number;
  reason: string;
}

const RESPONSE_SCHEMA = {
  type: 'object',
  properties: {
    isGovernmentDocument: {
      type: 'boolean',
      description:
        'True only if the document appears to be an official government-issued certificate, registration, or licence (e.g., GST Registration Certificate REG-06, APMC/Mandi Trader Licence, Municipal Trade Licence, Shop & Establishment Certificate, Udyam MSME Certificate, FSSAI Licence, Form C/B/D agricultural licence, or official state/central government business permit). False for selfies, photos of objects, receipts, bills, menus, blank pages, random text, memes, resumes, personal notes, or unrelated files.',
    },
    isValidTradeOrBusinessLicence: {
      type: 'boolean',
      description:
        'True only if the document authorizes commercial trade, wholesale/retail business, agricultural commodity trading, or GST business registration AND looks readable and genuine (contains official header/authority name, registration/licence number, holder/business name, or official seal/emblem/form title). False if it is expired/cancelled/sample/template/specimen/watermark-fake, blurry/unreadable, or a non-business personal doc like a movie ticket or casual photo.',
    },
    documentType: {
      type: 'string',
      description:
        'Short name of what the document actually is (e.g., "GST Registration Certificate", "APMC Trader Licence", "Trade Licence", "Selfie / Personal Photo", "Invoice / Receipt", "Unreadable Document").',
    },
    issuingAuthority: {
      type: 'string',
      description:
        'Official issuing government body if visible (e.g., "Government of India / GST Council", "Department of Agricultural Marketing, AP", "GHMC"), or empty string if none.',
    },
    licenceNumber: {
      type: 'string',
      description:
        'Visible licence, registration, or certificate number if readable, or empty string.',
    },
    extractedGstin: {
      type: 'string',
      description:
        '15-character GSTIN visible on the document in uppercase if present, or empty string.',
    },
    gstinMatchesInput: {
      type: 'boolean',
      description:
        'True if no GSTIN is present on the document OR if the visible GSTIN matches the user-entered GSTIN. False ONLY if a different valid 15-character GSTIN is clearly printed on the document.',
    },
    confidence: {
      type: 'number',
      description: 'Confidence score between 0.0 and 1.0 that the document is a genuine valid government trade/business licence.',
    },
    reason: {
      type: 'string',
      description:
        'Concise one-sentence explanation of why the document was accepted or rejected as an invalid licence.',
    },
  },
  required: [
    'isGovernmentDocument',
    'isValidTradeOrBusinessLicence',
    'documentType',
    'reason',
    'confidence',
  ],
};

function normalizeGstin(value: string): string {
  return value.trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
}

export async function verifyGovernmentLicenceDocument(params: {
  fileName: string;
  mimeType: AllowedLicenceMimeType;
  base64Data: string;
  enteredGstin: string;
  buyerName: string;
}): Promise<LicenceDocumentVerificationResult> {
  const { fileName, mimeType, base64Data, enteredGstin, buyerName } = params;
  const cleanedBase64 = base64Data.includes(',')
    ? base64Data.slice(base64Data.indexOf(',') + 1).trim()
    : base64Data.trim();

  if (!cleanedBase64 || cleanedBase64.length < 100) {
    return {
      accepted: false,
      isGovernmentDocument: false,
      isValidTradeOrBusinessLicence: false,
      documentType: 'Empty / Corrupted File',
      issuingAuthority: '',
      licenceNumber: '',
      extractedGstin: '',
      gstinMatchesInput: false,
      confidence: 0,
      reason: 'Invalid licence: The uploaded document is empty or unreadable.',
    };
  }

  const ai = getClient();
  const isPdf = mimeType === 'application/pdf';

  const interaction = await ai.interactions.create({
    model: VERIFIER_MODEL,
    system_instruction:
      'You are a strict Indian government KYC document verification officer for an agricultural marketplace (RythuMitra). Carefully read the attached document image or PDF. Accept ONLY genuine, readable government-issued trade/business/agricultural trading licences or GST registration certificates (e.g., GST REG-06, APMC/Mandi Trader Licence, Municipal Trade Licence, Shop & Establishment Certificate, Udyam Registration, FSSAI Licence). Reject anything clearly marked SAMPLE, SPECIMEN, DEMO, TEMPLATE, FAKE, blank, blurry, cancelled, unrelated (personal photos, invoices, food photos, screenshots, resumes, random notes, Aadhaar/PAN alone without trade licence, movie tickets, etc.), or having a clearly different printed GSTIN than the buyer provided. Be strict and accurate.',
    input: [
      isPdf
        ? {
            type: 'document',
            mime_type: 'application/pdf',
            data: cleanedBase64,
          }
        : {
            type: 'image',
            mime_type: mimeType,
            data: cleanedBase64,
          },
      {
        type: 'text',
        text: `Verify this uploaded document ("${fileName}") for buyer "${buyerName}". The buyer entered GSTIN: "${enteredGstin}". Read the document content and determine if it is a genuine, valid government-issued trade licence / GST registration / agricultural trading certificate.`,
      },
    ],
    response_format: {
      type: 'text',
      mime_type: 'application/json',
      schema: RESPONSE_SCHEMA,
    },
    store: false,
  });

  const rawText = (interaction.output_text || '').trim();
  if (!rawText) {
    const err = new Error('Document verification model returned an empty response.');
    (err as Error & { statusCode?: number; code?: string }).statusCode = 502;
    (err as Error & { statusCode?: number; code?: string }).code = 'DOC_VERIFIER_EMPTY';
    throw err;
  }

  let parsed: {
    isGovernmentDocument?: boolean;
    isValidTradeOrBusinessLicence?: boolean;
    documentType?: string;
    issuingAuthority?: string;
    licenceNumber?: string;
    extractedGstin?: string;
    gstinMatchesInput?: boolean;
    confidence?: number;
    reason?: string;
  };

  try {
    parsed = JSON.parse(rawText);
  } catch {
    const err = new Error('Could not parse document verification response.');
    (err as Error & { statusCode?: number; code?: string }).statusCode = 502;
    (err as Error & { statusCode?: number; code?: string }).code = 'DOC_VERIFIER_PARSE';
    throw err;
  }

  const isGov = Boolean(parsed.isGovernmentDocument);
  const isValidLicence = Boolean(parsed.isValidTradeOrBusinessLicence);
  const confidence =
    typeof parsed.confidence === 'number' && Number.isFinite(parsed.confidence)
      ? Math.max(0, Math.min(1, parsed.confidence))
      : 0;
  const extractedGstin = normalizeGstin(parsed.extractedGstin || '');
  const expectedGstin = normalizeGstin(enteredGstin || '');

  // Double-check printed GSTIN vs entered GSTIN deterministically if a 15-char GSTIN was read
  const gstinMatches =
    extractedGstin.length === 15 && expectedGstin.length === 15
      ? extractedGstin === expectedGstin
      : parsed.gstinMatchesInput !== false;

  const docType = (parsed.documentType || 'Unrecognized Document').trim();
  const authority = (parsed.issuingAuthority || '').trim();
  const licenceNumber = (parsed.licenceNumber || '').trim();
  const rawReason = (parsed.reason || '').trim();

  if (!isGov || !isValidLicence || confidence < 0.6) {
    return {
      accepted: false,
      isGovernmentDocument: isGov,
      isValidTradeOrBusinessLicence: isValidLicence,
      documentType: docType,
      issuingAuthority: authority,
      licenceNumber,
      extractedGstin,
      gstinMatchesInput: gstinMatches,
      confidence,
      reason: rawReason
        ? `Invalid licence: ${rawReason}`
        : `Invalid licence: Uploaded file (${docType}) is not a valid government-issued trade licence or GST certificate.`,
    };
  }

  if (!gstinMatches) {
    return {
      accepted: false,
      isGovernmentDocument: isGov,
      isValidTradeOrBusinessLicence: isValidLicence,
      documentType: docType,
      issuingAuthority: authority,
      licenceNumber,
      extractedGstin,
      gstinMatchesInput: false,
      confidence,
      reason: `Invalid licence: GSTIN printed on the document (${extractedGstin}) does not match the GSTIN you entered (${expectedGstin}).`,
    };
  }

  return {
    accepted: true,
    isGovernmentDocument: true,
    isValidTradeOrBusinessLicence: true,
    documentType: docType,
    issuingAuthority: authority,
    licenceNumber,
    extractedGstin,
    gstinMatchesInput: true,
    confidence,
    reason: rawReason || `Verified government document: ${docType}.`,
  };
}
