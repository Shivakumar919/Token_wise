

## UI & Intake Flow (Updated)
- **Minimalist White ChatGPT-Style Layout**: Left sidebar for saved profile history (`localStorage`), main workspace with **Overview**, **Comparison**, and **Zod Schema** tabs, and a bottom input bar with **Text Prompt** and **Input Form** modes.
- **Plain-English Intake → Zod Schema → Review**: Text descriptions are extracted via `/api/ai/extract` (with automatic deterministic fallback `parseTextToWorkloadFallback` if AI fails), validated against `WorkloadZodSchema`, and presented in the **Zod Schema** tab for review/editing and multi-line additions before calculating.
- **Optimization Lever Order**: `1. Model Downgrade → 2. Prompt Caching → 3. Batch Pricing → 4. Smart Routing → 5. Committed Capacity (20% off)`.
