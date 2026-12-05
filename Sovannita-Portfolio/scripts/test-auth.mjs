// End-to-end Auth test script against a running Next.js server
// Usage:
//   BASE_URL=http://localhost:3000 ADMIN_TEST_EMAIL=... ADMIN_TEST_PASSWORD=... npm run test:auth

const BASE_URL = process.env.BASE_URL ?? "http://localhost:3000";

async function run() {
  let failed = false;

  // 1. Unauthorized /admin must redirect (307) to /admin/login
  const adminRes = await fetch(`${BASE_URL}/admin`, { redirect: "manual" });
  if (adminRes.status === 307 && adminRes.headers.get("location")?.includes("/admin/login")) {
    console.log("PASS [GET /admin unauthenticated -> 307 /admin/login]");
  } else {
    console.error("FAIL [GET /admin unauthenticated]:", adminRes.status, adminRes.headers.get("location"));
    failed = true;
  }

  // 2. Unauthorized /api/admin/session must return 401 or 503
  const sessionUnauth = await fetch(`${BASE_URL}/api/admin/session`);
  if (sessionUnauth.status === 401 || sessionUnauth.status === 503) {
    console.log(`PASS [GET /api/admin/session unauthenticated -> ${sessionUnauth.status}]`);
  } else {
    console.error("FAIL [GET /api/admin/session unauthenticated]:", sessionUnauth.status);
    failed = true;
  }

  // 3. Expired / tampered cookie on /api/admin/session must be rejected
  const sessionExpired = await fetch(`${BASE_URL}/api/admin/session`, {
    headers: { Cookie: "sb-test-auth-token=expired.invalid.jwt" },
  });
  if (sessionExpired.status === 401 || sessionExpired.status === 503) {
    console.log(`PASS [GET /api/admin/session expired token -> ${sessionExpired.status}]`);
  } else {
    console.error("FAIL [GET /api/admin/session expired token]:", sessionExpired.status);
    failed = true;
  }

  // 4. Logout endpoint returns 200
  const logoutRes = await fetch(`${BASE_URL}/api/auth/logout`, { method: "POST" });
  if (logoutRes.status === 200) {
    console.log("PASS [POST /api/auth/logout -> 200]");
  } else {
    console.error("FAIL [POST /api/auth/logout]:", logoutRes.status);
    failed = true;
  }

  // 5. Optional live credential login test if ADMIN_TEST_EMAIL & ADMIN_TEST_PASSWORD are set
  const email = process.env.ADMIN_TEST_EMAIL;
  const password = process.env.ADMIN_TEST_PASSWORD;
  if (email && password) {
    const loginRes = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    if (loginRes.status === 200) {
      console.log("PASS [POST /api/auth/login valid admin -> 200]");
    } else {
      console.error("FAIL [POST /api/auth/login valid admin]:", loginRes.status);
      failed = true;
    }
  } else {
    console.log("SKIP [Live login test]: set ADMIN_TEST_EMAIL & ADMIN_TEST_PASSWORD to test live Supabase login.");
  }

  process.exit(failed ? 1 : 0);
}

run();
