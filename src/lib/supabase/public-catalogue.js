
import "server-only";

import { createClient } from "@supabase/supabase-js";

// ==================================================
// MCTELL CUSTOMS
// ANONYMOUS PUBLIC CATALOGUE CLIENT
// ==================================================

export function createPublicCatalogueClient() {
  const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL;

  const publishableKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !publishableKey) {
    throw new Error(
      "Public catalogue configuration is unavailable."
    );
  }

  return createClient(
    supabaseUrl,
    publishableKey,
    {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },

      global: {
        fetch: (input, init) =>
          fetch(input, {
            ...init,
            cache: "no-store",
          }),
      },
    }
  );
}
