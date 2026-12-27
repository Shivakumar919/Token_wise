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
  "rag_qa",
  "agentic",
  "other",
]);

export const QualityRequirementSchema = z.enum([
  "frontier",
  "good_enough",
  "strict",
]);

export const ExtractedWorkloadSchema = z.object({
  provider: ProviderSchema.nullable().optional().default(null),
  model: z.string().trim().min(1).nullable().optional().default(null),
  monthlyRequests: z.number().int().positive().nullable().optional().default(null),
  inputTokens: z.number().int().nonnegative().nullable().optional().default(null),
  outputTokens: z.number().int().nonnegative().nullable().optional().default(null),
  taskType: TaskTypeSchema.nullable().optional().default(null),
  qualityRequirement: QualityRequirementSchema.nullable().optional().default(null),
  repeatedPrefixPct: z.number().min(0).max(100).nullable().optional().default(null),
  batchEligiblePct: z.number().min(0).max(100).nullable().optional().default(null),
  inferredFields: z.array(z.string()).nullable().optional().transform((v) => v ?? []),
});

export const ExtractionResponseSchema = z.object({
  workloads: z.array(ExtractedWorkloadSchema).min(1),
  assumptions: z.array(z.string()).nullable().optional().transform((v) => v ?? []),
});

export type ExtractionResponse = z.infer<typeof ExtractionResponseSchema>;