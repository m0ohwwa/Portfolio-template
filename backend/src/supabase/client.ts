import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseConfig } from "@backend/supabase/config";

export function createClient() {
  const config = getSupabaseConfig();
  if (!config) {
    throw new Error(
      "Supabase environment variables (NEXT_PUBLIC_SUPABASE_URL and either NEXT_PUBLIC_SUPABASE_ANON_KEY or NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) are not configured."
    );
  }

  return createBrowserClient(config.url, config.apiKey);
}
