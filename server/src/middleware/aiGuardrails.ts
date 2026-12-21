import type { Request, Response, NextFunction } from "express";
import { z } from "zod";

const ipHits = new Map<string, { count: number; windowStart: number }>();
const dailySpend = new Map<string, number>();

const WINDOW_MS = 60_000;
const MAX_REQUESTS_PER_MIN = 20;

export const ExtractRequestSchema = z.object({
  text: z.string().trim().min(5, "Describe at least one workload.").max(2000),
});

export function aiRateLimit(req: Request, res: Response, next: NextFunction) {
  const ip = req.ip || req.socket.remoteAddress || "unknown";
  const now = Date.now();
  const entry = ipHits.get(ip);

  if (!entry || now - entry.windowStart > WINDOW_MS) {
    ipHits.set(ip, { count: 1, windowStart: now });
    return next();
  }

  if (entry.count >= MAX_REQUESTS_PER_MIN) {
    return res.status(429).json({
      error: "Rate limit exceeded. Wait a minute or use the manual workload form.",
      manualFallback: true,
    });
  }

  entry.count += 1;
  return next();
}

export function checkDailyAiCap(req: Request, res: Response, next: NextFunction) {
  const capUsd = Number(process.env.DAILY_AI_SPEND_CAP_USD ?? 5);
  const todayUtc = new Date().toISOString().slice(0, 10);
  const spent = dailySpend.get(todayUtc) ?? 0;

  if (spent >= capUsd) {
    return res.status(429).json({
      error: `Daily AI extraction budget ($${capUsd.toFixed(2)}) reached. Switch to the manual form.`,
      manualFallback: true,
    });
  }

  res.locals.dayUtc = todayUtc;
  return next();
}

export function recordEstimatedAiSpend(dayUtc: string, promptChars: number) {
  // Conservative estimate for short extraction calls so cap stays safe
  const estimatedUsd = Math.max(0.0005, (promptChars / 4 / 1_000_000) * 1.5);
  const current = dailySpend.get(dayUtc) ?? 0;
  dailySpend.set(dayUtc, current + estimatedUsd);
}