import { createClient, type SupabaseClient } from "@supabase/supabase-js";

function parseHttpUrl(raw: string | undefined): string | null {
  const trimmed = raw?.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? parsed.toString().replace(/\/$/, "")
      : null;
  } catch {
    return null;
  }
}

const supabaseUrl = parseHttpUrl(process.env.SUPABASE_URL);
const supabaseKey = (
  process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY
)?.trim();

if (process.env.SUPABASE_URL && !supabaseUrl) {
  console.warn(
    `[supabase] Ignoring invalid SUPABASE_URL: ${JSON.stringify(process.env.SUPABASE_URL)}`
  );
}

export const supabase: SupabaseClient | null =
  supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

export function isSupabaseConfigured(): boolean {
  return supabase !== null;
}