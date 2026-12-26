export type ProviderName =
  | "OpenAI"
  | "Anthropic"
  | "Google"
  | "Google Gemini"
  | "Mistral"
  | "DeepSeek"
  | "xAI"
  | "Groq";

export type TaskType =
  | "chat"
  | "classification"
  | "summarization"
  | "extraction"
  | "code"
  | "rag_qa"
  | "agentic"
  | "other";

export type QualityRequirement = "frontier" | "good_enough" | "cheapest" | "strict";

export type ModelTier = "flagship" | "mid" | "small";

export interface Workload {
  id: string;
  provider: ProviderName;
  model: string;
  monthlyRequests: number;
  inputTokens: number;
  outputTokens: number;
  taskType: TaskType;
  qualityRequirement: QualityRequirement;
  repeatedPrefixPct: number;
  batchEligiblePct: number;
}

export interface ModelOption {
  id: string;
  name: string;
  tier: ModelTier;
}

export type WorkloadPatch = Partial<Omit<Workload, "id">>;

export const DEFAULT_WORKLOAD: Omit<Workload, "id"> = {
  provider: "Google Gemini",
  model: "gemini-2.5-flash",
  monthlyRequests: 10000,
  inputTokens: 1200,
  outputTokens: 400,
  taskType: "chat",
  qualityRequirement: "good_enough",
  repeatedPrefixPct: 0,
  batchEligiblePct: 0,
};

export function createWorkload(
  id: string,
  overrides: WorkloadPatch = {}
): Workload {
  return {
    id,
    ...DEFAULT_WORKLOAD,
    ...overrides,
  };
}