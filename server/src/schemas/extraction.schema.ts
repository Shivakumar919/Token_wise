import { z } from "zod";

export const ProviderSchema = z.enum([
  "OpenAI",
  "Anthropic",
  "Google Gemini",
  "Mistral",
  "DeepSeek",
  "Groq",
]);

export const TaskTypeSchema = z.enum([
  "chat",
  "classification",
  "summarization",
  "extraction",
  "code",
  "other",
]);

export const QualityRequirementSchema = z.enum([
  "frontier",
  "good_enough",
  "strict",
]);

export const ExtractedWorkloadSchema = z.object({
  provider: ProviderSchema.nullable(),
  model: z.string().trim().min(1).nullable(),
  monthlyRequests: z.number().int().positive().nullable(),
  inputTokens: z.number().int().nonnegative().nullable(),
  outputTokens: z.number().int().nonnegative().nullable(),
  taskType: TaskTypeSchema.nullable(),
  qualityRequirement: QualityRequirementSchema.nullable(),
  repeatedPrefixPct: z.number().min(0).max(100).nullable(),
  batchEligiblePct: z.number().min(0).max(100).nullable(),
  inferredFields: z.array(z.string()).default([]),
});

export const ExtractionResponseSchema = z.object({
  workloads: z.array(ExtractedWorkloadSchema).min(1),
  assumptions: z.array(z.string()).default([]),
});

export type ExtractionResponse = z.infer<typeof ExtractionResponseSchema>;