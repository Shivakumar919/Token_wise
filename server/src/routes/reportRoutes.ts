import { Router } from "express";
import { handleCreateReport, handleGetReport } from "../controllers/reportController.js";
import {
  handleDisablePublicReport,
  handleGetOgImage,
  handleGetPublicReport,
  handleShareReport,
} from "../controllers/publicReportController.js";

const router = Router();
router.post("/share", handleShareReport);
router.get("/public/:id", handleGetPublicReport);
router.get("/public/:id/og-image", handleGetOgImage);
router.delete("/share/:id", handleDisablePublicReport);

router.post("/", handleCreateReport);
router.get("/:token", handleGetReport);
export default router;
