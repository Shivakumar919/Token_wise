import type { Request, Response } from "express";
import {
  createReport,
  getReportByToken,
  ReportPayloadSchema,
} from "../services/reportService.js";
import { sendReportEmail } from "../services/emailService.js";

export async function handleCreateReport(req: Request, res: Response) {
  const parsed = ReportPayloadSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid report payload",
    });
    return;
  }

  try {
    const report = await createReport(parsed.data);
    const baseUrl = (
      process.env.FRONTEND_URL ??
      req.get("origin") ??
      "http://localhost:5173"
    ).replace(/\/+$/, "");

    let emailStatus: { sent: boolean; reason?: string; reportUrl: string } = {
      sent: false,
      reportUrl: `${baseUrl}/?report=${encodeURIComponent(report.token)}`,
    };

    if (parsed.data.email) {
      try {
        emailStatus = await sendReportEmail(parsed.data.email, report.token, baseUrl);
      } catch (emailErr) {
        emailStatus = {
          sent: false,
          reason: emailErr instanceof Error ? emailErr.message : "Email delivery failed",
          reportUrl: emailStatus.reportUrl,
        };
      }
    }

    res.status(201).json({
      success: true,
      reportId: report.id,
      expiresAt: report.expiresAt,
      emailSent: emailStatus.sent,
      emailReason: emailStatus.reason,
      reportUrl: emailStatus.reportUrl,
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      error: err instanceof Error ? err.message : "Failed to save report",
    });
  }
}

export async function handleGetReport(req: Request, res: Response) {
  const rawToken = typeof req.params.token === "string" ? req.params.token.trim() : "";
  if (!rawToken || rawToken.length < 16) {
    res.status(400).json({ success: false, error: "Invalid report token" });
    return;
  }

  try {
    const report = await getReportByToken(rawToken);
    if (!report) {
      res.status(404).json({
        success: false,
        error: "Report not found or link has expired",
      });
      return;
    }

    res.json({ success: true, report });
  } catch (err) {
    res.status(503).json({
      success: false,
      error: err instanceof Error ? err.message : "Failed to retrieve report",
    });
  }
}
