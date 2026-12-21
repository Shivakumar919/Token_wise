import { Router } from "express";
import { handleExtractWorkloads } from "../controllers/ai.controller.js";
import { aiRateLimit, checkDailyAiCap } from "../middleware/aiGuardrails.js";

const router = Router();
router.post("/extract", aiRateLimit, checkDailyAiCap, handleExtractWorkloads);
export default router;