import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

function loadEnvLocal() {
  const envPath = path.resolve(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, "utf8");
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex === -1) continue;
    const key = trimmed.slice(0, eqIndex).trim();
    const val = trimmed.slice(eqIndex + 1).trim();
    if (!process.env[key]) {
      process.env[key] = val;
    }
  }
}

loadEnvLocal();

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const configuredAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const anonKey =
  configuredAnonKey &&
  !configuredAnonKey.includes("your-supabase-anon-key")
    ? configuredAnonKey
    : publishableKey;

if (
  !url ||
  !anonKey ||
  url.includes("your-project-ref") ||
  anonKey.includes("your-supabase-anon-key") ||
  anonKey.includes("your-supabase-publishable-key")
) {
  console.log(
    "SKIP: Set NEXT_PUBLIC_SUPABASE_URL and either NEXT_PUBLIC_SUPABASE_ANON_KEY or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in .env.local."
  );
  process.exit(0);
}

const supabase = createClient(url, anonKey);

const publicTables = [
  "profiles",
  "education",
  "certificates",
  "project_categories",
  "projects",
  "technologies",
  "project_technologies",
  "experience_categories",
  "experiences",
  "skill_categories",
  "skills",
  "languages",
  "social_links",
];

async function run() {
  let failed = false;

  for (const table of publicTables) {
    const { data, error } = await supabase.from(table).select("*").limit(3);
    if (error) {
      console.error(`FAIL [SELECT ${table}]:`, error.message);
      failed = true;
    } else {
      console.log(`PASS [SELECT ${table}]: ${data.length} row(s)`);
    }
  }

  // Verify RLS blocks public SELECT on contact_messages
  const { data: leakedMessages, error: msgSelectError } = await supabase
    .from("contact_messages")
    .select("id")
    .limit(1);

  if (msgSelectError || (leakedMessages && leakedMessages.length === 0)) {
    console.log("PASS [RLS contact_messages SELECT blocked for anon]");
  } else {
    console.error("FAIL [RLS contact_messages]: anon was able to read messages!");
    failed = true;
  }

  // Verify public INSERT into contact_messages works
  const { error: insertError } = await supabase.from("contact_messages").insert({
    sender_name: "Integration Test",
    sender_email: "test@example.com",
    subject: "Supabase Integration Check",
    message: "Automated verification message.",
  });

  if (insertError) {
    console.error("FAIL [INSERT contact_messages]:", insertError.message);
    failed = true;
  } else {
    console.log("PASS [INSERT contact_messages]");
  }

  process.exit(failed ? 1 : 0);
}

run();
