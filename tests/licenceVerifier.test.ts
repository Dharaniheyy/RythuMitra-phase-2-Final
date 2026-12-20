import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const createMock = vi.fn();

vi.mock('@google/genai', () => ({
  GoogleGenAI: class MockGoogleGenAI {
    interactions = {
      create: createMock,
    };
    constructor(_opts: unknown) {}
  },
}));

import { verifyGovernmentLicenceDocument } from '../server/licenceVerifier';

const SAMPLE_BASE64 = 'A'.repeat(160);

describe('verifyGovernmentLicenceDocument', () => {
  const originalKey = process.env.GEMINI_API_KEY;

  beforeEach(() => {
    createMock.mockReset();
    process.env.GEMINI_API_KEY = 'test-key-123';
  });

  afterEach(() => {
    if (originalKey === undefined) {
      delete process.env.GEMINI_API_KEY;
    } else {
      process.env.GEMINI_API_KEY = originalKey;
    }
  });

  it('rejects empty or corrupted base64 immediately without calling model', async () => {
    const res = await verifyGovernmentLicenceDocument({
      fileName: 'blank.pdf',
      mimeType: 'application/pdf',
      base64Data: 'data:application/pdf;base64,short',
      enteredGstin: '37AABCU9603R1ZM',
      buyerName: 'Deccan Agro',
    });
    expect(res.accepted).toBe(false);
    expect(res.reason).toMatch(/invalid licence/i);
    expect(createMock).not.toHaveBeenCalled();
  });

  it('throws 503 DOC_VERIFIER_UNAVAILABLE when GEMINI_API_KEY is missing', async () => {
    delete process.env.GEMINI_API_KEY;
    await expect(
      verifyGovernmentLicenceDocument({
        fileName: 'licence.pdf',
        mimeType: 'application/pdf',
        base64Data: SAMPLE_BASE64,
        enteredGstin: '37AABCU9603R1ZM',
        buyerName: 'Deccan Agro',
      })
    ).rejects.toMatchObject({
      statusCode: 503,
      code: 'DOC_VERIFIER_UNAVAILABLE',
    });
  });

  it('accepts a genuine government GST registration certificate with matching GSTIN', async () => {
    createMock.mockResolvedValueOnce({
      output_text: JSON.stringify({
        isGovernmentDocument: true,
        isValidTradeOrBusinessLicence: true,
        documentType: 'GST Registration Certificate (REG-06)',
        issuingAuthority: 'Government of India / GST Council',
        licenceNumber: '37AABCU9603R1ZM',
        extractedGstin: '37aabcu9603r1zm',
        gstinMatchesInput: true,
        confidence: 0.96,
        reason: 'Valid GST REG-06 certificate issued by Government of India.',
      }),
    });

    const res = await verifyGovernmentLicenceDocument({
      fileName: 'gst.pdf',
      mimeType: 'application/pdf',
      base64Data: `data:application/pdf;base64,${SAMPLE_BASE64}`,
      enteredGstin: '37AABCU9603R1ZM',
      buyerName: 'Deccan Agro',
    });

    expect(res.accepted).toBe(true);
    expect(res.documentType).toBe('GST Registration Certificate (REG-06)');
    expect(res.issuingAuthority).toContain('Government of India');
    expect(res.extractedGstin).toBe('37AABCU9603R1ZM');
    expect(createMock).toHaveBeenCalledTimes(1);
    const callArg = createMock.mock.calls[0][0];
    expect(callArg.input[0].type).toBe('document');
  });

  it('rejects non-government documents or low-confidence scans with Invalid licence message', async () => {
    createMock.mockResolvedValueOnce({
      output_text: JSON.stringify({
        isGovernmentDocument: false,
        isValidTradeOrBusinessLicence: false,
        documentType: 'Personal Photo',
        issuingAuthority: '',
        licenceNumber: '',
        extractedGstin: '',
        gstinMatchesInput: true,
        confidence: 0.12,
        reason: 'Uploaded image is a casual photo, not a government trade licence.',
      }),
    });

    const res = await verifyGovernmentLicenceDocument({
      fileName: 'photo.jpg',
      mimeType: 'image/jpeg',
      base64Data: SAMPLE_BASE64,
      enteredGstin: '37AABCU9603R1ZM',
      buyerName: 'Deccan Agro',
    });

    expect(res.accepted).toBe(false);
    expect(res.reason).toMatch(/^Invalid licence:/);
    const callArg = createMock.mock.calls[0][0];
    expect(callArg.input[0].type).toBe('image');
  });

  it('rejects when printed GSTIN on document does not match entered GSTIN', async () => {
    createMock.mockResolvedValueOnce({
      output_text: JSON.stringify({
        isGovernmentDocument: true,
        isValidTradeOrBusinessLicence: true,
        documentType: 'GST Registration Certificate',
        issuingAuthority: 'GST Council',
        licenceNumber: '29ABCDE1234F1Z5',
        extractedGstin: '29ABCDE1234F1Z5',
        gstinMatchesInput: false,
        confidence: 0.94,
        reason: 'GSTIN mismatch.',
      }),
    });

    const res = await verifyGovernmentLicenceDocument({
      fileName: 'gst_other.png',
      mimeType: 'image/png',
      base64Data: SAMPLE_BASE64,
      enteredGstin: '37AABCU9603R1ZM',
      buyerName: 'Deccan Agro',
    });

    expect(res.accepted).toBe(false);
    expect(res.gstinMatchesInput).toBe(false);
    expect(res.reason).toContain('Invalid licence: GSTIN printed on the document');
  });

  it('throws 502 on empty or non-JSON model responses', async () => {
    createMock.mockResolvedValueOnce({ output_text: '' });
    await expect(
      verifyGovernmentLicenceDocument({
        fileName: 'doc.webp',
        mimeType: 'image/webp',
        base64Data: SAMPLE_BASE64,
        enteredGstin: '37AABCU9603R1ZM',
        buyerName: 'Deccan Agro',
      })
    ).rejects.toMatchObject({ statusCode: 502, code: 'DOC_VERIFIER_EMPTY' });

    createMock.mockResolvedValueOnce({ output_text: 'not-valid-json' });
    await expect(
      verifyGovernmentLicenceDocument({
        fileName: 'doc.webp',
        mimeType: 'image/webp',
        base64Data: SAMPLE_BASE64,
        enteredGstin: '37AABCU9603R1ZM',
        buyerName: 'Deccan Agro',
      })
    ).rejects.toMatchObject({ statusCode: 502, code: 'DOC_VERIFIER_PARSE' });
  });
});
