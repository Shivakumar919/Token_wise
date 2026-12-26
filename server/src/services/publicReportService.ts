import crypto from "node:crypto";
import { supabase } from "../config/supabase.js";

export interface SanitizedWorkloadLine {
  provider: string;
  currentModel: string;
  recommendedProvider: string;
  recommendedModel: string;
  monthlyRequests: number;
  inputTokens: number;
  outputTokens: number;
  currentCost: number;
  optimizedCost: number;
  savings: number;
  reason: string;
}

export interface SanitizedPublicReport {
  id: string;
  createdAt: string;
  modelsAnalyzed: number;
  monthlyTokenVolume: number;
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  reductionPct: number;
  workloads: SanitizedWorkloadLine[];
}

// In-memory fallback so public sharing works even before Supabase table is created
const memoryStore = new Map<string, SanitizedPublicReport>();

export function sanitizeReportInput(raw: Record<string, unknown>): Omit<SanitizedPublicReport, "id" | "createdAt"> {
  const workloadsRaw = Array.isArray(raw.workloads) ? raw.workloads : [];
  const workloads: SanitizedWorkloadLine[] = workloadsRaw.map((w: Record<string, unknown>) => ({
    provider: String(w.provider ?? "OpenAI"),
    currentModel: String(w.currentModel ?? w.model ?? "gpt-4o"),
    recommendedProvider: String(w.recommendedProvider ?? w.provider ?? "OpenAI"),
    recommendedModel: String(w.recommendedModel ?? "gpt-4o-mini"),
    monthlyRequests: Number(w.monthlyRequests ?? 0),
    inputTokens: Number(w.inputTokens ?? 0),
    outputTokens: Number(w.outputTokens ?? 0),
    currentCost: Number(w.currentCost ?? 0),
    optimizedCost: Number(w.optimizedCost ?? 0),
    savings: Number(w.savings ?? 0),
    reason: String(w.reason ?? "Optimized for task type and quality requirement."),
  }));

  const monthlyTokenVolume = workloads.reduce(
    (sum, w) => sum + w.monthlyRequests * (w.inputTokens + w.outputTokens),
    0
  );

  const currentMonthlyCost = Number(raw.currentMonthlyCost ?? 0);
  const optimizedMonthlyCost = Number(raw.optimizedMonthlyCost ?? 0);
  const monthlySavings = Number(raw.monthlySavings ?? Math.max(0, currentMonthlyCost - optimizedMonthlyCost));
  const reductionPct =
    currentMonthlyCost > 0 ? (monthlySavings / currentMonthlyCost) * 100 : 0;

  return {
    modelsAnalyzed: workloads.length || 1,
    monthlyTokenVolume,
    currentMonthlyCost,
    optimizedMonthlyCost,
    monthlySavings,
    reductionPct,
    workloads,
  };
}

export async function createPublicReport(raw: Record<string, unknown>): Promise<SanitizedPublicReport> {
  const id = crypto.randomBytes(4).toString("hex");
  const sanitized = sanitizeReportInput(raw);
  const record: SanitizedPublicReport = {
    id,
    createdAt: new Date().toISOString(),
    ...sanitized,
  };

  memoryStore.set(id, record);

  if (supabase) {
    await supabase
      .from("public_reports")
      .insert({
        id: record.id,
        report_data: record,
        is_active: true,
      })
      .then(() => undefined, () => undefined);
  }

  return record;
}

export async function getPublicReport(id: string): Promise<SanitizedPublicReport | null> {
  const fromMem = memoryStore.get(id);
  if (fromMem) return fromMem;

  if (supabase) {
    const { data, error } = await supabase
      .from("public_reports")
      .select("report_data, is_active")
      .eq("id", id)
      .eq("is_active", true)
      .single();

    if (!error && data?.report_data) {
      return data.report_data as SanitizedPublicReport;
    }
  }

  return null;
}

export async function disablePublicReport(id: string): Promise<boolean> {
  const existed = memoryStore.delete(id);

  if (supabase) {
    const { error } = await supabase
      .from("public_reports")
      .update({ is_active: false })
      .eq("id", id);
    if (!error) return true;
  }

  return existed;
}
