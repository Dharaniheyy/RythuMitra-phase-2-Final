#!/usr/bin/env node
/**
 * RythuMitra Performance Check Script (NFR-1: Search < 2 seconds)
 * Measures latency against a running RythuMitra server (default http://localhost:3000)
 * or starts an isolated Express app if --embedded is passed.
 */
const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

async function main() {
  console.log(`Checking search & guidance latency against ${BASE_URL}...`);
  const loginResp = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ identifier: 'harish_buyer', password: 'password123', role: 'buyer' }),
  });

  if (!loginResp.ok) {
    throw new Error(`Login failed with HTTP ${loginResp.status}`);
  }
  const { token } = await loginResp.json();
  const headers = { Authorization: `Bearer ${token}` };

  const queries = [
    '/api/search?crop=Tomatoes&maxDistanceKm=300',
    '/api/search?crop=Onions&quality=Grade%20A',
    '/api/guidance/mandi?crop=Tomatoes&quality=Grade%20A',
  ];

  let allUnder2s = true;
  for (const path of queries) {
    const t0 = performance.now();
    const res = await fetch(`${BASE_URL}${path}`, { headers });
    const elapsedMs = +(performance.now() - t0).toFixed(2);
    if (!res.ok) {
      throw new Error(`Request ${path} failed with HTTP ${res.status}`);
    }
    const body = await res.json();
    const pass = elapsedMs < 2000;
    if (!pass) allUnder2s = false;
    console.log(
      `${pass ? 'PASS' : 'FAIL'} ${path} -> HTTP ${res.status} in ${elapsedMs} ms (server: ${
        body.durationMs ?? '-'
      } ms)`
    );
  }

  if (!allUnder2s) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('Performance check error:', err.message);
  process.exitCode = 1;
});
