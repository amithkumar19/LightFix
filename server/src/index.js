import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import { prisma } from "./lib/prisma.js";
import { sha256 } from "./lib/crypto.js";
import { authRouter } from "./routes/auth.js";
import { complaintRouter } from "./routes/complaints.js";
import { adminRouter } from "./routes/admin.js";
import { workerRouter } from "./routes/worker.js";
import { publicRouter } from "./routes/public.js";
import { errorHandler, asyncHandler } from "./middleware/error.js";
import { validateProductionConfig } from "./lib/config.js";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));
const origin = process.env.CLIENT_ORIGIN || "http://localhost:5173";
const isProd = process.env.NODE_ENV === "production";

if (isProd) validateProductionConfig(origin);

app.disable("x-powered-by");
app.set("trust proxy", 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin, credentials: true, methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"], allowedHeaders: ["Content-Type", "X-CSRF-Token"] }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());

// Uploaded photos may contain private evidence; require an active session with access to the related complaint.
app.get("/uploads/:name", asyncHandler(async (req, res) => {
  const name = path.basename(String(req.params.name || ""));
  const safeName = /^[a-f0-9]{48}\.(jpg|png|webp)$/.test(name) || /^\d{13}-\d{1,7}\.(jpg|png|webp)$/.test(name);
  if (name !== req.params.name || !safeName) return res.status(404).json({ error: "File not found." });
  const token = req.cookies?.ritvya_session;
  if (!token) return res.status(401).json({ error: "Please log in." });
  const session = await prisma.session.findUnique({ where: { tokenHash: sha256(token) }, include: { user: true } });
  if (!session || session.expiresAt < new Date() || !session.user.isActive) return res.status(401).json({ error: "Session expired. Please log in again." });
  const file = "/uploads/" + name;
  const where = session.user.role === "ADMIN"
    ? { OR: [{ photoUrl: file }, { resolutionPhotoUrl: file }] }
    : session.user.role === "WORKER"
      ? { OR: [{ photoUrl: file, workerId: session.user.id }, { resolutionPhotoUrl: file, workerId: session.user.id }] }
      : { OR: [{ photoUrl: file, citizenId: session.user.id }, { resolutionPhotoUrl: file, citizenId: session.user.id }] };
  const allowed = await prisma.complaint.findFirst({ where, select: { id: true } });
  if (!allowed) return res.status(404).json({ error: "File not found." });
  res.sendFile(path.join(__dirname, "../uploads", name), { headers: { "Cache-Control": "private, no-store" } });
}));

app.get("/api/health", (_req, res) => res.json({ ok: true, name: "RITVYA API" }));
app.use("/api/auth", authRouter);
app.use("/api/complaints", complaintRouter);
app.use("/api/admin", adminRouter);
app.use("/api/worker", workerRouter);
app.use("/api/public", publicRouter);
app.use((_req, res) => res.status(404).json({ error: "Not found." }));
app.use(errorHandler);

const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log("RITVYA API listening on :" + port));
