export function getSupabaseConfig() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const configuredAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const apiKey =
    configuredAnonKey &&
    !configuredAnonKey.includes("your-supabase-anon-key")
      ? configuredAnonKey
      : publishableKey;

  if (!url || !apiKey) {
    return null;
  }

  if (
    url.includes("your-project-ref") ||
    apiKey.includes("your-supabase-anon-key") ||
    apiKey.includes("your-supabase-publishable-key")
  ) {
    return null;
  }

  return { url, apiKey };
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}
