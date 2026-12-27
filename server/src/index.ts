
import "dotenv/config";
import express from "express";
import cors from "cors";

import aiRoutes from "./routes/ai.routes.js";
import leadRoutes from "./routes/leadRoutes.js";
import reportRoutes from "./routes/reportRoutes.js";

import { handlePublicReportMetaHtml } from "./controllers/publicReportController.js";
import { isSupabaseConfigured, supabase } from "./config/supabase.js";

const app = express();

// Middleware
app.use(
  cors({
    origin:
      process.env.CLIENT_ORIGIN ??
      process.env.FRONTEND_URL ??
      "http://localhost:5173",
  })
);

app.use(express.json({ limit: "50kb" }));

// TEMP DEBUG: Log incoming requests and outgoing responses in terminal (remove after testing)
app.use((req, res, next) => {
  const start = Date.now();
  console.log(`[REQ] ${req.method} ${req.originalUrl}`, req.body && Object.keys(req.body).length ? req.body : "");
  const originalJson = res.json.bind(res);
  res.json = (body) => {
    console.log(`[RES] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${Date.now() - start}ms)`, body);
    return originalJson(body);
  };
  next();
});

// Health check
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "tokenwise-api",
  });
});

// Supabase connection test
app.get("/api/test-db", async (_req, res) => {
  try {
    if (!isSupabaseConfigured() || !supabase) {
      res.status(503).json({
        success: false,
        error: "Supabase is not configured",
      });
      return;
    }

    const { error } = await supabase
      .from("leads")
      .select("id")
      .limit(1);

    if (error) {
      res.status(500).json({
        success: false,
        error: error.message,
      });
      return;
    }

    res.json({
      success: true,
      message: "Supabase connected successfully",
    });
  } catch (error) {
    console.error("Database test error:", error);

    res.status(500).json({
      success: false,
      error: "Database connection test failed",
    });
  }
});

// API routes
app.use("/api/ai", aiRoutes);
app.use("/api/leads", leadRoutes);
app.use("/api/reports", reportRoutes);

// Public report metadata
app.get("/report/:id", handlePublicReportMetaHtml);

// Error handler
app.use(
  (
    err: Error,
    _req: express.Request,
    res: express.Response,
    _next: express.NextFunction
  ) => {
    console.error("Server error:", err.message);

    res.status(500).json({
      success: false,
      error: "Internal server error",
    });
  }
);

// Start server
const PORT = Number(process.env.PORT) || 5000;

app.listen(PORT, "0.0.0.0", () => {
  console.log(`TokenWise server running on port ${PORT}`);
});
