// Automated verification of Admin authorization, protected routes, and CRUD endpoints
const BASE_URL = process.env.BASE_URL ?? "http://localhost:3012";

const PROTECTED_PAGES = [
  "/admin",
  "/admin/profile",
  "/admin/about-me",
  "/admin/education",
  "/admin/certificates",
  "/admin/projects",
  "/admin/experiences",
  "/admin/skills",
  "/admin/languages",
  "/admin/social-links",
  "/admin/messages",
];

const PROTECTED_API_MUTATIONS = [
  { method: "GET", path: "/api/admin/profile" },
  { method: "PUT", path: "/api/admin/profile" },
  { method: "GET", path: "/api/admin/about-me" },
  { method: "PUT", path: "/api/admin/about-me" },
  { method: "GET", path: "/api/admin/education" },
  { method: "POST", path: "/api/admin/education" },
  { method: "PATCH", path: "/api/admin/education/00000000-0000-0000-0000-000000000001" },
  { method: "DELETE", path: "/api/admin/education/00000000-0000-0000-0000-000000000001" },
  { method: "POST", path: "/api/admin/certificates" },
  { method: "POST", path: "/api/admin/projects" },
  { method: "POST", path: "/api/admin/experiences" },
  { method: "POST", path: "/api/admin/skills" },
  { method: "GET", path: "/api/admin/categories" },
  { method: "POST", path: "/api/admin/categories/project" },
  { method: "PATCH", path: "/api/admin/categories/skill/00000000-0000-0000-0000-000000000001" },
  { method: "DELETE", path: "/api/admin/categories/experience/00000000-0000-0000-0000-000000000001" },
  { method: "POST", path: "/api/admin/languages" },
  { method: "POST", path: "/api/admin/social-links" },
  { method: "GET", path: "/api/admin/messages" },
  { method: "PATCH", path: "/api/admin/messages/00000000-0000-0000-0000-000000000001" },
  { method: "DELETE", path: "/api/admin/messages/00000000-0000-0000-0000-000000000001" },
  { method: "POST", path: "/api/admin/upload" },
];

async function run() {
  let failed = false;

  for (const page of PROTECTED_PAGES) {
    const res = await fetch(`${BASE_URL}${page}`, { redirect: "manual" });
    if (res.status === 307 && res.headers.get("location")?.includes("/admin/login")) {
      console.log(`PASS [Page ${page} unauthenticated -> 307 /admin/login]`);
    } else {
      console.error(`FAIL [Page ${page}]: status=${res.status}`);
      failed = true;
    }
  }

  for (const endpoint of PROTECTED_API_MUTATIONS) {
    const res = await fetch(`${BASE_URL}${endpoint.path}`, {
      method: endpoint.method,
      headers: { "Content-Type": "application/json" },
      body: ["POST", "PUT", "PATCH"].includes(endpoint.method)
        ? JSON.stringify({})
        : undefined,
    });
    if (res.status === 401 || res.status === 403 || res.status === 503) {
      console.log(`PASS [${endpoint.method} ${endpoint.path} unauthenticated -> ${res.status}]`);
    } else {
      console.error(`FAIL [${endpoint.method} ${endpoint.path}]: status=${res.status}`);
      failed = true;
    }
  }

  process.exit(failed ? 1 : 0);
}

run();
