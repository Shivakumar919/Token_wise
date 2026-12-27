import { GoogleGenAI } from "@google/genai";
import {
  ExtractionResponseSchema,
  type ExtractionResponse,
} from "../schemas/extraction.schema.js";

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;
const MODEL_ID = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";

const SYSTEM_INSTRUCTION = [
  "You extract structured LLM workload specifications from plain English.",
  "Return ONLY valid JSON matching: { workloads: [...], assumptions: [...] }.",
  "Allowed providers: OpenAI, Anthropic, Google Gemini, Mistral, DeepSeek, Groq.",
  "Allowed taskType: chat, classification, summarization, extraction, code, other.",
  "Allowed qualityRequirement: frontier, good_enough, strict.",
  "Use null for unknown numeric/enum fields instead of inventing numbers.",
  "List every field you guessed or defaulted in inferredFields.",
  "Never calculate or output dollar costs.",
].join(" ");

export type ExtractionResult =
  | { ok: true; data: ExtractionResponse; manualFallback: false }
  | { ok: false; manualFallback: true; reason: string };

export async function extractWorkloadsFromText(
  description: string
): Promise<ExtractionResult> {
  if (!ai) {
    return {
      ok: false,
      manualFallback: true,
      reason: "GEMINI_API_KEY is not configured on the server.",
    };
  }

  try {
    const response = await ai.models.generateContent({
      model: MODEL_ID,
      contents: `${SYSTEM_INSTRUCTION}\n\nUser workload description:\n${description}`,
      config: {
        responseMimeType: "application/json",
      },
    });

    const rawText = response.text?.trim();
    if (!rawText) {
      return { ok: false, manualFallback: true, reason: "Gemini returned an empty response." };
    }

    let rawJson: unknown;
    try {
      rawJson = JSON.parse(rawText);
    } catch {
      return { ok: false, manualFallback: true, reason: "Gemini returned invalid JSON." };
    }

    const parsed = ExtractionResponseSchema.safeParse(rawJson);
    if (!parsed.success) {
      // TEMP DEBUG: Log Zod validation failure details (remove after testing)
      // console.error("[TEMP DEBUG] Zod validation failed:", JSON.stringify(parsed.error.flatten(), null, 2));
      // console.error("[TEMP DEBUG] Raw Gemini JSON:", JSON.stringify(rawJson, null, 2));
      // check if the error is due to missing required fields or incorrect types
      return {
        ok: false,
        manualFallback: true,
        reason: "Extracted JSON failed Zod schema validation.",
      };
    }

    return { ok: true, data: parsed.data, manualFallback: false };
  } catch (err) {
    return {
      ok: false,
      manualFallback: true,
      reason: err instanceof Error ? err.message : "Gemini extraction request failed.",
    };
  }
}