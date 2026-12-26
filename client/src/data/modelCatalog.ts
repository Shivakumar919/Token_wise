import type { ModelOption, ProviderName } from "../types/workload";

export const MODEL_CATALOG: Record<ProviderName, ModelOption[]> = {
  OpenAI: [
    { id: "gpt-4o", name: "GPT-4o", tier: "flagship" },
    { id: "gpt-4o-mini", name: "GPT-4o mini", tier: "mid" },
    { id: "gpt-4.1-nano", name: "GPT-4.1 nano", tier: "small" },
  ],
  Google: [
    { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro", tier: "flagship" },
    { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", tier: "mid" },
    { id: "gemini-2.5-flash-lite", name: "Gemini 2.5 Flash-Lite", tier: "small" },
  ],
  xAI: [
    { id: "grok-3", name: "Grok 3", tier: "flagship" },
    { id: "grok-3-mini", name: "Grok 3 Mini", tier: "mid" },
  ],
  Anthropic: [
    { id: "claude-sonnet-4", name: "Claude Sonnet 4", tier: "flagship" },
    { id: "claude-3-5-sonnet", name: "Claude 3.5 Sonnet", tier: "mid" },
    { id: "claude-3-5-haiku", name: "Claude 3.5 Haiku", tier: "small" },
  ],
  "Google Gemini": [
    { id: "gemini-2.5-pro", name: "Gemini 2.5 Pro", tier: "flagship" },
    { id: "gemini-2.5-flash", name: "Gemini 2.5 Flash", tier: "mid" },
    { id: "gemini-2.0-flash-lite", name: "Gemini 2.0 Flash-Lite", tier: "small" },
  ],
  Mistral: [
    { id: "mistral-large-latest", name: "Mistral Large", tier: "flagship" },
    { id: "mistral-medium-latest", name: "Mistral Medium", tier: "mid" },
    { id: "mistral-small-latest", name: "Mistral Small", tier: "small" },
  ],
  DeepSeek: [
    { id: "deepseek-reasoner", name: "DeepSeek R1", tier: "flagship" },
    { id: "deepseek-chat", name: "DeepSeek V3", tier: "mid" },
    { id: "deepseek-chat-lite", name: "DeepSeek Lite", tier: "small" },
  ],
  Groq: [
    { id: "llama-3.3-70b-versatile", name: "Llama 3.3 70B", tier: "flagship" },
    { id: "mixtral-8x7b-32768", name: "Mixtral 8x7B", tier: "mid" },
    { id: "llama-3.1-8b-instant", name: "Llama 3.1 8B", tier: "small" },
  ],
};

export const PROVIDERS = Object.keys(MODEL_CATALOG) as ProviderName[];