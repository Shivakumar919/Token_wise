import crypto from "node:crypto";
import { z } from "zod";
import { supabase } from "../config/supabase.js";

export const ReportPayloadSchema = z.object({
  leadId: z.string().uuid().optional(),
  email: z.string().trim().email().max(254).optional(),
  reportData: z.record(z.string(), z.unknown()),
});

export type ReportPayload = z.infer<typeof ReportPayloadSchema>;

function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export async function createReport(payload: ReportPayload) {
  if (!supabase) {
    throw new Error("Supabase is not configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY.");
  }

  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString();

  const { data, error } = await supabase
    .from("reports")
    .insert({
      lead_id: payload.leadId ?? null,
      token_hash: tokenHash,
      report_data: payload.reportData,
      expires_at: expiresAt,
    })
    .select("id, expires_at, created_at")
    .single();

  if (error) {
    throw new Error(`Database error: ${error.message}`);
  }

  return {
    id: data.id,
    token: rawToken,
    expiresAt: data.expires_at,
  };
}

export async function getReportByToken(rawToken: string) {
  if (!supabase) {
    throw new Error("Supabase is not configured.");
  }

  const tokenHash = hashToken(rawToken);
  const { data, error } = await supabase
    .from("reports")
    .select("id, report_data, expires_at, created_at")
    .eq("token_hash", tokenHash)
    .gt("expires_at", new Date().toISOString())
    .single();

  if (error || !data) {
    return null;
  }

  return data;
}
