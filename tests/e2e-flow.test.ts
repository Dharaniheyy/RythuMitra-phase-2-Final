import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { createApp } from '../server/app';
import {
  getVarietiesForCrop,
  getVarietyQualityPricing,
  translateVariety,
} from '../src/data/cropVarieties';

describe('Phase-2 E2E Marketplace Flow, RBAC (R4), Trust (R3), Guidance (R2) & Rate Limiting', () => {
  it('walks through crop listing -> search (<2s) -> fair guidance -> offer -> delivery -> Razorpay sandbox -> rating auto-flag -> 48h dispute -> admin closure & audit log', async () => {
    const { app, store } = createApp({
      persist: false,
      rateLimitMax: 300,
      authRateLimitMax: 100,
    });

    // R4: Verify passwords are stored hashed (not plaintext)
    const seededFarmer = store.state.users.find((u) => u.username === 'ramarao');
    expect(seededFarmer).toBeDefined();
    expect(seededFarmer!.passwordHash).not.toBe('password123');
    expect(seededFarmer!.passwordHash.startsWith('scrypt$')).toBe(true);
    expect(seededFarmer!.passwordHash.split('$')).toHaveLength(3);

    // 1. Login as Farmer & Buyer 2 (unverified) & Main Admin
    const farmerLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'ramarao', password: 'password123', role: 'farmer' });
    expect(farmerLogin.status).toBe(200);
    expect(farmerLogin.body.user.passwordHash).toBeUndefined();
    const farmerToken = farmerLogin.body.token as string;

    const buyerReg = await request(app)
      .post('/api/auth/register')
      .send({
        fullName: 'Deccan Agro Fresh Traders',
        username: 'deccan_buyer',
        email: 'deccan@rythumitra.in',
        phone: '+91 98490 99112',
        password: 'password123',
        role: 'buyer',
        address: {
          houseNumber: '42-B',
          streetName: 'APMC Link Road',
          villageOrTown: 'Balanagar',
          city: 'Hyderabad',
          district: 'Hyderabad',
          state: 'Telangana',
          pinCode: '500037',
        },
      });
    expect(buyerReg.status).toBe(201);
    expect(buyerReg.body.user.passwordHash).toBeUndefined();
    const buyerToken = buyerReg.body.token as string;
    const buyerId = buyerReg.body.user.id as string;

    const mainAdminRejected = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'mainadmin', password: 'password123', role: 'main_admin' });
    expect(mainAdminRejected.status).toBe(400);

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'srinivas_admin', password: 'password123', role: 'market_admin' });
    expect(adminLogin.status).toBe(200);
    const adminToken = adminLogin.body.token as string;

    // 2. R4: RBAC 403 Enforcement & Input Validation 400
    const buyerListingForbidden = await request(app)
      .post('/api/crops')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        cropName: 'Tomatoes',
        quantityKg: 500,
        quality: 'Grade A',
        expectedPricePerKg: 25,
        harvestDate: '2026-12-20',
      });
    expect(buyerListingForbidden.status).toBe(403);

    const farmerAuditForbidden = await request(app)
      .get('/api/audit-logs')
      .set('Authorization', `Bearer ${farmerToken}`);
    expect(farmerAuditForbidden.status).toBe(403);

    const badCropPayload = await request(app)
      .post('/api/crops')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ cropName: 'T', quantityKg: -5 });
    expect(badCropPayload.status).toBe(400);

    // 3. R3: Buyer Phone OTP + GSTIN (mod-36 checksum) + Trade Licence Verification
    const sandboxDisabledRes = await request(app)
      .post('/api/buyers/verify/send-otp')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ phone: '+91 98490 99112' });
    expect(sandboxDisabledRes.status).toBe(503);

    const prevAllowSandbox = process.env.ALLOW_SANDBOX_OTP;
    process.env.ALLOW_SANDBOX_OTP = 'true';
    let sandboxOtp = '';
    try {
      const otpRes = await request(app)
        .post('/api/buyers/verify/send-otp')
        .set('Authorization', `Bearer ${buyerToken}`)
        .send({ phone: '+91 98490 99112' });
      expect(otpRes.status).toBe(200);
      expect(otpRes.body.sandboxOtp).toMatch(/^\d{6}$/);
      sandboxOtp = otpRes.body.sandboxOtp as string;

      const badChecksumRes = await request(app)
        .post('/api/buyers/verify/confirm')
        .set('Authorization', `Bearer ${buyerToken}`)
        .send({
          otp: otpRes.body.sandboxOtp,
          gstin: '36AABCU9603R1ZM',
          tradeLicenceFileName: 'ap_trade_licence_2026.pdf',
        });
      expect(badChecksumRes.status).toBe(400);

      const verifyRes = await request(app)
        .post('/api/buyers/verify/confirm')
        .set('Authorization', `Bearer ${buyerToken}`)
        .send({
          otp: otpRes.body.sandboxOtp,
          gstin: '37AABCU9603R1ZM',
          tradeLicenceFileName: 'ap_trade_licence_2026.pdf',
        });
      expect(verifyRes.status).toBe(200);
      expect(verifyRes.body.user.verification.phoneVerified).toBe(true);
      expect(verifyRes.body.user.verification.tradeLicenceVerified).toBe(true);
    } finally {
      if (prevAllowSandbox === undefined) {
        delete process.env.ALLOW_SANDBOX_OTP;
      } else {
        process.env.ALLOW_SANDBOX_OTP = prevAllowSandbox;
      }
    }

    // 3b. R3: Buyer Email & Password + GSTIN + Trade Licence Verification
    const wrongPwRes = await request(app)
      .post('/api/buyers/verify/confirm')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        email: 'deccan@rythumitra.in',
        password: 'wrong-password',
        gstin: '37AABCU9603R1ZM',
        tradeLicenceFileName: 'ap_trade_licence_2026.pdf',
      });
    expect(wrongPwRes.status).toBe(401);

    const wrongEmailRes = await request(app)
      .post('/api/buyers/verify/confirm')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        email: 'other@example.com',
        password: 'password123',
        gstin: '37AABCU9603R1ZM',
        tradeLicenceFileName: 'ap_trade_licence_2026.pdf',
      });
    expect(wrongEmailRes.status).toBe(400);

    const missingDocRes = await request(app)
      .post('/api/buyers/verify/confirm')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        email: 'deccan@rythumitra.in',
        password: 'password123',
        gstin: '37AABCU9603R1ZM',
        tradeLicenceFileName: 'ap_trade_licence_2026.pdf',
      });
    expect(missingDocRes.status).toBe(400);
    expect(missingDocRes.body.code).toBe('INVALID_LICENCE');
    expect(String(missingDocRes.body.error || '')).toMatch(/invalid licence/i);

    // 4. R1.1: Farmer lists a crop
    const cropRes = await request(app)
      .post('/api/crops')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        cropName: 'Tomatoes',
        quantityKg: 1200,
        quality: 'Grade A',
        expectedPricePerKg: 26,
        harvestDate: '2026-12-19',
      });
    expect(cropRes.status).toBe(201);
    const listedCrop = cropRes.body.crop;

    // 5. NFR1 & R1.2: Buyer searches by crop and distance under 2 seconds
    const narrowSearch = await request(app)
      .get('/api/search?crop=Tomatoes&maxDistanceKm=50')
      .set('Authorization', `Bearer ${buyerToken}`);
    expect(narrowSearch.status).toBe(200);
    expect(narrowSearch.body.results.some((r: { id: string }) => r.id === listedCrop.id)).toBe(false);

    const searchRes = await request(app)
      .get('/api/search?crop=Tomatoes&maxDistanceKm=600')
      .set('Authorization', `Bearer ${buyerToken}`);
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.durationMs).toBeLessThan(2000);
    expect(searchRes.body.results.some((r: { id: string }) => r.id === listedCrop.id)).toBe(true);

    // 6. R2: Fair price guidance returns 5 nearest markets, fair range, 7-day forecast with MAPE, and demand by area
    const guidanceRes = await request(app)
      .get('/api/guidance/mandi?crop=Tomatoes&quality=Grade%20A')
      .set('Authorization', `Bearer ${farmerToken}`);
    expect(guidanceRes.status).toBe(200);
    expect(guidanceRes.body.nearestMarkets.length).toBeLessThanOrEqual(5);
    expect(guidanceRes.body.forecast7Day).toHaveLength(7);
    expect(typeof guidanceRes.body.mapePercent).toBe('number');
    expect(guidanceRes.body.demandByArea.length).toBeGreaterThan(0);

    // 7. R1.2 & R2.2: Buyer makes a low offer -> flagged with lowOfferWarning
    const offerRes = await request(app)
      .post('/api/offers')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        receiverId: listedCrop.farmerId,
        cropName: 'Tomatoes',
        quantityKg: 1000,
        quality: 'Grade A',
        offeredPricePerKg: 7,
        relatedListingId: listedCrop.id,
      });
    expect(offerRes.status).toBe(201);
    expect(offerRes.body.fairness.isBelowFairRange).toBe(true);
    expect(offerRes.body.order.lowOfferWarning).toBe(true);
    const orderId = offerRes.body.order.id as string;

    // 8. R1.3: Order lifecycle Accepted -> Picked Up -> Delivered
    const acceptRes = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ status: 'Accepted' });
    expect(acceptRes.status).toBe(200);
    expect(acceptRes.body.order.status).toBe('Accepted');

    const buyerPickupAttempt = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ status: 'Picked Up' });
    expect(buyerPickupAttempt.status).toBe(403);

    const pickupRes = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ status: 'Picked Up' });
    expect(pickupRes.status).toBe(200);
    expect(pickupRes.body.order.status).toBe('Picked Up');

    const buyerDeliverAttempt = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ status: 'Delivered' });
    expect(buyerDeliverAttempt.status).toBe(403);

    const deliverRes = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ status: 'Delivered' });
    expect(deliverRes.status).toBe(200);
    expect(deliverRes.body.order.status).toBe('Delivered');

    // 9. R1.4: Buyer records Razorpay sandbox payment with receipt
    const payRes = await request(app)
      .post(`/api/orders/${orderId}/pay`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ method: 'UPI (Sandbox)' });
    expect(payRes.status).toBe(200);
    expect(payRes.body.order.status).toBe('Paid');
    expect(payRes.body.receipt.mode).toBe('sandbox');
    expect(payRes.body.receipt.amountInr).toBe(7000);

    // 10. R3.2: Farmer rates buyer 2 stars -> buyer auto-flagged (< 3 stars)
    const rateRes = await request(app)
      .post(`/api/orders/${orderId}/rate`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ stars: 2, comment: 'Delayed weighbridge settlement' });
    expect(rateRes.status).toBe(200);
    expect(rateRes.body.buyer.id).toBe(buyerId);
    expect(rateRes.body.buyer.flaggedLowRating).toBe(true);

    // 11. R3.4: Farmer raises dispute within 48h -> Admin resolves & closes it
    const disputeRes = await request(app)
      .post('/api/disputes')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        orderId,
        reason: 'Weight discrepancy',
        description: 'Weighbridge slip showed 25 kg short',
      });
    expect(disputeRes.status).toBe(201);
    expect(disputeRes.body.dispute.status).toBe('Open');
    const disputeId = disputeRes.body.dispute.id as string;

    const resolveRes = await request(app)
      .patch(`/api/disputes/${disputeId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ status: 'Closed', resolutionNote: 'Verified slip and refunded balance.' });
    expect(resolveRes.status).toBe(200);
    expect(resolveRes.body.dispute.status).toBe('Closed');

    // 12. R4.4: Admin inspects audit log entries and verifies no sensitive fields leaked
    const auditRes = await request(app)
      .get('/api/audit-logs')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(auditRes.status).toBe(200);
    expect(auditRes.body.auditLogs.length).toBeGreaterThan(5);
    const serialized = JSON.stringify(auditRes.body.auditLogs);
    expect(serialized).not.toContain('password123');
    expect(serialized).not.toContain(sandboxOtp);
  });

  it('enforces HTTP 429 rate limiting cleanly without crashing', async () => {
    const { app } = createApp({
      persist: false,
      rateLimitMax: 50,
      authRateLimitMax: 3,
    });

    const r1 = await request(app).get('/api/rate-limit-probe');
    const r2 = await request(app).get('/api/rate-limit-probe');
    const r3 = await request(app).get('/api/rate-limit-probe');
    const r4 = await request(app).get('/api/rate-limit-probe');

    expect(r1.status).toBe(200);
    expect(r2.status).toBe(200);
    expect(r3.status).toBe(200);
    expect(r4.status).toBe(429);
    expect(r4.body.code).toBe('RATE_LIMITED');
  });

  it('supports bootstrap, buyer requirements lifecycle, market admin yard & price updates, order chat, and profile updates', async () => {
    const { app } = createApp({
      persist: false,
      rateLimitMax: 300,
      authRateLimitMax: 100,
    });

    const health = await request(app).get('/api/health');
    expect(health.status).toBe(200);
    expect(health.body.ok).toBe(true);

    const farmerLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'ramarao', password: 'password123', role: 'farmer' });
    const farmerToken = farmerLogin.body.token as string;

    const buyerLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'harish_buyer', password: 'password123', role: 'buyer' });
    const buyerToken = buyerLogin.body.token as string;

    const adminLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'srinivas_admin', password: 'password123', role: 'market_admin' });
    const adminToken = adminLogin.body.token as string;

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${farmerToken}`);
    expect(meRes.status).toBe(200);

    const bootstrapRes = await request(app)
      .get('/api/bootstrap')
      .set('Authorization', `Bearer ${farmerToken}`);
    expect(bootstrapRes.status).toBe(200);
    expect(bootstrapRes.body.markets.length).toBeGreaterThan(0);

    const reqCreate = await request(app)
      .post('/api/requirements')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        cropName: 'Onions',
        requiredQuantityKg: 800,
        requiredQuality: 'Grade A',
        expectedPricePerKg: 32,
        deliveryDate: '2026-12-25',
      });
    expect(reqCreate.status).toBe(201);
    const reqId = reqCreate.body.requirement.id as string;

    const offerRes = await request(app)
      .post('/api/offers')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        receiverId: buyerLogin.body.user.id,
        cropName: 'Onions',
        quantityKg: 800,
        quality: 'Grade A',
        offeredPricePerKg: 31,
      });
    expect(offerRes.status).toBe(201);
    const orderId = offerRes.body.order.id as string;

    const chatRes = await request(app)
      .post(`/api/orders/${orderId}/messages`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ text: 'Ready for morning dispatch at farm gate.' });
    expect(chatRes.status).toBe(201);

    const disputesRes = await request(app)
      .get('/api/disputes')
      .set('Authorization', `Bearer ${farmerToken}`);
    expect(disputesRes.status).toBe(200);

    const marketCreate = await request(app)
      .post('/api/markets')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        marketName: 'Tenali Veg Yard',
        marketLocation: 'Tenali Main Road',
        city: 'Tenali',
        district: 'Guntur',
        state: 'Andhra Pradesh',
        pinCode: '522201',
      });
    expect(marketCreate.status).toBe(201);
    const newMarketId = marketCreate.body.market.id as string;

    const priceUpdate = await request(app)
      .post(`/api/markets/${newMarketId}/prices`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        cropName: 'Tomatoes',
        pricePerKg: 29,
        unit: 'per kg',
        marketFeePercent: 1.0,
      });
    expect(priceUpdate.status).toBe(200);

    const approvalRes = await request(app)
      .patch('/api/admin/market-admins/usr-mktadmin-2/approval')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ approved: true });
    expect(approvalRes.status).toBe(200);
    expect(approvalRes.body.user.approved).toBe(true);

    const profileRes = await request(app)
      .put('/api/users/me')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        fullName: farmerLogin.body.user.fullName,
        email: farmerLogin.body.user.email,
        phone: farmerLogin.body.user.phone,
        address: farmerLogin.body.user.address,
      });
    expect(profileRes.status).toBe(200);

    const reqDel = await request(app)
      .delete(`/api/requirements/${reqId}`)
      .set('Authorization', `Bearer ${buyerToken}`);
    expect(reqDel.status).toBe(200);
  });

  it('protects POST /api/tts with auth, validates multilingual payloads (en/te/hi), and fails cleanly when key missing', async () => {
    const { app } = createApp({
      persist: false,
      rateLimitMax: 100,
      authRateLimitMax: 50,
    });

    const unauth = await request(app)
      .post('/api/tts')
      .send({ text: 'Hello', lang: 'en' });
    expect(unauth.status).toBe(401);

    const farmerLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'ramarao', password: 'password123', role: 'farmer' });
    expect(farmerLogin.status).toBe(200);
    const token = farmerLogin.body.token as string;

    const badLang = await request(app)
      .post('/api/tts')
      .set('Authorization', `Bearer ${token}`)
      .send({ text: 'Hello', lang: 'fr' });
    expect(badLang.status).toBe(400);

    const emptyText = await request(app)
      .post('/api/tts')
      .set('Authorization', `Bearer ${token}`)
      .send({ text: '   ', lang: 'te' });
    expect(emptyText.status).toBe(400);

    const prevKey = process.env.GEMINI_API_KEY;
    delete process.env.GEMINI_API_KEY;
    try {
      const missingKey = await request(app)
        .post('/api/tts')
        .set('Authorization', `Bearer ${token}`)
        .send({ text: 'నమస్కారం రైతుమిత్ర', lang: 'te' });
      expect(missingKey.status).toBe(503);
      expect(missingKey.body.code).toBe('TTS_UNAVAILABLE');
    } finally {
      if (prevKey !== undefined) {
        process.env.GEMINI_API_KEY = prevKey;
      }
    }
  });

  it('supports crop variety catalog, enforces lower prices for Grade B/C, lets buyers pay advance on accepted orders (deducted at final pay), and lets buyers cancel accepted orders', async () => {
    const { app } = createApp({
      persist: false,
      rateLimitMax: 200,
      authRateLimitMax: 100,
    });

    // Variety catalog check
    const paddyVars = getVarietiesForCrop('Paddy (BPT-5204)');
    expect(paddyVars.some((v) => v.varietyEn === 'Basmati Rice')).toBe(true);
    expect(paddyVars.some((v) => v.varietyEn === 'Sona Masoori')).toBe(true);
    expect(translateVariety('Basmati Rice', 'te')).toBe('బాస్మతి బియ్యం');
    expect(translateVariety('Sona Masoori', 'hi')).toBe('सोना मसूरी');

    const gradeAPricing = getVarietyQualityPricing('Paddy (BPT-5204)', 'Basmati Rice', 'Grade A');
    const gradeBPricing = getVarietyQualityPricing('Paddy (BPT-5204)', 'Basmati Rice', 'Grade B');
    const gradeCPricing = getVarietyQualityPricing('Paddy (BPT-5204)', 'Basmati Rice', 'Grade C');
    expect(gradeBPricing.requiresDecrease).toBe(true);
    expect(gradeCPricing.requiresDecrease).toBe(true);
    expect(gradeBPricing.maxAllowedPricePerKg).toBeLessThan(gradeAPricing.benchmarkGradeAPerKg);
    expect(gradeCPricing.maxAllowedPricePerKg).toBeLessThan(gradeBPricing.maxAllowedPricePerKg);

    // Login farmer & buyer
    const farmerLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'ramarao', password: 'password123', role: 'farmer' });
    const farmerToken = farmerLogin.body.token as string;
    const farmerId = farmerLogin.body.user.id as string;

    const buyerLogin = await request(app)
      .post('/api/auth/login')
      .send({ identifier: 'harish_buyer', password: 'password123', role: 'buyer' });
    const buyerToken = buyerLogin.body.token as string;

    // 1. Overpriced Grade C Basmati Paddy should be REJECTED (400)
    const overpriced = await request(app)
      .post('/api/crops')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        cropName: 'Paddy (BPT-5204)',
        variety: 'Basmati Rice',
        quantityKg: 500,
        quality: 'Grade C',
        expectedPricePerKg: 99,
        harvestDate: '2026-12-20',
      });
    expect(overpriced.status).toBe(400);
    expect(overpriced.body.code).toBe('QUALITY_PRICE_CAP_EXCEEDED');
    const fairLowPrice = overpriced.body.qualityPricing.recommendedPricePerKg as number;

    // 2. Decreased fair price for Grade C should be ACCEPTED (201)
    const validCrop = await request(app)
      .post('/api/crops')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        cropName: 'Paddy (BPT-5204)',
        variety: 'Basmati Rice',
        quantityKg: 500,
        quality: 'Grade C',
        expectedPricePerKg: fairLowPrice,
        harvestDate: '2026-12-20',
      });
    expect(validCrop.status).toBe(201);
    expect(validCrop.body.crop.variety).toBe('Basmati Rice');

    // 3. Buyer creates order -> Farmer accepts -> Buyer pays 25% advance -> Delivered -> Final pay deducts advance
    const offerRes = await request(app)
      .post('/api/offers')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        receiverId: farmerId,
        cropName: 'Paddy (BPT-5204)',
        variety: 'Sona Masoori',
        quantityKg: 1000,
        quality: 'Grade A',
        offeredPricePerKg: 40,
      });
    expect(offerRes.status).toBe(201);
    expect(offerRes.body.order.variety).toBe('Sona Masoori');
    const orderId = offerRes.body.order.id as string;

    // Cannot pay advance before accepted
    const earlyAdv = await request(app)
      .post(`/api/orders/${orderId}/pay-advance`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ method: 'UPI (Sandbox)', advancePercent: 25 });
    expect(earlyAdv.status).toBe(400);

    // Farmer accepts
    const acceptRes = await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ status: 'Accepted' });
    expect(acceptRes.status).toBe(200);

    // Buyer pays 25% advance (₹10,000 of ₹40,000)
    const advRes = await request(app)
      .post(`/api/orders/${orderId}/pay-advance`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ method: 'UPI (Sandbox)', advancePercent: 25 });
    expect(advRes.status).toBe(200);
    expect(advRes.body.advanceReceipt.amountInr).toBe(10000);
    expect(advRes.body.advanceReceipt.type).toBe('advance');

    // Duplicate advance rejected
    const dupAdv = await request(app)
      .post(`/api/orders/${orderId}/pay-advance`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ method: 'UPI (Sandbox)', advancePercent: 25 });
    expect(dupAdv.status).toBe(400);

    // Progress to Picked Up -> Delivered -> Final Pay (should charge remaining ₹30,000)
    await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ status: 'Picked Up' });
    await request(app)
      .patch(`/api/orders/${orderId}/status`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ status: 'Delivered' });

    const finalPay = await request(app)
      .post(`/api/orders/${orderId}/pay`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ method: 'NetBanking (Sandbox)' });
    expect(finalPay.status).toBe(200);
    expect(finalPay.body.receipt.totalOrderAmountInr).toBe(40000);
    expect(finalPay.body.receipt.advanceDeductedInr).toBe(10000);
    expect(finalPay.body.receipt.amountInr).toBe(30000);

    // 4. Buyer can cancel an Accepted order (with advance refund note if advance paid)
    const offer2 = await request(app)
      .post('/api/offers')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        receiverId: farmerId,
        cropName: 'Tomatoes',
        variety: 'Desi / Naatu',
        quantityKg: 200,
        quality: 'Grade A',
        offeredPricePerKg: 25,
      });
    const order2Id = offer2.body.order.id as string;
    await request(app)
      .patch(`/api/orders/${order2Id}/status`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ status: 'Accepted' });
    await request(app)
      .post(`/api/orders/${order2Id}/pay-advance`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ method: 'UPI (Sandbox)', advancePercent: 20 });

    const cancelRes = await request(app)
      .patch(`/api/orders/${order2Id}/status`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ status: 'Cancelled' });
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.order.status).toBe('Cancelled');
    const lastMsg = cancelRes.body.order.messages[cancelRes.body.order.messages.length - 1].text;
    expect(lastMsg).toContain('refund review');

    // 5. Expanded crops & varieties + custom varieties in both roles
    expect(getVarietiesForCrop('Mango').some((v) => v.varietyEn === 'Banganapalli (Benishan)')).toBe(true);
    expect(getVarietiesForCrop('Banana').some((v) => v.varietyEn === 'Grand Naine (G-9)')).toBe(true);
    expect(getVarietiesForCrop('Black Gram').some((v) => v.varietyEn === 'LBG-752')).toBe(true);
    expect(getVarietiesForCrop('Paddy (BPT-5204)').some((v) => v.varietyEn === 'RNR-15048 (Telangana Sona)')).toBe(true);

    const customFarmerCrop = await request(app)
      .post('/api/crops')
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({
        cropName: 'Mango',
        variety: 'Kothapalli Kobbari',
        quantityKg: 300,
        quality: 'Grade A',
        expectedPricePerKg: 70,
        harvestDate: '2026-12-22',
      });
    expect(customFarmerCrop.status).toBe(201);
    expect(customFarmerCrop.body.crop.variety).toBe('Kothapalli Kobbari');

    const customBuyerReq = await request(app)
      .post('/api/requirements')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        cropName: 'Banana',
        variety: 'Pacha Arati Special',
        requiredQuantityKg: 400,
        requiredQuality: 'Grade A',
        expectedPricePerKg: 32,
        deliveryDate: '2026-12-24',
      });
    expect(customBuyerReq.status).toBe(201);
    expect(customBuyerReq.body.requirement.variety).toBe('Pacha Arati Special');

    // 6. Buyer can also pay advance when order is already in "Picked Up" status
    const offer3 = await request(app)
      .post('/api/offers')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        receiverId: farmerId,
        cropName: 'Banana',
        variety: 'Grand Naine (G-9)',
        quantityKg: 500,
        quality: 'Grade A',
        offeredPricePerKg: 30,
      });
    const order3Id = offer3.body.order.id as string;
    await request(app)
      .patch(`/api/orders/${order3Id}/status`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ status: 'Accepted' });
    await request(app)
      .patch(`/api/orders/${order3Id}/status`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ status: 'Picked Up' });

    const advPickedUp = await request(app)
      .post(`/api/orders/${order3Id}/pay-advance`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ method: 'Card (Sandbox)', advancePercent: 30 });
    expect(advPickedUp.status).toBe(200);
    expect(advPickedUp.body.advanceReceipt.amountInr).toBe(4500);

    await request(app)
      .patch(`/api/orders/${order3Id}/status`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ status: 'Delivered' });
    const finalPickedUp = await request(app)
      .post(`/api/orders/${order3Id}/pay`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ method: 'UPI (Sandbox)' });
    expect(finalPickedUp.status).toBe(200);
    expect(finalPickedUp.body.receipt.advanceDeductedInr).toBe(4500);
    expect(finalPickedUp.body.receipt.amountInr).toBe(10500);

    // Paid order must NOT allow cancellation
    const cancelPaid = await request(app)
      .patch(`/api/orders/${order3Id}/status`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ status: 'Cancelled' });
    expect(cancelPaid.status).toBe(400);

    // 7. Orders in Picked Up and Delivered statuses CAN be cancelled before payment
    const offerPickupCancel = await request(app)
      .post('/api/offers')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        receiverId: farmerId,
        cropName: 'Tomatoes',
        variety: 'Local',
        quantityKg: 200,
        quality: 'Grade A',
        offeredPricePerKg: 16,
      });
    const pickupOrderId = offerPickupCancel.body.order.id as string;
    await request(app)
      .patch(`/api/orders/${pickupOrderId}/status`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ status: 'Accepted' });
    await request(app)
      .patch(`/api/orders/${pickupOrderId}/status`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ status: 'Picked Up' });
    const cancelAtPickup = await request(app)
      .patch(`/api/orders/${pickupOrderId}/status`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ status: 'Cancelled' });
    expect(cancelAtPickup.status).toBe(200);
    expect(cancelAtPickup.body.order.status).toBe('Cancelled');

    const offerDeliveredCancel = await request(app)
      .post('/api/offers')
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({
        receiverId: farmerId,
        cropName: 'Cotton',
        variety: 'Bramha',
        quantityKg: 100,
        quality: 'Grade A',
        offeredPricePerKg: 82,
      });
    const deliveredOrderId = offerDeliveredCancel.body.order.id as string;
    await request(app)
      .patch(`/api/orders/${deliveredOrderId}/status`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ status: 'Accepted' });
    await request(app)
      .patch(`/api/orders/${deliveredOrderId}/status`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ status: 'Picked Up' });
    await request(app)
      .patch(`/api/orders/${deliveredOrderId}/status`)
      .set('Authorization', `Bearer ${farmerToken}`)
      .send({ status: 'Delivered' });
    const cancelAtDelivered = await request(app)
      .patch(`/api/orders/${deliveredOrderId}/status`)
      .set('Authorization', `Bearer ${buyerToken}`)
      .send({ status: 'Cancelled' });
    expect(cancelAtDelivered.status).toBe(200);
    expect(cancelAtDelivered.body.order.status).toBe('Cancelled');
  });
});


