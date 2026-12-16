import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import { prisma } from "./lib/prisma.js";
import { sha256 } from "./lib/crypto.js";
import { cloudinaryDeliveryUrl } from "./lib/upload.js";
import { authRouter } from "./routes/auth.js";
import { complaintRouter } from "./routes/complaints.js";
import { adminRouter } from "./routes/admin.js";
import { workerRouter } from "./routes/worker.js";
import { publicRouter } from "./routes/public.js";
import { errorHandler, asyncHandler } from "./middleware/error.js";
import { validateProductionConfig } from "./lib/config.js";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const origins = (process.env.CLIENT_ORIGIN || "http://localhost:5173").split(",").map((s) => s.trim()).filter(Boolean);
const isProd = process.env.NODE_ENV === "production";

if (isProd) validateProductionConfig(process.env.CLIENT_ORIGIN);

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({
  origin(origin, cb) {
    if (!origin || origins.includes(origin)) return cb(null, true);
    return cb(null, false);
  },
  credentials: true,
  methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "X-CSRF-Token"],
}));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

// Uploaded photos may contain private evidence; require an active session with access to the related complaint.
async function authorizedComplaintForFile(req, fileRef) {
  const token = req.cookies?.ritvya_session;
  if (!token) return { status: 401, error: "Please log in." };
  const session = await prisma.session.findUnique({ where: { tokenHash: sha256(token) }, include: { user: true } });
  if (!session || session.expiresAt < new Date() || !session.user.isActive) return { status: 401, error: "Session expired. Please log in again." };
  const where = session.user.role === "ADMIN"
    ? { OR: [{ photoUrl: fileRef }, { resolutionPhotoUrl: fileRef }] }
    : session.user.role === "WORKER"
      ? { OR: [{ photoUrl: fileRef, workerId: session.user.id }, { resolutionPhotoUrl: fileRef, workerId: session.user.id }] }
      : { OR: [{ photoUrl: fileRef, citizenId: session.user.id }, { resolutionPhotoUrl: fileRef, citizenId: session.user.id }] };
  const allowed = await prisma.complaint.findFirst({ where, select: { id: true } });
  if (!allowed) return { status: 404, error: "File not found." };
  return { ok: true };
}

app.get("/uploads/cloud/:id", asyncHandler(async (req, res) => {
  const id = String(req.params.id || "");
  if (!id || id.includes("..")) return res.status(404).json({ error: "File not found." });
  const ref = `/uploads/cloud/${encodeURIComponent(id)}`;
  const authz = await authorizedComplaintForFile(req, ref);
  if (!authz.ok) return res.status(authz.status).json({ error: authz.error });
  const upstream = await fetch(cloudinaryDeliveryUrl(id), { signal: AbortSignal.timeout(15000) });
  if (!upstream.ok) return res.status(404).json({ error: "File not found." });
  res.set("Cache-Control", "private, no-store");
  res.set("Content-Type", upstream.headers.get("content-type") || "application/octet-stream");
  const buf = Buffer.from(await upstream.arrayBuffer());
  res.end(buf);
}));

app.get("/uploads/:name", asyncHandler(async (req, res) => {
  const name = path.basename(String(req.params.name || ""));
  const safeName = /^[a-f0-9]{48}\.(jpg|png|webp)$/.test(name) || /^\d{13}-\d{1,7}\.(jpg|png|webp)$/.test(name);
  if (name !== req.params.name || !safeName) return res.status(404).json({ error: "File not found." });
  const file = "/uploads/" + name;
  const authz = await authorizedComplaintForFile(req, file);
  if (!authz.ok) return res.status(authz.status).json({ error: authz.error });
  res.sendFile(path.join(__dirname, "../uploads", name), { headers: { "Cache-Control": "private, no-store" } });
}));

app.get("/api/health", asyncHandler(async (_req, res) => {
  let db = "ok";
  try { await prisma.$queryRaw`SELECT 1`; } catch { db = "unavailable"; }
  const ok = db === "ok";
  res.status(ok ? 200 : 503).json({ ok, name: "RITVYA API", env: process.env.NODE_ENV || "development", db, time: new Date().toISOString() });
}));
app.use("/api/auth", authRouter);
app.use("/api/complaints", complaintRouter);
app.use("/api/admin", adminRouter);
app.use("/api/worker", workerRouter);
app.use("/api/public", publicRouter);
app.use((_req, res) => res.status(404).json({ error: "Not found." }));
app.use(errorHandler);

const port = Number(process.env.PORT || 4000);
let server;

function safeError(err) {
  return String(err?.message || err)
    .replace(/(postgres(?:ql)?:\/\/)[^@\s]+@/gi, "$1***@")
    .replace(/(token=)[^\s&]+/gi, "$1***");
}

async function start() {
  try { await prisma.$connect(); }
  catch (e) { console.error("Database connection failed."); console.error(safeError(e)); process.exit(1); }
  server = app.listen(port, "0.0.0.0", () => console.log("RITVYA API listening on :" + port));
}

async function shutdown(signal) {
  console.log(`Shutting down (${signal})...`);
  if (server) server.close(async () => { await prisma.$disconnect().catch(() => {}); process.exit(0); });
  else { await prisma.$disconnect().catch(() => {}); process.exit(0); }
  setTimeout(() => process.exit(1), 10000).unref();
}
["SIGINT", "SIGTERM"].forEach((s) => process.on(s, () => shutdown(s)));
start();
