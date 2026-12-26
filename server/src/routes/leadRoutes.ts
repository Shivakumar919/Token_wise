import { Router } from "express";
import { handleCreateLead } from "../controllers/leadController.js";
import { leadRateLimit } from "../middleware/rateLimit.js";

const router = Router();
router.post("/", leadRateLimit, handleCreateLead);
export default router;
