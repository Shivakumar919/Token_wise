# MODEL TIERS – TokenWise

## 1. Purpose

TokenWise categorizes AI models into quality tiers to help users understand the trade-offs between cost, response quality, and workload complexity.

These tiers are application-level recommendations, not official rankings published by AI providers.

## 2. Quality Tiers

| Tier | Description | Typical Workloads |
|---|---|---|
| Economy | Lower-cost models for simpler tasks | Classification, extraction, simple FAQs |
| Balanced | Good balance of cost and capability | Summarization, content generation, chatbots |
| Frontier | Higher-capability models for complex tasks | Complex reasoning, coding, advanced analysis |

## 3. Task-Based Model Recommendations

| Task Type | Suggested Tier | Reason |
|---|---|---|
| Text classification | Economy | Usually follows structured patterns |
| Data extraction | Economy | Often requires structured output |
| Simple customer support | Balanced | Needs contextual responses |
| Summarization | Balanced | Requires understanding longer inputs |
| Code generation | Balanced / Frontier | Depends on complexity |
| Complex reasoning | Frontier | Requires stronger reasoning capability |
| Advanced analysis | Frontier | More demanding problem-solving |

## 4. Evaluation Criteria

Models are considered using the following factors:

1. Input token price.
2. Output token price.
3. Task complexity.
4. Expected response quality.
5. Latency requirements.
6. Structured output capabilities.
7. Context window requirements.

## 5. Reference Sources

- Anthropic model documentation: https://docs.anthropic.com/
- OpenAI model documentation: https://developers.openai.com/api/docs/models
- Google Gemini documentation: https://ai.google.dev/gemini-api/docs/models
- LMSYS Chatbot Arena: https://lmarena.ai/
- Artificial Analysis: https://artificialanalysis.ai/

## 6. Where Judgment Was Used

The quality tiers are heuristic classifications based on model capabilities, pricing, and expected workload requirements.

A model categorized as Economy may perform well on simple tasks but may not be suitable for complex reasoning.

Similarly, a Frontier model may provide stronger capabilities but introduce unnecessary spending for simple workloads.

TokenWise does not claim that a single model is best for every task.

Users should evaluate model recommendations using their own application requirements and quality benchmarks.

## 7. Limitations

- Model performance changes over time.
- Benchmark performance does not guarantee application-specific quality.
- Different prompts can produce different results.
- Pricing and quality are separate evaluation dimensions.
- Tier recommendations require periodic review.