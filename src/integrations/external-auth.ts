import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let client: SupabaseClient | undefined;

// Initialize from browser effects or events, never during worker module evaluation.
export function getExternalAuth() {
  if (!client) {
    client = createClient(`${window.location.origin}/api/public/external`, "same-origin-proxy", {
      auth: {
        storageKey: "rewardly-external-proxy-auth",
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return client;
}