import { z } from "zod";
import { supabase } from "../config/supabase.js";

export const LeadInputSchema = z.object({
  email: z.string().trim().email("Valid email is required").max(254),
  company: z.string().trim().max(100).optional().default(""),
  role: z.string().trim().max(100).optional().default(""),
  monthlySpend: z
    .enum(["below_50", "50_200", "200_1000", "1000_5000", "above_5000"])
    .optional()
    .default("below_50"),
});

export type LeadInput = z.infer<typeof LeadInputSchema>;

export async function createLead(input: LeadInput) {
  if (!supabase) {
    throw new Error("Supabase is not configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY.");
  }

  const { data, error } = await supabase
    .from("leads")
    .insert({
      email: input.email,
      company: input.company || null,
      role: input.role || null,
      monthly_spend: input.monthlySpend,
    })
    .select("id, email, company, role, monthly_spend, created_at")
    .single();

  if (error) {
    throw new Error(`Database error: ${error.message}`);
  }
  return data;
}
