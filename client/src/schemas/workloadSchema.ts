import { z } from "zod";
import type {
  ProviderName,
  QualityRequirement,
  TaskType,
  Workload,
} from "../types/workload";

export const ProviderSchema = z.enum([
  "OpenAI",
  "Anthropic",
  "Google",
  "Google Gemini",
  "Mistral",
  "DeepSeek",
  "xAI",
  "Groq",
]);

export const TaskTypeSchema = z.enum([
  "chat",
  "classification",
  "summarization",
  "extraction",
  "code",
  "rag_qa",
  "agentic",
  "other",
]);

export const QualityRequirementSchema = z.enum([
  "frontier",
  "good_enough",
  "cheapest",
]);

export const WorkloadZodSchema = z.object({
  id: z.string().min(1),
  provider: ProviderSchema,
  model: z.string().min(1, "Model is required"),
  monthlyRequests: z.coerce
    .number()
    .int()
    .min(1, "Monthly requests must be at least 1")
    .max(1_000_000_000),
  inputTokens: z.coerce
    .number()
    .int()
    .min(1, "Input tokens must be at least 1")
    .max(2_000_000),
  outputTokens: z.coerce
    .number()
    .int()
    .min(1, "Output tokens must be at least 1")
    .max(2_000_000),
  taskType: TaskTypeSchema,
  qualityRequirement: QualityRequirementSchema,
  repeatedPrefixPct: z.coerce.number().min(0).max(100),
  batchEligiblePct: z.coerce.number().min(0).max(100),
});

export type ValidatedWorkload = z.infer<typeof WorkloadZodSchema>;

function parseScaledNumber(raw: string): number | null {
  const cleaned = raw.replace(/,/g, "").trim().toLowerCase();
  const match = cleaned.match(/^(\d+(?:\.\d+)?)\s*(k|m|b)?$/);
  if (!match) return null;
  const num = Number.parseFloat(match[1]);
  if (Number.isNaN(num)) return null;
  const suffix = match[2];
  if (suffix === "k") return Math.round(num * 1_000);
  if (suffix === "m") return Math.round(num * 1_000_000);
  if (suffix === "b") return Math.round(num * 1_000_000_000);
  return Math.round(num);
}

function detectProviderAndModel(text: string): {
  provider: ProviderName;
  model: string;
} {
  const lower = text.toLowerCase();
  if (lower.includes("gpt-4o-mini") || lower.includes("4o-mini")) {
    return { provider: "OpenAI", model: "gpt-4o-mini" };
  }
  if (lower.includes("gpt-4.1-nano") || lower.includes("nano")) {
    return { provider: "OpenAI", model: "gpt-4.1-nano" };
  }
  if (lower.includes("gpt-4") || lower.includes("gpt4") || lower.includes("openai")) {
    return { provider: "OpenAI", model: "gpt-4o" };
  }
  if (lower.includes("haiku")) {
    return { provider: "Anthropic", model: "claude-3-5-haiku" };
  }
  if (lower.includes("sonnet 4") || lower.includes("claude 4")) {
    return { provider: "Anthropic", model: "claude-sonnet-4" };
  }
  if (lower.includes("claude") || lower.includes("anthropic")) {
    return { provider: "Anthropic", model: "claude-3-5-sonnet" };
  }
  if (lower.includes("gemini 2.5 pro") || lower.includes("gemini pro")) {
    return { provider: "Google Gemini", model: "gemini-2.5-pro" };
  }
  if (lower.includes("flash-lite") || lower.includes("flash lite")) {
    return { provider: "Google Gemini", model: "gemini-2.0-flash-lite" };
  }
  if (lower.includes("gemini") || lower.includes("flash")) {
    return { provider: "Google Gemini", model: "gemini-2.5-flash" };
  }
  if (lower.includes("deepseek r1") || lower.includes("reasoner")) {
    return { provider: "DeepSeek", model: "deepseek-reasoner" };
  }
  if (lower.includes("deepseek")) {
    return { provider: "DeepSeek", model: "deepseek-chat" };
  }
  if (lower.includes("llama") || lower.includes("groq")) {
    return { provider: "Groq", model: "llama-3.3-70b-versatile" };
  }
  if (lower.includes("mistral")) {
    return { provider: "Mistral", model: "mistral-large-latest" };
  }
  return { provider: "OpenAI", model: "gpt-4o" };
}

function detectTaskType(text: string): TaskType {
  const lower = text.toLowerCase();
  if (lower.includes("rag") || lower.includes("q&a") || lower.includes("retrieval")) {
    return "rag_qa";
  }
  if (lower.includes("agent") || lower.includes("multi-step") || lower.includes("workflow")) {
    return "agentic";
  }
  if (lower.includes("code") || lower.includes("coding") || lower.includes("sql")) {
    return "code";
  }
  if (lower.includes("summar")) return "summarization";
  if (lower.includes("extract") || lower.includes("json") || lower.includes("parse")) {
    return "extraction";
  }
  if (lower.includes("classif") || lower.includes("route") || lower.includes("triage")) {
    return "classification";
  }
  if (lower.includes("chat") || lower.includes("support") || lower.includes("ticket")) {
    return "chat";
  }
  return "other";
}

function detectQuality(text: string): QualityRequirement {
  const lower = text.toLowerCase();
  if (lower.includes("frontier") || lower.includes("best") || lower.includes("highest")) {
    return "frontier";
  }
  if (lower.includes("cheap") || lower.includes("lowest") || lower.includes("strict")) {
    return "cheapest";
  }
  return "good_enough";
}

/**
 * Deterministic fallback parser that converts plain text into a Zod-validated Workload
 * when the AI extraction endpoint is unavailable or fails.
 */
export function parseTextToWorkloadFallback(text: string): {
  workload: Workload;
  assumptions: string[];
  inferredFields: string[];
} {
  const assumptions: string[] = [];
  const inferredFields: string[] = [];
  const { provider, model } = detectProviderAndModel(text);
  const taskType = detectTaskType(text);
  const qualityRequirement = detectQuality(text);

  let monthlyRequests = 50_000;
  const reqMatch = text.match(
    /(\d[\d,.]*\s*[kmb]?)\s*(?:requests?|req|tickets?|calls?|messages?|emails?|queries?)/i
  );
  if (reqMatch) {
    const parsed = parseScaledNumber(reqMatch[1]);
    if (parsed && parsed > 0) monthlyRequests = parsed;
  } else {
    assumptions.push("Monthly requests defaulted to 50,000 (not specified).");
  }

  let inputTokens = 1_500;
  const inMatch = text.match(/(\d[\d,.]*\s*[kmb]?)\s*(?:input|in|prompt)\s*tokens?/i);
  if (inMatch) {
    const parsed = parseScaledNumber(inMatch[1]);
    if (parsed && parsed > 0) inputTokens = parsed;
  } else {
    assumptions.push("Input tokens defaulted to 1,500.");
  }

  let outputTokens = 400;
  const outMatch = text.match(/(\d[\d,.]*\s*[kmb]?)\s*(?:output|out|completion)\s*tokens?/i);
  if (outMatch) {
    const parsed = parseScaledNumber(outMatch[1]);
    if (parsed && parsed > 0) outputTokens = parsed;
  } else {
    assumptions.push("Output tokens defaulted to 400.");
  }

  let repeatedPrefixPct = 20;
  const cacheMatch = text.match(/(\d{1,3})\s*%?\s*(?:cache|caching|prefix|repeated)/i);
  if (cacheMatch) {
    repeatedPrefixPct = Math.min(100, Math.max(0, Number(cacheMatch[1])));
  }

  let batchEligiblePct = 0;
  const batchMatch = text.match(/(\d{1,3})\s*%?\s*(?:batch|async|offline)/i);
  if (batchMatch) {
    batchEligiblePct = Math.min(100, Math.max(0, Number(batchMatch[1])));
  }

  const candidate = {
    id: crypto.randomUUID(),
    provider,
    model,
    monthlyRequests,
    inputTokens,
    outputTokens,
    taskType,
    qualityRequirement,
    repeatedPrefixPct,
    batchEligiblePct,
  };

  const validated = WorkloadZodSchema.parse(candidate);
  if (assumptions.some((a) => a.includes("Monthly requests"))) inferredFields.push("monthlyRequests");
  if (assumptions.some((a) => a.includes("Input tokens"))) inferredFields.push("inputTokens");
  if (assumptions.some((a) => a.includes("Output tokens"))) inferredFields.push("outputTokens");
  return { workload: validated, assumptions, inferredFields };
}
