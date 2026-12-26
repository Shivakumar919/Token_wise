import { Router } from "express";
import { handleCreateReport, handleGetReport } from "../controllers/reportController.js";

const router = Router();
router.post("/", handleCreateReport);
router.get("/:token", handleGetReport);
export default router;
