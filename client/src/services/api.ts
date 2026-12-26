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


export interface LeadCapturePayload {
  email: string;
  company?: string;
  role?: string;
  monthlySpend?: "below_50" | "50_200" | "200_1000" | "1000_5000" | "above_5000";
}

export async function saveLeadAndReportAPI(
  lead: LeadCapturePayload,
  reportData: Record<string, unknown>
): Promise<{
  success: boolean;
  emailSent?: boolean;
  reportUrl?: string;
  error?: string;
}> {
  try {
    const leadRes = await fetch(`${API_BASE_URL}/api/leads`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(lead),
    });
    const leadJson = (await leadRes.json()) as {
      success?: boolean;
      lead?: { id?: string };
      error?: string;
    };
    if (!leadRes.ok || !leadJson.success) {
      return { success: false, error: leadJson.error ?? "Failed to save lead" };
    }

    const reportRes = await fetch(`${API_BASE_URL}/api/reports`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        leadId: leadJson.lead?.id,
        email: lead.email,
        reportData,
      }),
    });
    const reportJson = (await reportRes.json()) as {
      success?: boolean;
      emailSent?: boolean;
      reportUrl?: string;
      error?: string;
    };
    if (!reportRes.ok || !reportJson.success) {
      return { success: false, error: reportJson.error ?? "Failed to save report" };
    }

    return {
      success: true,
      emailSent: reportJson.emailSent,
      reportUrl: reportJson.reportUrl,
    };
  } catch (err) {
    return {
      success: false,
      error: err instanceof Error ? err.message : "Network error",
    };
  }
}
