import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// A publishable key is public configuration, not an administrative credential.
export const externalAuthUrl = "https://snhywprelzcvgdtpshmp.supabase.co";
const publishableKey = "sb_publishable_N-GzlgHTFOi3bFAM5BepDg_WqM4O3RM";
let client: SupabaseClient | undefined;

// Initialize from browser effects or events, never during worker module evaluation.
export function getExternalAuth() {
  if (!client) {
    client = createClient(externalAuthUrl, publishableKey, {
      auth: {
        storageKey: "rewardly-external-auth",
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return client;
}