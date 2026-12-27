# Prompts & Schema Log

## Plain-English Intake Extraction

The Plain-English intake feature is the **only** LLM-powered feature in the application. It converts a user's free-text workload description into a structured JSON object validated by `WorkloadZodSchema`.

### Zod Output Schema (`client/src/schemas/workloadSchema.ts`)
- `id`: `string` (UUID)
- `provider`: `"OpenAI" | "Anthropic" | "Google" | "Google Gemini" | "Mistral" | "DeepSeek" | "xAI" | "Groq"`
- `model`: `string`
- `monthlyRequests`: `number` (int, `1` to `1,000,000,000`)
- `inputTokens`: `number` (int, `1` to `2,000,000`)
- `outputTokens`: `number` (int, `1` to `2,000,000`)
- `taskType`: `"chat" | "classification" | "summarization" | "extraction" | "code" | "rag_qa" | "agentic" | "other"`
- `qualityRequirement`: `"frontier" | "good_enough" | "cheapest"`
- `repeatedPrefixPct`: `number` (`0` to `100`)
- `batchEligiblePct`: `number` (`0` to `100`)

### Rationale & Fallback
- **Why Zod:** Guarantees that LLM output cannot corrupt the deterministic cost engine with missing fields, NaN values, or unknown providers.
- **Fallback:** If the AI endpoint times out, hits the daily spend cap (`DAILY_AI_BUDGET_USD`), or returns invalid JSON, the client falls back to `parseTextToWorkloadFallback` so the app remains 100% functional without AI.
- **Failed Attempts / Notes:** `[PLACEHOLDER: Document any prompt iterations or edge cases you observed during testing.]`
