import { Router } from "express";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";
import { prisma } from "../lib/prisma.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler, AppError } from "../middleware/error.js";
import { requireAuth, requireRole, requireCsrf } from "../middleware/auth.js";

export const workerRouter = Router();
workerRouter.use(requireAuth, requireRole("WORKER"));

const uploadDir = path.resolve("server/uploads");
fs.mkdirSync(uploadDir, { recursive: true });
const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => cb(null, Date.now() + "-fix-" + Math.round(Math.random()*1e6) + path.extname(file.originalname || ".jpg").slice(0,8))
  }),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => /^image\/(jpeg|png|webp)$/.test(file.mimetype) ? cb(null,true) : cb(new AppError(400,"Only JPG, PNG, or WEBP images are allowed."))
});

workerRouter.get("/tasks", asyncHandler(async (req, res) => {
  const tasks = await prisma.complaint.findMany({
    where: { workerId: req.user.id },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: { citizen: { select: { name: true, phone: true } } }
  });
  res.json({ tasks });
}));

workerRouter.get("/tasks/:id", asyncHandler(async (req, res) => {
  const task = await prisma.complaint.findFirst({
    where: { id: req.params.id, workerId: req.user.id },
    include: { citizen: { select: { name: true, phone: true } }, logs: { orderBy: { createdAt: "asc" }, include: { byUser: { select: { name: true, role: true } } } } }
  });
  if (!task) throw new AppError(404, "Task not found.");
  res.json({ task });
}));

const updateSchema = z.object({
  body: z.object({ status: z.enum(["IN_PROGRESS","RESOLVED"]), note: z.string().trim().max(500).optional().or(z.literal("")) }),
  params: z.object({ id: z.string().min(1) }), query: z.any()
});
workerRouter.patch("/tasks/:id", requireCsrf, upload.single("photo"), validate(updateSchema), asyncHandler(async (req, res) => {
  const { status, note } = req.valid.body;
  const existing = await prisma.complaint.findFirst({ where: { id: req.params.id, workerId: req.user.id } });
  if (!existing) throw new AppError(404, "Task not found.");
  if (existing.status === "RESOLVED" || existing.status === "REJECTED") throw new AppError(400, "This task is already closed.");
  const resolutionPhotoUrl = req.file ? `/uploads/${req.file.filename}` : existing.resolutionPhotoUrl;
  const task = await prisma.complaint.update({
    where: { id: existing.id },
    data: {
      status,
      resolutionNote: note || existing.resolutionNote,
      resolutionPhotoUrl,
      resolvedAt: status === "RESOLVED" ? new Date() : existing.resolvedAt,
      logs: { create: { fromStatus: existing.status, toStatus: status, note: note || null, byUserId: req.user.id } }
    }
  });
  res.json({ task });
}));
