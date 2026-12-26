import type { Request, Response } from "express";
import {
  createPublicReport,
  disablePublicReport,
  getPublicReport,
} from "../services/publicReportService.js";

function formatCompactTokens(tokens: number): string {
  if (tokens >= 1_000_000_000) return `${(tokens / 1_000_000_000).toFixed(1)}B`;
  if (tokens >= 1_000_000) return `${(tokens / 1_000_000).toFixed(1)}M`;
  if (tokens >= 1_000) return `${(tokens / 1_000).toFixed(1)}K`;
  return String(tokens);
}

export async function handleShareReport(req: Request, res: Response) {
  try {
    const body = (req.body && typeof req.body === "object" ? req.body : {}) as Record<string, unknown>;
    const report = await createPublicReport(body);
    const frontendUrl = (process.env.FRONTEND_URL ?? "http://localhost:5173").replace(/\/+$/, "");
    res.status(201).json({
      success: true,
      publicId: report.id,
      publicUrl: `${frontendUrl}/report/${report.id}`,
      report,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: err instanceof Error ? err.message : "Failed to create public report",
    });
  }
}

export async function handleGetPublicReport(req: Request, res: Response) {
  const id = typeof req.params.id === "string" ? req.params.id.trim() : "";
  if (!id) {
    res.status(400).json({ success: false, error: "Missing report ID" });
    return;
  }

  const report = await getPublicReport(id);
  if (!report) {
    res.status(404).json({ success: false, error: "Public report not found or disabled" });
    return;
  }

  res.json({ success: true, report });
}

export async function handleDisablePublicReport(req: Request, res: Response) {
  const id = typeof req.params.id === "string" ? req.params.id.trim() : "";
  if (!id) {
    res.status(400).json({ success: false, error: "Missing report ID" });
    return;
  }

  await disablePublicReport(id);
  res.json({ success: true, message: "Public sharing disabled" });
}

export async function handleGetOgImage(req: Request, res: Response) {
  const id = typeof req.params.id === "string" ? req.params.id.trim() : "";
  const report = id ? await getPublicReport(id) : null;

  const savings = report
    ? `$${report.monthlySavings.toLocaleString(undefined, { maximumFractionDigits: 0 })}/month`
    : "$0/month";
  const modelsCount = report ? String(report.modelsAnalyzed) : "1";
  const tokenVol = report ? formatCompactTokens(report.monthlyTokenVolume) : "0";
  const pct = report ? `${report.reductionPct.toFixed(1)}%` : "0%";

  const svg = `
<svg width="1200" height="630" viewBox="0 0 1200 630" fill="none" xmlns="http://www.w3.org/2000/svg">
  <rect width="1200" height="630" fill="#FFFFFF"/>
  <rect x="48" y="48" width="1104" height="534" rx="24" fill="#FAFAFA" stroke="#E5E5E5" stroke-width="2"/>
  <text x="96" y="120" fill="#171717" font-family="system-ui, -apple-system, sans-serif" font-size="28" font-weight="700">TokenWise</text>
  <text x="250" y="120" fill="#737373" font-family="system-ui, -apple-system, sans-serif" font-size="24" font-weight="500">AI Cost Report</text>
  <text x="96" y="210" fill="#737373" font-family="system-ui, -apple-system, sans-serif" font-size="20" font-weight="600" letter-spacing="2">THIS REPORT COULD SAVE</text>
  <text x="96" y="305" fill="#171717" font-family="system-ui, -apple-system, sans-serif" font-size="84" font-weight="800">${savings}</text>
  <text x="96" y="355" fill="#525252" font-family="system-ui, -apple-system, sans-serif" font-size="24">AI API cost optimization results</text>
  <rect x="96" y="405" width="300" height="110" rx="16" fill="#FFFFFF" stroke="#E5E5E5" stroke-width="2"/>
  <text x="124" y="445" fill="#737373" font-family="system-ui, -apple-system, sans-serif" font-size="18">Models analyzed</text>
  <text x="124" y="492" fill="#171717" font-family="system-ui, -apple-system, sans-serif" font-size="36" font-weight="700">${modelsCount}</text>
  <rect x="424" y="405" width="300" height="110" rx="16" fill="#FFFFFF" stroke="#E5E5E5" stroke-width="2"/>
  <text x="452" y="445" fill="#737373" font-family="system-ui, -apple-system, sans-serif" font-size="18">Token volume</text>
  <text x="452" y="492" fill="#171717" font-family="system-ui, -apple-system, sans-serif" font-size="36" font-weight="700">${tokenVol}</text>
  <rect x="752" y="405" width="300" height="110" rx="16" fill="#171717"/>
  <text x="780" y="445" fill="#A3A3A3" font-family="system-ui, -apple-system, sans-serif" font-size="18">Savings</text>
  <text x="780" y="492" fill="#FFFFFF" font-family="system-ui, -apple-system, sans-serif" font-size="36" font-weight="700">${pct}</text>
  <text x="96" y="555" fill="#737373" font-family="system-ui, -apple-system, sans-serif" font-size="18">Analyze your AI costs at tokenwise.com</text>
</svg>`.trim();

  res.setHeader("Content-Type", "image/svg+xml");
  res.setHeader("Cache-Control", "public, max-age=300");
  res.send(svg);
}

export async function handlePublicReportMetaHtml(req: Request, res: Response) {
  const id = typeof req.params.id === "string" ? req.params.id.trim() : "";
  const report = id ? await getPublicReport(id) : null;

  const savingsText = report
    ? `$${report.monthlySavings.toLocaleString(undefined, { maximumFractionDigits: 0 })}/month`
    : "AI Cost Savings";
  const title = `TokenWise Public Report — Save ${savingsText}`;
  const description = report
    ? `Analyzed ${report.modelsAnalyzed} model(s) with ${report.reductionPct.toFixed(1)}% potential monthly savings.`
    : "View AI API cost optimization results on TokenWise.";

  const apiBase = `${req.protocol}://${req.get("host")}`;
  const ogImageUrl = `${apiBase}/api/reports/public/${encodeURIComponent(id)}/og-image`;
  const frontendUrl = (process.env.FRONTEND_URL ?? "http://localhost:5173").replace(/\/+$/, "");
  const redirectUrl = `${frontendUrl}/report/${encodeURIComponent(id)}`;

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>${title}</title>
  <meta property="og:title" content="${title}" />
  <meta property="og:description" content="${description}" />
  <meta property="og:image" content="${ogImageUrl}" />
  <meta property="og:type" content="website" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${title}" />
  <meta name="twitter:description" content="${description}" />
  <meta name="twitter:image" content="${ogImageUrl}" />
  <meta http-equiv="refresh" content="0;url=${redirectUrl}" />
</head>
<body>
  <p>Redirecting to <a href="${redirectUrl}">${title}</a>...</p>
</body>
</html>`);
}
