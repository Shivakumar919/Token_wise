import type { Request, Response } from "express";
import { ExtractRequestSchema, recordEstimatedAiSpend } from "../middleware/aiGuardrails.js";
import { extractWorkloadsFromText } from "../services/ai.service.js";

export async function handleExtractWorkloads(req: Request, res: Response) {
  const parsed = ExtractRequestSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message ?? "Invalid input.",
      manualFallback: true,
    });
  }

  const result = await extractWorkloadsFromText(parsed.data.text);
  const dayUtc = String(res.locals.dayUtc ?? new Date().toISOString().slice(0, 10));
  recordEstimatedAiSpend(dayUtc, parsed.data.text.length);

  if (!result.ok) {
    return res.status(200).json({
      workloads: [],
      assumptions: [],
      manualFallback: true,
      reason: result.reason,
    });
  }

  return res.status(200).json({
    ...result.data,
    manualFallback: false,
  });
}