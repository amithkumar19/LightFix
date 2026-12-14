import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import path from "path";
import { fileURLToPath } from "url";
import { authRouter } from "./routes/auth.js";
import { complaintRouter } from "./routes/complaints.js";
import { adminRouter } from "./routes/admin.js";
import { workerRouter } from "./routes/worker.js";
import { publicRouter } from "./routes/public.js";
import { errorHandler } from "./middleware/error.js";

const app = express();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:5173", credentials: true }));
app.use(express.json({ limit: "1mb" }));
app.use(cookieParser());
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

app.get("/api/health", (_req, res) => res.json({ ok: true, name: "RITVYA API" }));
app.use("/api/auth", authRouter);
app.use("/api/complaints", complaintRouter);
app.use("/api/admin", adminRouter);
app.use("/api/worker", workerRouter);
app.use("/api/public", publicRouter);
app.use(errorHandler);

const port = Number(process.env.PORT || 4000);
app.listen(port, () => console.log(`RITVYA API listening on :${port}`));
