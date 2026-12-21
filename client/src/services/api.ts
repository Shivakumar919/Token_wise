import type { Workload } from "../types/workload";

export interface ExtractedWorkloadDraft extends Partial<Workload> {
  inferredFields?: string[];
}

export interface ExtractApiResponse {
  workloads: ExtractedWorkloadDraft[];
  assumptions: string[];
  manualFallback: boolean;
  reason?: string;
}

const API_BASE_URL = (
  import.meta.env.VITE_API_URL ?? "http://localhost:5000"
).replace(/\/+$/, "");

export async function extractWorkloadsAPI(
  text: string
): Promise<ExtractApiResponse> {
  const trimmed = text.trim();
  if (trimmed.length < 5) {
    return {
      workloads: [],
      assumptions: [],
      manualFallback: true,
      reason: "Enter at least 5 characters to extract workloads.",
    };
  }

  try {
    const response = await fetch(`${API_BASE_URL}/api/ai/extract`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: trimmed }),
    });

    if (!response.ok) {
      let reason = `Server responded with HTTP ${response.status}.`;
      try {
        const errBody = (await response.json()) as {
          error?: string;
          reason?: string;
        };
        reason = errBody.error ?? errBody.reason ?? reason;
      } catch {
        // Ignore non-JSON error bodies
      }
      return {
        workloads: [],
        assumptions: [],
        manualFallback: true,
        reason,
      };
    }

    const data = (await response.json()) as Partial<ExtractApiResponse>;
    const workloads = Array.isArray(data.workloads) ? data.workloads : [];
    const manualFallback = Boolean(data.manualFallback) || workloads.length === 0;

    return {
      workloads,
      assumptions: Array.isArray(data.assumptions) ? data.assumptions : [],
      manualFallback,
      reason: data.reason,
    };
  } catch (error) {
    return {
      workloads: [],
      assumptions: [],
      manualFallback: true,
      reason:
        error instanceof Error
          ? `Network error: ${error.message}`
          : "Unable to reach the extraction API.",
    };
  }
}