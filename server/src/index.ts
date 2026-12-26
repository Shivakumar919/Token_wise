import "dotenv/config";
import express from "express";
import cors from "cors";
import aiRoutes from "./routes/ai.routes.js";
import leadRoutes from "./routes/leadRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";
import { handlePublicReportMetaHtml } from "./controllers/publicReportController.js";
import { isSupabaseConfigured, supabase } from "./config/supabase.js";

const app = express();
app.use(cors({ origin: process.env.CLIENT_ORIGIN ?? process.env.FRONTEND_URL ?? "http://localhost:5173" }));
app.use(express.json({ limit: "50kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", service: "tokenwise-api" });
});

app.get("/api/test-db", async (_req, res) => {
  if (!isSupabaseConfigured() || !supabase) {
    res.status(503).json({
      success: false,
      error: "Supabase is not configured. Set SUPABASE_URL and SUPABASE_SECRET_KEY in server/.env",
    });
    return;
  }

  const { error } = await supabase.from("leads").select("id").limit(1);
  if (error) {
    res.status(500).json({ success: false, error: error.message });
    return;
  }

  res.json({ success: true, message: "Supabase connected successfully" });
});

app.use("/api/ai", aiRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/reports", reportRoutes);
app.get("/report/:id", handlePublicReportMetaHtml);

const port = Number(process.env.PORT ?? 5000);
app.listen(port, () => {
  console.log(`TokenWise server listening on http://localhost:${port}`);
});
