import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { validate, zStr } from "../middleware/validate.js";
import { asyncHandler, AppError } from "../middleware/error.js";
import { requireAuth, requireRole, requireCsrf, hashPassword } from "../middleware/auth.js";

export const adminRouter = Router();
adminRouter.use(requireAuth, requireRole("ADMIN"));

adminRouter.get("/stats", asyncHandler(async (_req, res) => {
  const [total, reported, verified, assigned, inProgress, resolved, rejected, workers, citizens] = await Promise.all([
    prisma.complaint.count(),
    prisma.complaint.count({ where: { status: "REPORTED" } }),
    prisma.complaint.count({ where: { status: "VERIFIED" } }),
    prisma.complaint.count({ where: { status: "ASSIGNED" } }),
    prisma.complaint.count({ where: { status: "IN_PROGRESS" } }),
    prisma.complaint.count({ where: { status: "RESOLVED" } }),
    prisma.complaint.count({ where: { status: "REJECTED" } }),
    prisma.user.count({ where: { role: "WORKER", isActive: true } }),
    prisma.user.count({ where: { role: "CITIZEN" } }),
  ]);
  res.json({ stats: { total, reported, verified, assigned, inProgress, resolved, rejected, workers, citizens } });
}));

adminRouter.get("/complaints", asyncHandler(async (req, res) => {
  const status = req.query.status ? String(req.query.status) : undefined;
  const where = status ? { status } : {};
  const complaints = await prisma.complaint.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: { citizen: { select: { name: true, email: true, phone: true } }, worker: { select: { id: true, name: true } } }
  });
  res.json({ complaints });
}));

adminRouter.get("/complaints/:id", asyncHandler(async (req, res) => {
  const complaint = await prisma.complaint.findUnique({
    where: { id: req.params.id },
    include: {
      citizen: { select: { name: true, email: true, phone: true } },
      worker: { select: { id: true, name: true, email: true } },
      logs: { orderBy: { createdAt: "asc" }, include: { byUser: { select: { name: true, role: true } } } }
    }
  });
  if (!complaint) throw new AppError(404, "Complaint not found.");
  res.json({ complaint });
}));

const statusSchema = z.object({
  body: z.object({ status: z.enum(["REPORTED","VERIFIED","ASSIGNED","IN_PROGRESS","RESOLVED","REJECTED"]), note: z.string().trim().max(500).optional().or(z.literal("")) }),
  params: z.object({ id: z.string().min(1) }), query: z.any()
});
adminRouter.patch("/complaints/:id/status", requireCsrf, validate(statusSchema), asyncHandler(async (req, res) => {
  const { status, note } = req.valid.body;
  const existing = await prisma.complaint.findUnique({ where: { id: req.params.id } });
  if (!existing) throw new AppError(404, "Complaint not found.");
  const complaint = await prisma.complaint.update({
    where: { id: existing.id },
    data: {
      status,
      resolvedAt: status === "RESOLVED" ? new Date() : existing.resolvedAt,
      logs: { create: { fromStatus: existing.status, toStatus: status, note: note || null, byUserId: req.user.id } }
    }
  });
  res.json({ complaint });
}));

const assignSchema = z.object({
  body: z.object({ workerId: z.string().min(1) }),
  params: z.object({ id: z.string().min(1) }), query: z.any()
});
adminRouter.patch("/complaints/:id/assign", requireCsrf, validate(assignSchema), asyncHandler(async (req, res) => {
  const { workerId } = req.valid.body;
  const [existing, worker] = await Promise.all([
    prisma.complaint.findUnique({ where: { id: req.params.id } }),
    prisma.user.findUnique({ where: { id: workerId } })
  ]);
  if (!existing) throw new AppError(404, "Complaint not found.");
  if (!worker || worker.role !== "WORKER" || !worker.isActive) throw new AppError(400, "Invalid worker.");
  const complaint = await prisma.complaint.update({
    where: { id: existing.id },
    data: {
      workerId,
      status: "ASSIGNED",
      logs: { create: { fromStatus: existing.status, toStatus: "ASSIGNED", note: `Assigned to ${worker.name}.`, byUserId: req.user.id } }
    }
  });
  res.json({ complaint });
}));

adminRouter.get("/workers", asyncHandler(async (_req, res) => {
  const workers = await prisma.user.findMany({ where: { role: "WORKER" }, orderBy: { createdAt: "desc" }, select: { id: true, name: true, email: true, phone: true, isActive: true, createdAt: true, _count: { select: { assignments: true } } } });
  res.json({ workers });
}));

const workerSchema = z.object({
  body: z.object({ name: zStr(2,80), email: z.string().trim().toLowerCase().email(), phone: z.string().trim().max(20).optional().or(z.literal("")), password: z.string().min(8).max(100) }),
  params: z.any(), query: z.any()
});
adminRouter.post("/workers", requireCsrf, validate(workerSchema), asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.valid.body;
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw new AppError(409, "An account with this email already exists.");
  const worker = await prisma.user.create({ data: { name, email, phone: phone || null, passwordHash: await hashPassword(password), role: "WORKER" }, select: { id: true, name: true, email: true, phone: true, role: true } });
  res.status(201).json({ worker });
}));
