import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import agentsRouter from "./routes/agents.js";
import runsRouter from "./routes/runs.js";

const PORT = Number(process.env.PORT) || 3001;
const CORS_ORIGIN = process.env.CORS_ORIGIN || "http://localhost:3000";

const app = express();

app.use(cors({ origin: CORS_ORIGIN }));
app.use(express.json({ limit: "1mb" }));

const runLimiter = rateLimit({
  windowMs: 60_000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many run requests. Please slow down." },
});

app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/agents", agentsRouter);
app.use("/api/runs", runsRouter);
app.use("/api/runs", runLimiter);

app.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
