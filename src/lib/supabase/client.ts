"use client";

import { createBrowserClient } from "@supabase/ssr";
import type { SupabaseClient } from "@supabase/supabase-js";
import { supabaseConfig } from "@/config/supabase";

let client: SupabaseClient | undefined;

/** One shared browser client; it keeps the login session in cookies and refreshes it. */
export function getSupabase() {
  client ??= createBrowserClient(supabaseConfig.url, supabaseConfig.publishableKey);
  return client;
}
