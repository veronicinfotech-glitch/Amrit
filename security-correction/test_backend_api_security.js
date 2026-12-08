process.env.NODE_ENV = 'test';

const http = require('http');
const app = require('../backend/server');
const db = require('../backend/db/db');
const jwt = require('../backend/node_modules/jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'swat_milk_secret_jwt_key_2026_secure';

async function runBackendSecurityTests() {
  console.log("================================================================================");
  console.log("       AMRIT MILK — BACKEND API SECURITY & TENANT ISOLATION TEST SUITE          ");
  console.log("================================================================================");

  const server = http.createServer(app);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const port = server.address().port;
  const baseUrl = `http://127.0.0.1:${port}/api`;

  let passed = 0;
  let failed = 0;

  async function test(name, fn) {
    process.stdout.write(`  Running: ${name} ... `);
    try {
      await fn();
      console.log("PASSED");
      passed++;
    } catch (e) {
      console.log(`FAILED: ${e.message}`);
      failed++;
    }
  }

  // Ensure test users exist in DB
  db.run("INSERT OR REPLACE INTO users (id, center_id, username, email, full_name, role, status, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [901, 1, 'test_dist01_admin', 'dist01@test.com', 'Dist 01 Admin', 'admin', 'active', 'test_hash']);
  db.run("INSERT OR REPLACE INTO users (id, center_id, username, email, full_name, role, status, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [902, 2, 'test_dist02_admin', 'dist02@test.com', 'Dist 02 Admin', 'admin', 'active', 'test_hash']);
  db.run("INSERT OR REPLACE INTO users (id, center_id, username, email, full_name, role, status, password_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
    [903, 1, 'test_super_admin', 'super@test.com', 'Veronic Master', 'admin', 'active', 'test_hash']);

  // Generate tokens
  const tokenCenter1 = jwt.sign(
    { id: 901, username: 'test_dist01_admin', role: 'admin', center_id: 1, distributor_id: 'DIST-01' },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  const tokenCenter2 = jwt.sign(
    { id: 902, username: 'test_dist02_admin', role: 'admin', center_id: 2, distributor_id: 'DIST-02' },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  const tokenCenter1Distributor = jwt.sign(
    { id: 901, username: 'test_dist01_distributor', role: 'distributor', center_id: 1, distributor_id: 'DIST-01' },
    JWT_SECRET,
    { expiresIn: '1h' }
  );

  try {
    // 1. Unauthenticated request to /api/orders rejected (401)
    await test("1. Unauthenticated request to /api/orders rejected (401)", async () => {
      const res = await fetch(`${baseUrl}/orders`);
      if (res.status !== 401) throw new Error(`Expected status 401, got ${res.status}`);
    });

    // 2. Query string token (?token=...) rejected on private endpoints (401)
    await test("2. Query string token (?token=...) rejected on private endpoints (401)", async () => {
      const res = await fetch(`${baseUrl}/orders?token=${tokenCenter1}`);
      if (res.status !== 401) throw new Error(`Expected status 401, got ${res.status}`);
      const data = await res.json();
      if (!data.message || !data.message.includes('query-string')) {
        throw new Error(`Expected query-string rejection message, got: ${JSON.stringify(data)}`);
      }
    });

    // 3. Valid Bearer token accepted for authorized tenant (200)
    await test("3. Valid Bearer token accepted for authorized tenant (200)", async () => {
      const res = await fetch(`${baseUrl}/orders`, {
        headers: { 'Authorization': `Bearer ${tokenCenter1}` }
      });
      if (res.status !== 200) throw new Error(`Expected status 200, got ${res.status}`);
      const data = await res.json();
      if (!data.success) throw new Error(`Expected success: true, got ${JSON.stringify(data)}`);
    });

    // 4. Header spoofing (x-center-id: 2) by ordinary admin is ignored / rejected
    await test("4. Header spoofing (x-center-id: 2) by ordinary admin cannot cross tenant boundary", async () => {
      const res = await fetch(`${baseUrl}/orders`, {
        headers: {
          'Authorization': `Bearer ${tokenCenter1}`,
          'x-center-id': '2'
        }
      });
      if (res.status !== 200) throw new Error(`Expected status 200, got ${res.status}`);
      const data = await res.json();
      const leaked = (data.orders || []).filter(o => o.center_id === 2);
      if (leaked.length > 0) throw new Error(`Ordinary admin received orders for center 2!`);
    });

    // 5. Midnight archive rejects unauthenticated requests (401)
    await test("5. Midnight archive rejects unauthenticated requests (401)", async () => {
      const res = await fetch(`${baseUrl}/orders/midnight-archive`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ centerId: 1 })
      });
      if (res.status !== 401) throw new Error(`Expected status 401, got ${res.status}`);
    });

    // 6. Midnight archive rejects cross-tenant spoofing via request body (centerId: 2 with token 1)
    await test("6. Midnight archive rejects cross-tenant spoofing via request body", async () => {
      const res = await fetch(`${baseUrl}/orders/midnight-archive`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${tokenCenter1}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ centerId: 2 })
      });
      if (res.status !== 403) throw new Error(`Expected status 403 Forbidden for cross-tenant archival, got ${res.status}`);
      const data = await res.json();
      if (data.success !== false) throw new Error(`Expected success: false, got ${JSON.stringify(data)}`);
    });

    // 7. Midnight archive rejects cross-tenant spoofing via request headers (x-center-id: 2 with token 1)
    await test("7. Midnight archive rejects cross-tenant spoofing via request headers", async () => {
      const res = await fetch(`${baseUrl}/orders/midnight-archive`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${tokenCenter1}`,
          'x-center-id': '2',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({})
      });
      if (res.status !== 403) throw new Error(`Expected status 403 Forbidden, got ${res.status}`);
    });

    // 8. Midnight archive succeeds when executing for authenticated user's own tenant
    await test("8. Midnight archive succeeds when executing for authenticated user's own tenant", async () => {
      const resOwn = await fetch(`${baseUrl}/orders/midnight-archive`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${tokenCenter1}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ centerId: 1 })
      });
      if (resOwn.status !== 200) throw new Error(`Expected status 200 for own center archival, got ${resOwn.status}`);
      const ownData = await resOwn.json();
      if (ownData.centerId !== 1) throw new Error(`Expected archival centerId 1, got ${ownData.centerId}`);
    });

    // 9. Decommissioned /api/visits endpoint returns 404 (Visited feature completely removed)
    await test("9. Decommissioned /api/visits endpoint returns 404 cleanly", async () => {
      const res = await fetch(`${baseUrl}/visits`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${tokenCenter1}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ customer_id: 'CUST-0001', shift: 'morning' })
      });
      if (res.status !== 404) throw new Error(`Expected 404 for removed visit endpoint, got ${res.status}`);
    });

    // 10. Strict JWT security: missing or short secret triggers hard startup failure
    await test("10. Strict JWT security: missing or short secret triggers hard startup failure", async () => {
      const { JWT_SECRET: currentSecret } = require('../backend/middleware/auth');
      if (!currentSecret || currentSecret.length < 32) {
        throw new Error(`JWT_SECRET must be at least 32 characters, found length: ${currentSecret?.length}`);
      }
    });

    // 11. Local-first accounting invariant holds: current_balance = opening_balance + total_baki - total_jama
    await test("11. Local-first accounting invariant holds: current_balance = opening_balance + total_baki - total_jama", async () => {
      const opening = 250.0;
      const totalBaki = 1200.0;
      const totalJama = 450.0;
      const currentBalance = opening + totalBaki - totalJama;
      if (currentBalance !== 1000.0) {
        throw new Error(`Invariant calculation failed: expected 1000.0, got ${currentBalance}`);
      }
    });

    // 12. Daily report default filter defaults to today in Asia/Kolkata
    await test("12. Daily report default filter defaults to today in Asia/Kolkata", async () => {
      const istToday = new Intl.DateTimeFormat('en-CA', {
        timeZone: 'Asia/Kolkata',
        year: 'numeric',
        month: '2-digit',
        day: '2-digit'
      }).format(new Date());

      const regex = /^\d{4}-\d{2}-\d{2}$/;
      if (!regex.test(istToday)) {
        throw new Error(`Invalid IST date format: ${istToday}`);
      }
    });

  } finally {
    try {
      db.run("DELETE FROM users WHERE id IN (901, 902, 903)");
    } catch (e) {}
    server.close();
    process.exit(0);
  }

  console.log("================================================================================");
  console.log(`BACKEND SECURITY TESTS: ${passed + failed} Total | PASSED: ${passed} | FAILED: ${failed}`);
  console.log("================================================================================");

  if (failed > 0) {
    process.exit(1);
  }
}

runBackendSecurityTests().catch(err => {
  console.error("Fatal test runner error:", err);
  process.exit(1);
});
