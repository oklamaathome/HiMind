import path from "path";
import { fileURLToPath } from "url";
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
import morgan from "morgan";
import helmet from "helmet";

/* ROUTES */
import authRoutes from "./routes/authRoutes.js";
import consultationRoutes from "./routes/consultationRoutes.js";
import sessionRoutes from "./routes/sessionRoutes.js";
import testRoutes from "./routes/testRoutes.js";
import serviceRoutes from "./routes/serviceRoutes.js"; // ✅ added
import chatbotRoutes from "./routes/chatbotRoutes.js";

/* CONFIG */
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, "../.env") });
dotenv.config();

const app = express();

/* =========================
   SECURITY + MIDDLEWARE
========================= */

app.set("trust proxy", 1);
// CSP off: the SPA loads remote images/fonts and runs over plain HTTP on the VPS.
app.use(helmet({ contentSecurityPolicy: false, crossOriginEmbedderPolicy: false, crossOriginOpenerPolicy: false, originAgentCluster: false }));
app.use(morgan("dev"));

const allowedOrigins = [
  "http://localhost:5173",
  "http://localhost:5174",
  ...String(process.env.CORS_ORIGINS || "")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean),
];

app.use(
  cors({
    origin: (origin, cb) => cb(null, !origin || allowedOrigins.includes(origin)),
    credentials: true,
  })
);

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

/* =========================
   BASE PREFIX
========================= */

const API_PREFIX = "/api";

if (!process.env.SERVE_FRONTEND_DIR) {
  app.get("/", (req, res) => {
    res.send("HiMind Backend Running 🚀");
  });
}

/* =========================
   ROUTES
========================= */

app.use(`${API_PREFIX}/auth`, authRoutes);
app.use(`${API_PREFIX}/consultations`, consultationRoutes);
app.use(`${API_PREFIX}/sessions`, sessionRoutes);
app.use(`${API_PREFIX}/tests`, testRoutes);
app.use(`${API_PREFIX}/services`, serviceRoutes); // ✅ FIXED STEP 3
app.use(`${API_PREFIX}/chatbot`, chatbotRoutes);

/* =========================
   HEALTH CHECK
========================= */

app.get(`${API_PREFIX}/health`, async (req, res) => {
  let emotionService = "not_configured";
  const base = process.env.EMOTION_SERVICE_URL?.trim().replace(/\/+$/, "");
  if (base) {
    try {
      const r = await fetch(`${base}/health`, { signal: AbortSignal.timeout(2000) });
      emotionService = r.ok ? (await r.json()).status ?? "ok" : `http_${r.status}`;
    } catch {
      emotionService = "unreachable";
    }
  }
  res.json({
    success: true,
    message: "Backend is healthy ✅",
    database: mongoose.connection.readyState === 1 ? "connected" : "disconnected",
    emotionService,
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY?.trim()),
    time: new Date(),
  });
});

/* =========================
   FRONTEND (production: Express serves the built SPA on the same port)
========================= */

const FRONTEND_DIR = process.env.SERVE_FRONTEND_DIR
  ? path.resolve(__dirname, process.env.SERVE_FRONTEND_DIR)
  : null;

if (FRONTEND_DIR) {
  app.use(express.static(FRONTEND_DIR, { maxAge: "7d", index: false }));
  app.get(/^(?!\/api\/).*/, (req, res) => {
    res.sendFile(path.join(FRONTEND_DIR, "index.html"));
  });
}

/* =========================
   404 HANDLER
========================= */

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "Route not found ❌",
  });
});

/* =========================
   ERROR HANDLER
========================= */

app.use((err, req, res, next) => {
  console.error("🔥 Server Error:", err);

  res.status(500).json({
    success: false,
    message: "Internal Server Error",
  });
});

/* =========================
   DB CONNECTION
========================= */

// Never crash the API if Atlas is unreachable: the chatbot still works without the DB.
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 });
    console.log("MongoDB Connected ✅");
  } catch (err) {
    console.error("MongoDB Connection Error ❌ (retrying in 15s)", err.message);
    setTimeout(connectDB, 15000);
  }
};

/* =========================
   START SERVER
========================= */

const PORT = process.env.PORT || 5000;
const argPath = process.argv[1] ? path.resolve(process.argv[1]) : "";
const isDirectRun =
  argPath === __filename ||
  `${argPath}.js` === __filename ||
  process.env.pm_id !== undefined ||
  process.env.HIMIND_START === "1";

if (isDirectRun) {
  app.listen(PORT, process.env.HOST || "0.0.0.0", () => {
    console.log(`Server running on port ${PORT} 🚀`);
  });
  connectDB();
}

export default app;