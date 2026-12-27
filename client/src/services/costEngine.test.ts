// @ts-nocheck
import test from "node:test";
import assert from "node:assert/strict";
import {
  analyzeWorkloads,
  getModelCost,
  MODEL_PRICING,
  pickRecommendedModel,
  resolveModelPricing,
} from "./costEngine.ts";
import { createWorkload } from "../types/workload.ts";

test("pricing calculation computes input and output costs separately", () => {
  const gpt41 = MODEL_PRICING.find((m) => m.id === "gpt-4.1")!;
  // 50,000 * 2,000 = 100M input tokens -> 100 * $2.0 = $200
  // 50,000 * 3,000 = 150M output tokens -> 150 * $8.0 = $1200
  const cost = getModelCost(gpt41, 50_000, 2_000, 3_000);
  assert.equal(cost, 1400);
});

test("model mapping identifies GPT-4.1 accurately instead of falling back to GPT-4o", () => {
  const { pricing, isSupported } = resolveModelPricing("OpenAI", "gpt-4.1");
  assert.equal(isSupported, true);
  assert.equal(pricing.id, "gpt-4.1");
  assert.equal(pricing.name, "GPT-4.1");
});

test("unsupported model combination is flagged as unsupported", () => {
  const { pricing, isSupported } = resolveModelPricing("xAI", "grok-99-unknown");
  assert.equal(isSupported, false);
  assert.ok(pricing.id);
});

test("recommendation logic respects cheapest, good_enough, frontier, and strict", () => {
  const gpt4o = MODEL_PRICING.find((m) => m.id === "gpt-4o")!;

  const cheapest = pickRecommendedModel(gpt4o, "cheapest", "code", 10_000, 1000, 500);
  assert.equal(cheapest.tier, "small");

  const frontier = pickRecommendedModel(gpt4o, "frontier", "code", 10_000, 1000, 500);
  assert.equal(frontier.tier, "flagship");

  const strict = pickRecommendedModel(gpt4o, "strict", "code", 10_000, 1000, 500);
  assert.equal(strict.id, "gpt-4o");
});

test("workloads preserve taskType and apply cache/batch discounts only when supported", () => {
  const w1 = createWorkload("w1", {
    provider: "Groq",
    model: "llama-3.3-70b-versatile", // supportsCaching: false, supportsBatch: false
    taskType: "rag_qa",
    qualityRequirement: "strict",
    repeatedPrefixPct: 80,
    batchEligiblePct: 80,
  });
  const w2 = createWorkload("w2", {
    provider: "OpenAI",
    model: "gpt-4.1",
    taskType: "agentic",
    qualityRequirement: "frontier",
    repeatedPrefixPct: 50,
    batchEligiblePct: 50,
  });

  const analysis = analyzeWorkloads([w1, w2]);
  assert.equal(analysis.workloads[0].workload.taskType, "rag_qa");
  assert.equal(analysis.workloads[0].savings.caching, 0);
  assert.equal(analysis.workloads[0].savings.batching, 0);
  assert.equal(analysis.workloads[1].workload.taskType, "agentic");
});
