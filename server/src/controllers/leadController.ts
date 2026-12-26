import type { Request, Response } from "express";
import { createLead, LeadInputSchema } from "../services/leadService.js";

export async function handleCreateLead(req: Request, res: Response) {
  const parsed = LeadInputSchema.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({
      success: false,
      error: parsed.error.issues[0]?.message ?? "Invalid lead input",
    });
    return;
  }

  try {
    const lead = await createLead(parsed.data);
    res.status(201).json({ success: true, lead });
  } catch (err) {
    res.status(503).json({
      success: false,
      error: err instanceof Error ? err.message : "Failed to save lead",
    });
  }
}
