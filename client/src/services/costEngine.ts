import type { ModelTier, ProviderName, QualityRequirement, TaskType, Workload } from "../types/workload";

export interface ModelPricing {
  provider: ProviderName;
  id: string;
  name: string;
  tier: ModelTier;
  inputPer1M: number;
  outputPer1M: number;
  supportsCaching: boolean;
  supportsBatch: boolean;
}

export const MODEL_PRICING: ModelPricing[] = [
  { provider: "OpenAI", id: "gpt-4.1", name: "GPT-4.1", tier: "flagship", inputPer1M: 2.0, outputPer1M: 8.0, supportsCaching: true, supportsBatch: true },
  { provider: "OpenAI", id: "gpt-4.1-mini", name: "GPT-4.1 mini", tier: "mid", inputPer1M: 0.4, outputPer1M: 1.6, supportsCaching: true, supportsBatch: true },
  { provider: "OpenAI", id: "gpt-4o", name: "GPT-4o", tier: "flagship", inputPer1M: 2.5, outputPer1M: 10.0, supportsCaching: true, supportsBatch: true },
  { provider: "OpenAI", id: "gpt-4o-mini", name: "GPT-4o mini", tier: "mid", inputPer1M: 0.15, outputPer1M: 0.6, supportsCaching: true, supportsBatch: true },
  { provider: "OpenAI", id: "gpt-4.1-nano", name: "GPT-4.1 nano", tier: "small", inputPer1M: 0.1, outputPer1M: 0.4, supportsCaching: true, supportsBatch: true },

  { provider: "Anthropic", id: "claude-sonnet-4", name: "Claude Sonnet 4", tier: "flagship", inputPer1M: 3.0, outputPer1M: 15.0, supportsCaching: true, supportsBatch: true },
  { provider: "Anthropic", id: "claude-3-5-sonnet", name: "Claude 3.5 Sonnet", tier: "mid", inputPer1M: 3.0, outputPer1M: 15.0, supportsCaching: true, supportsBatch: true },
  { provider: "Anthropic", id: "claude-3-5-haiku", name: "Claude 3.5 Haiku", tier: "small", inputPer1M: 0.8, outputPer1M: 4.0, supportsCaching: true, supportsBatch: true },

  { provider: "Google Gemini", id: "gemini-2.5-pro", name: "Gemini 2.5 Pro", tier: "flagship", inputPer1M: 1.25, outputPer1M: 10.0, supportsCaching: true, supportsBatch: true },
  { provider: "Google Gemini", id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", tier: "mid", inputPer1M: 0.15, outputPer1M: 0.6, supportsCaching: true, supportsBatch: true },
  { provider: "Google Gemini", id: "gemini-2.0-flash-lite", name: "Gemini 2.0 Flash-Lite", tier: "small", inputPer1M: 0.075, outputPer1M: 0.3, supportsCaching: true, supportsBatch: true },

  { provider: "Mistral", id: "mistral-large-latest", name: "Mistral Large", tier: "flagship", inputPer1M: 2.0, outputPer1M: 6.0, supportsCaching: false, supportsBatch: true },
  { provider: "Mistral", id: "mistral-medium-latest", name: "Mistral Medium", tier: "mid", inputPer1M: 0.4, outputPer1M: 2.0, supportsCaching: false, supportsBatch: true },
  { provider: "Mistral", id: "mistral-small-latest", name: "Mistral Small", tier: "small", inputPer1M: 0.1, outputPer1M: 0.3, supportsCaching: false, supportsBatch: true },

  { provider: "DeepSeek", id: "deepseek-reasoner", name: "DeepSeek R1", tier: "flagship", inputPer1M: 0.55, outputPer1M: 2.19, supportsCaching: true, supportsBatch: false },
  { provider: "DeepSeek", id: "deepseek-chat", name: "DeepSeek V3", tier: "mid", inputPer1M: 0.27, outputPer1M: 1.1, supportsCaching: true, supportsBatch: false },
  { provider: "DeepSeek", id: "deepseek-chat-lite", name: "DeepSeek Lite", tier: "small", inputPer1M: 0.1, outputPer1M: 0.4, supportsCaching: true, supportsBatch: false },

  { provider: "Groq", id: "llama-3.3-70b-versatile", name: "Llama 3.3 70B", tier: "flagship", inputPer1M: 0.59, outputPer1M: 0.79, supportsCaching: false, supportsBatch: false },
  { provider: "Groq", id: "mixtral-8x7b-32768", name: "Mixtral 8x7B", tier: "mid", inputPer1M: 0.24, outputPer1M: 0.24, supportsCaching: false, supportsBatch: false },
  { provider: "Groq", id: "llama-3.1-8b-instant", name: "Llama 3.1 8B", tier: "small", inputPer1M: 0.05, outputPer1M: 0.08, supportsCaching: false, supportsBatch: false },
];

export interface ModelComparisonOption {
  provider: ProviderName;
  modelId: string;
  modelName: string;
  tier: ModelTier;
  inputPer1M: number;
  outputPer1M: number;
  monthlyCost: number;
  badge: "Current model" | "Recommended" | "Best value" | "Lowest cost";
  reason: string;
  tradeoff: string;
}

export interface OptimizationRecommendation {
  id: string;
  lever: "Model downgrade" | "Prompt caching" | "Batch pricing" | "Smart routing";
  monthlySavings: number;
  issue: string;
  action: string;
  rationale: string;
  tradeoff: string;
}

export interface WorkloadAnalysis {
  workload: Workload;
  currentCost: number;
  optimizedCost: number;
  savings: {
    modelDowngrade: number;
    caching: number;
    batching: number;
    routing: number;
    total: number;
  };
  recommendedModel: ModelPricing;
  topModels: ModelComparisonOption[];
}

export interface DashboardAnalysis {
  currentMonthlyCost: number;
  optimizedMonthlyCost: number;
  monthlySavings: number;
  reductionPct: number;
  annualSavings: number;
  totalRequests: number;
  totalInputTokens: number;
  totalOutputTokens: number;
  levers: {
    modelDowngrade: number;
    caching: number;
    batching: number;
    routing: number;
  };
  workloads: WorkloadAnalysis[];
  recommendations: OptimizationRecommendation[];
}

export function resolveModelPricing(
  provider: ProviderName,
  model: string
): { pricing: ModelPricing; isSupported: boolean } {
  const normalized = model.trim().toLowerCase();
  const exact = MODEL_PRICING.find(
    (m) => m.id.toLowerCase() === normalized || m.name.toLowerCase() === normalized
  );
  if (exact) return { pricing: exact, isSupported: true };

  const byProvider = MODEL_PRICING.find((m) => m.provider === provider);
  if (byProvider) return { pricing: byProvider, isSupported: false };

  return { pricing: MODEL_PRICING[0], isSupported: false };
}

export function getModelCost(
  pricing: ModelPricing,
  requests: number,
  inputTokens: number,
  outputTokens: number
): number {
  const totalIn = (requests * inputTokens) / 1_000_000;
  const totalOut = (requests * outputTokens) / 1_000_000;
  return totalIn * pricing.inputPer1M + totalOut * pricing.outputPer1M;
}

const TASK_TIER_SCORES: Record<TaskType, Record<ModelTier, number>> = {
  chat: { flagship: 95, mid: 88, small: 75 },
  classification: { flagship: 92, mid: 90, small: 85 },
  summarization: { flagship: 94, mid: 89, small: 78 },
  extraction: { flagship: 95, mid: 90, small: 82 },
  code: { flagship: 98, mid: 82, small: 62 },
  rag_qa: { flagship: 96, mid: 87, small: 70 },
  agentic: { flagship: 98, mid: 80, small: 58 },
  other: { flagship: 94, mid: 86, small: 72 },
};

export function getTaskScore(model: ModelPricing, task: TaskType): number {
  return TASK_TIER_SCORES[task]?.[model.tier] ?? 75;
}

function isTierEligible(tier: ModelTier, quality: QualityRequirement, task: TaskType): boolean {
  if (quality === "cheapest") return true;
  if (quality === "frontier" || quality === "strict") {
    return tier === "flagship";
  }
  // good_enough: small tier is only eligible for simpler tasks
  if (tier === "small") {
    return task === "classification" || task === "extraction" || task === "chat";
  }
  return true;
}

export function pickRecommendedModel(
  current: ModelPricing,
  quality: QualityRequirement,
  task: TaskType,
  requests: number,
  inputTokens: number,
  outputTokens: number
): ModelPricing {
  if (quality === "strict") return current;

  const eligible = MODEL_PRICING.filter((m) =>
    isTierEligible(m.tier, quality, task)
  );

  if (quality === "cheapest") {
    const byCost = [...eligible].sort(
      (a, b) =>
        getModelCost(a, requests, inputTokens, outputTokens) -
        getModelCost(b, requests, inputTokens, outputTokens)
    );
    return byCost[0] ?? current;
  }

  if (quality === "frontier") {
    const byBenchmarkThenCost = [...eligible].sort((a, b) => {
      const scoreDiff = getTaskScore(b, task) - getTaskScore(a, task);
      if (scoreDiff !== 0) return scoreDiff;
      return (
        getModelCost(a, requests, inputTokens, outputTokens) -
        getModelCost(b, requests, inputTokens, outputTokens)
      );
    });
    return byBenchmarkThenCost[0] ?? current;
  }

  // good_enough: prioritize affordable models that satisfy minimum task quality
  const currentCost = getModelCost(current, requests, inputTokens, outputTokens);
  const byValue = [...eligible].sort((a, b) => {
    const costA = getModelCost(a, requests, inputTokens, outputTokens);
    const costB = getModelCost(b, requests, inputTokens, outputTokens);
    const scoreA = getTaskScore(a, task);
    const scoreB = getTaskScore(b, task);
    // Prefer higher task score per dollar without picking the absolute cheapest if quality is too low
    if (Math.abs(scoreA - scoreB) >= 8) return scoreB - scoreA;
    return costA - costB;
  });

  const best = byValue[0];
  if (best && getModelCost(best, requests, inputTokens, outputTokens) <= currentCost) {
    return best;
  }
  return current;
}

export function analyzeWorkloads(workloads: Workload[]): DashboardAnalysis {
  let currentMonthlyCost = 0;
  let optimizedMonthlyCost = 0;
  let totalRequests = 0;
  let totalInputTokens = 0;
  let totalOutputTokens = 0;

  const levers = {
    modelDowngrade: 0,
    caching: 0,
    batching: 0,
    routing: 0,
  };

  const analyzedWorkloads: WorkloadAnalysis[] = workloads.map((w) => {
    const reqs = Math.max(0, w.monthlyRequests || 0);
    const inTok = Math.max(0, w.inputTokens || 0);
    const outTok = Math.max(0, w.outputTokens || 0);

    const { pricing: currentPricing } = resolveModelPricing(w.provider, w.model);

    const baselineCost = getModelCost(currentPricing, reqs, inTok, outTok);

    // 1. Sequential Lever 1: Model Downgrade
    const recommendedModel = pickRecommendedModel(
      currentPricing,
      w.qualityRequirement,
      w.taskType,
      reqs,
      inTok,
      outTok
    );
    const afterDowngradeCost = getModelCost(recommendedModel, reqs, inTok, outTok);
    const downgradeSavings = Math.max(0, baselineCost - afterDowngradeCost);

    // 2. Sequential Lever 2: Prompt Caching (50% off repeated prefix on input tokens)
    const inputShare =
      afterDowngradeCost > 0
        ? ((reqs * inTok) / 1_000_000) * recommendedModel.inputPer1M / afterDowngradeCost
        : 0;
    const cacheEligiblePct = recommendedModel.supportsCaching
      ? Math.min(100, Math.max(0, w.repeatedPrefixPct || 0)) / 100
      : 0;
    const cachingSavings = afterDowngradeCost * inputShare * cacheEligiblePct * 0.5;
    const afterCachingCost = afterDowngradeCost - cachingSavings;

    // 3. Sequential Lever 3: Batch Pricing (50% off batch-eligible requests)
    const batchPct = recommendedModel.supportsBatch
      ? Math.min(100, Math.max(0, w.batchEligiblePct || 0)) / 100
      : 0;
    const batchingSavings = afterCachingCost * batchPct * 0.5;
    const afterBatchingCost = afterCachingCost - batchingSavings;

    // 4. Sequential Lever 4: Smart Routing (route 30% of simple non-strict tasks to small tier)
    const canRoute =
      w.qualityRequirement !== "strict" &&
      recommendedModel.tier !== "small" &&
      (w.taskType === "chat" || w.taskType === "classification" || w.taskType === "extraction");
    const routingSavings = canRoute ? afterBatchingCost * 0.22 : 0;
    const finalCost = Math.max(0, afterBatchingCost - routingSavings);

    currentMonthlyCost += baselineCost;
    optimizedMonthlyCost += finalCost;
    totalRequests += reqs;
    totalInputTokens += reqs * inTok;
    totalOutputTokens += reqs * outTok;

    levers.modelDowngrade += downgradeSavings;
    levers.caching += cachingSavings;
    levers.batching += batchingSavings;
    levers.routing += routingSavings;

    // Top 3 eligible model options for comparison
    const eligibleModels = MODEL_PRICING.filter((m) =>
      isTierEligible(m.tier, w.qualityRequirement, w.taskType)
    ).sort(
      (a, b) =>
        getModelCost(a, reqs, inTok, outTok) - getModelCost(b, reqs, inTok, outTok)
    );

    const topSet = new Map<string, ModelPricing>();
    topSet.set(currentPricing.id, currentPricing);
    topSet.set(recommendedModel.id, recommendedModel);
    for (const m of eligibleModels) {
      if (topSet.size >= 3) break;
      topSet.set(m.id, m);
    }

    const topModels: ModelComparisonOption[] = Array.from(topSet.values())
      .map((m) => {
        const cost = getModelCost(m, reqs, inTok, outTok);
        let badge: ModelComparisonOption["badge"] = "Best value";
        if (m.id === currentPricing.id) badge = "Current model";
        else if (m.id === recommendedModel.id) badge = "Recommended";
        else if (cost === Math.min(...Array.from(topSet.values()).map((x) => getModelCost(x, reqs, inTok, outTok)))) {
          badge = "Lowest cost";
        }

        return {
          provider: m.provider,
          modelId: m.id,
          modelName: m.name,
          tier: m.tier,
          inputPer1M: m.inputPer1M,
          outputPer1M: m.outputPer1M,
          monthlyCost: cost,
          badge,
          reason:
            m.id === currentPricing.id
              ? "Your active baseline configuration."
              : `Strong ${m.tier}-tier fit for ${w.taskType} tasks.`,
          tradeoff:
            m.tier === "small"
              ? "Lower reasoning depth on complex edge cases."
              : m.tier === "mid"
              ? "Balanced cost and capability; verify on your task evals."
              : "Highest capability, highest token cost.",
        };
      })
      .sort((a, b) => a.monthlyCost - b.monthlyCost);

    return {
      workload: w,
      currentCost: baselineCost,
      optimizedCost: finalCost,
      savings: {
        modelDowngrade: downgradeSavings,
        caching: cachingSavings,
        batching: batchingSavings,
        routing: routingSavings,
        total: Math.max(0, baselineCost - finalCost),
      },
      recommendedModel,
      topModels,
    };
  });

  const monthlySavings = Math.max(0, currentMonthlyCost - optimizedMonthlyCost);
  const reductionPct = currentMonthlyCost > 0 ? (monthlySavings / currentMonthlyCost) * 100 : 0;

  const recommendations: OptimizationRecommendation[] = [];
  if (levers.modelDowngrade > 0.5) {
    recommendations.push({
      id: "rec-downgrade",
      lever: "Model downgrade",
      monthlySavings: levers.modelDowngrade,
      issue: "Flagship models are handling tasks that mid-tier models can solve.",
      action: "Switch eligible workloads to recommended mid-tier models.",
      rationale: "Preserves quality requirements while cutting per-token rates.",
      tradeoff: "Slightly lower ceiling on open-ended complex reasoning.",
    });
  }
  if (levers.caching > 0.5) {
    recommendations.push({
      id: "rec-caching",
      lever: "Prompt caching",
      monthlySavings: levers.caching,
      issue: "Repeated system prompts and shared context are billed at full input rate.",
      action: "Enable provider prompt caching for static prefix tokens.",
      rationale: "Applies a 50% discount on repeated input prefixes.",
      tradeoff: "Requires consistent prefix ordering; minor cache-write overhead.",
    });
  }
  if (levers.batching > 0.5) {
    recommendations.push({
      id: "rec-batch",
      lever: "Batch pricing",
      monthlySavings: levers.batching,
      issue: "Non-urgent requests are sent through synchronous real-time endpoints.",
      action: "Route batch-eligible jobs to asynchronous batch APIs.",
      rationale: "Batch APIs offer a 50% discount for 24-hour turnaround.",
      tradeoff: "Not suitable for interactive, latency-sensitive user flows.",
    });
  }
  if (levers.routing > 0.5) {
    recommendations.push({
      id: "rec-routing",
      lever: "Smart routing",
      monthlySavings: levers.routing,
      issue: "Simple and complex requests are routed to the same model.",
      action: "Add a lightweight classifier to route simple queries to small models.",
      rationale: "Keeps flagship/mid models for hard queries while cutting average cost.",
      tradeoff: "Adds a small routing step (~20–50ms) before inference.",
    });
  }

  return {
    currentMonthlyCost,
    optimizedMonthlyCost,
    monthlySavings,
    reductionPct,
    annualSavings: monthlySavings * 12,
    totalRequests,
    totalInputTokens,
    totalOutputTokens,
    levers,
    workloads: analyzedWorkloads,
    recommendations,
  };
}
