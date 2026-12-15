import { Router } from "express";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import { prisma } from "../lib/prisma.js";
import { validate } from "../middleware/validate.js";
import { asyncHandler, AppError } from "../middleware/error.js";
import { requireAuth, requireRole, requireCsrf } from "../middleware/auth.js";
import { notify, assertTransition } from "../lib/workflow.js";
import { upload, saveApprovedImage } from "../lib/upload.js";

export const workerRouter = Router();
workerRouter.use(requireAuth, requireRole("WORKER"));
const body = (shape) => z.object({ body: z.object(shape), query: z.any(), params: z.any() });
const uploadLimiter = rateLimit({ windowMs: 60 * 60_000, max: 30, standardHeaders: true, legacyHeaders: false, handler: (_req, res) => res.status(429).json({ error: "Too many uploads. Try again later." }) });

workerRouter.get("/tasks", asyncHandler(async (req, res) => {
  const tasks = await prisma.complaint.findMany({ where: { workerId: req.user.id }, orderBy: { createdAt: "desc" }, include: { citizen: { select: { name: true, phone: true } } } });
  res.json({ tasks });
}));

workerRouter.get("/tasks/:id", asyncHandler(async (req, res) => {
  const task = await prisma.complaint.findFirst({ where: { id: req.params.id, workerId: req.user.id }, include: { citizen: { select: { name: true, phone: true } }, logs: { orderBy: { createdAt: "asc" }, include: { byUser: { select: { name: true, role: true } } } } } });
  if (!task) throw new AppError(404, "Task not found.");
  res.json({ task });
}));

const updateSchema = body({ status: z.enum(["IN_PROGRESS","RESOLUTION_SUBMITTED"]), note: z.string().trim().max(500).optional().or(z.literal("")) });
workerRouter.patch("/tasks/:id", requireCsrf, uploadLimiter, upload.single("photo"), validate(updateSchema), saveApprovedImage, asyncHandler(async (req, res) => {
  const { status, note } = req.valid.body;
  const c = await prisma.complaint.findFirst({ where: { id: req.params.id, workerId: req.user.id }, include: { citizen: { select: { id: true } } } });
  if (!c) throw new AppError(404, "Task not found.");
  assertTransition(c.status, status, note);
  if (status === "RESOLUTION_SUBMITTED" && !req.file) throw new AppError(400, "A completion photograph is required.");
  const resolutionPhotoUrl = req.file?.savedName ? `/uploads/${req.file.savedName}` : c.resolutionPhotoUrl;
  const updated = await prisma.$transaction([
    prisma.complaint.update({ where: { id: c.id }, data: {
      status, resolutionNote: note || c.resolutionNote, resolutionPhotoUrl,
      logs: { create: { fromStatus: c.status, toStatus: status, note: note || null, byUserId: req.user.id } },
    } }),
    notify(prisma, c.citizen.id, status === "RESOLUTION_SUBMITTED" ? "Repair submitted for verification" : "Repair started", `${c.trackingCode} — ${status.replaceAll("_"," ").toLowerCase()}`, `/citizen/complaints/${c.id}`),
    prisma.notification.create({ data: { userId: req.user.id, title: "Task updated", body: `${c.trackingCode} is now ${status.replaceAll("_"," ").toLowerCase()}.`, href: `/worker/tasks/${c.id}` } }),
  ]);
  res.json({ task: updated[0] });
}));

workerRouter.get("/notifications", asyncHandler(async (req, res) => {
  const notifications = await prisma.notification.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: "desc" }, take: 50 });
  res.json({ notifications });
}));
workerRouter.post("/notifications/read", requireCsrf, asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({ where: { userId: req.user.id }, data: { isRead: true } });
  res.json({ ok: true });
}));
