import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { validate, zStr } from "../middleware/validate.js";
import { asyncHandler, AppError } from "../middleware/error.js";
import { requireAuth, requireRole, requireCsrf, hashPassword } from "../middleware/auth.js";
import { audit, notify, assertTransition } from "../lib/workflow.js";

export const adminRouter = Router();
adminRouter.use(requireAuth, requireRole("ADMIN"));
const body = (shape) => z.object({ body: z.object(shape), query: z.any(), params: z.any() });

const dashboardData = async () => {
  const statuses = ["REPORTED","VERIFIED","ASSIGNED","IN_PROGRESS","RESOLUTION_SUBMITTED","RESOLVED","REJECTED"];
  const [counts, clients, workers, logs, all] = await Promise.all([
    Promise.all(statuses.map(s => prisma.complaint.count({ where: { status: s } }))),
    prisma.user.count({ where: { role: "CITIZEN" } }),
    prisma.user.count({ where: { role: "WORKER" } }),
    prisma.complaintStatusLog.findMany({ orderBy: { createdAt: "desc" }, take: 12, include: { byUser: { select: { name: true, role: true } }, complaint: { select: { trackingCode: true, title: true } } } }),
    prisma.complaint.findMany({ select: { status: true, address: true, createdAt: true } }),
  ]);
  const byStatus = Object.fromEntries(statuses.map((s,i) => [s, counts[i]]));
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i)); d.setHours(0,0,0,0);
    const end = new Date(d); end.setDate(end.getDate()+1);
    const count = all.filter(c => c.createdAt >= d && c.createdAt < end).length;
    return { label: d.toLocaleDateString(undefined, { weekday: "short" }), count };
  });
  const areas = Object.entries(all.reduce((m, c) => { const a = (c.address || "Unknown").trim(); m[a] = (m[a]||0)+1; return m; }, {}))
    .map(([label, count]) => ({ label, count })).sort((a,b)=>b.count-a.count).slice(0,8);
  return { stats: { total: all.length, ...byStatus, clients, workers }, recent: logs, trends: last7, areas };
};

adminRouter.get("/stats", asyncHandler(async (_req,res) => res.json(await dashboardData())));
// alias used by the UI
adminRouter.get("/dashboard", asyncHandler(async (_req,res) => res.json(await dashboardData())));

adminRouter.get("/complaints", asyncHandler(async (req, res) => {
  const { status, q } = req.query;
  const complaints = await prisma.complaint.findMany({
    where: {
      ...(status ? { status: String(status) } : {}),
      ...(q ? { OR: [{ trackingCode: { contains: String(q), mode: "insensitive" } }, { title: { contains: String(q), mode: "insensitive" } }, { address: { contains: String(q), mode: "insensitive" } }] } : {}),
    },
    orderBy: { createdAt: "desc" },
    include: { citizen: { select: { name: true, email: true, phone: true } }, worker: { select: { id: true, name: true } } },
  });
  res.json({ complaints });
}));

adminRouter.get("/complaints/:id", asyncHandler(async (req, res) => {
  const complaint = await prisma.complaint.findUnique({
    where: { id: req.params.id },
    include: { citizen: { select: { name: true, email: true, phone: true } }, worker: { select: { id: true, name: true, email: true } }, logs: { orderBy: { createdAt: "asc" }, include: { byUser: { select: { name: true, role: true } } } } },
  });
  if (!complaint) throw new AppError(404, "Complaint not found.");
  res.json({ complaint });
}));

const statusSchema = body({ status: z.enum(["REPORTED","VERIFIED","ASSIGNED","IN_PROGRESS","RESOLUTION_SUBMITTED","RESOLVED","REJECTED"]), note: z.string().trim().max(500).optional().or(z.literal("")) });
adminRouter.patch("/complaints/:id/status", requireCsrf, validate(statusSchema), asyncHandler(async (req, res) => {
  const { status, note } = req.valid.body;
  const c = await prisma.complaint.findUnique({ where: { id: req.params.id }, include: { citizen: { select: { id: true } } } });
  if (!c) throw new AppError(404, "Complaint not found.");
  assertTransition(c.status, status, note);
  const data = {
    status,
    adminNote: note || c.adminNote,
    resolvedAt: status === "RESOLVED" ? new Date() : (status === "IN_PROGRESS" ? null : c.resolvedAt),
    logs: { create: { fromStatus: c.status, toStatus: status, note: note || null, byUserId: req.user.id } },
  };
  const updated = await prisma.$transaction([
    prisma.complaint.update({ where: { id: c.id }, data }),
    audit(prisma, req.user.id, `STATUS_${status}`, "Complaint", c.id, { trackingCode: c.trackingCode, from: c.status, to: status }),
    notify(prisma, c.citizen.id, "Complaint status updated", `${c.trackingCode} is now ${status.replaceAll("_", " ").toLowerCase()}.`, `/citizen/complaints/${c.id}`),
  ]);
  res.json({ complaint: updated[0] });
}));

const prioritySchema = body({ priority: z.enum(["LOW","NORMAL","HIGH"]) });
adminRouter.patch("/complaints/:id/priority", requireCsrf, validate(prioritySchema), asyncHandler(async (req, res) => {
  const c = await prisma.complaint.update({ where: { id: req.params.id }, data: { priority: req.valid.body.priority } });
  await audit(prisma, req.user.id, "PRIORITY_CHANGED", "Complaint", c.id, { priority: c.priority });
  res.json({ complaint: c });
}));

const assignSchema = body({ workerId: z.string().min(1) });
adminRouter.patch("/complaints/:id/assign", requireCsrf, validate(assignSchema), asyncHandler(async (req, res) => {
  const { workerId } = req.valid.body;
  const [c, worker] = await Promise.all([prisma.complaint.findUnique({ where: { id: req.params.id }, include: { citizen: { select: { id: true } } } }), prisma.user.findUnique({ where: { id: workerId } })]);
  if (!c) throw new AppError(404, "Complaint not found.");
  if (!worker || worker.role !== "WORKER" || !worker.isActive) throw new AppError(400, "Invalid worker.");
  assertTransition(c.status, "ASSIGNED");
  const updated = await prisma.$transaction([
    prisma.complaint.update({ where: { id: c.id }, data: { workerId, status: "ASSIGNED", logs: { create: { fromStatus: c.status, toStatus: "ASSIGNED", note: `Assigned to ${worker.name}.`, byUserId: req.user.id } } } }),
    audit(prisma, req.user.id, "WORKER_ASSIGNED", "Complaint", c.id, { workerId, trackingCode: c.trackingCode }),
    notify(prisma, workerId, "New maintenance task", `${c.trackingCode} - ${c.title}`, `/worker/tasks/${c.id}`),
    notify(prisma, c.citizen.id, "Worker assigned", `A maintenance worker has been assigned to ${c.trackingCode}.`, `/citizen/complaints/${c.id}`),
  ]);
  res.json({ complaint: updated[0] });
}));

adminRouter.get("/workers", asyncHandler(async (_req, res) => {
  const workers = await prisma.user.findMany({ where: { role: "WORKER" }, orderBy: { createdAt: "desc" }, select: { id: true, name: true, email: true, phone: true, isActive: true, createdAt: true, _count: { select: { assignments: true } } } });
  res.json({ workers });
}));

const workerSchema = body({ name: zStr(2, 80), email: z.string().trim().toLowerCase().email(), phone: z.string().trim().max(20).optional().or(z.literal("")), password: z.string().min(8).max(100) });
adminRouter.post("/workers", requireCsrf, validate(workerSchema), asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.valid.body;
  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) throw new AppError(409, "An account with this email already exists.");
  const worker = await prisma.user.create({ data: { name, email, phone: phone || null, passwordHash: await hashPassword(password), role: "WORKER" }, select: { id: true, name: true, email: true, phone: true, role: true, isActive: true } });
  await audit(prisma, req.user.id, "WORKER_CREATED", "User", worker.id, { email });
  res.status(201).json({ worker });
}));

adminRouter.patch("/workers/:id/active", requireCsrf, validate(body({ isActive: z.boolean() })), asyncHandler(async (req, res) => {
  const id = req.params.id;
  const worker = await prisma.user.findFirst({ where: { id, role: "WORKER" }, select: { id: true } });
  if (!worker) throw new AppError(404, "Worker not found.");
  const updated = await prisma.user.update({ where: { id }, data: { isActive: req.valid.body.isActive }, select: { id: true, name: true, isActive: true } });
  await audit(prisma, req.user.id, req.valid.body.isActive ? "WORKER_ACTIVATED" : "WORKER_DEACTIVATED", "User", id);
  res.json({ worker: updated });
}));

adminRouter.get("/users", asyncHandler(async (req, res) => {
  const users = await prisma.user.findMany({ where: { role: req.query.role ? String(req.query.role) : "CITIZEN" }, orderBy: { createdAt: "desc" }, select: { id: true, name: true, email: true, phone: true, isActive: true, createdAt: true, _count: { select: { complaints: true } } } });
  res.json({ users });
}));

adminRouter.patch("/users/:id/active", requireCsrf, validate(body({ isActive: z.boolean() })), asyncHandler(async (req, res) => {
  const target = await prisma.user.findFirst({ where: { id: req.params.id, role: "CITIZEN" }, select: { id: true } });
  if (!target) throw new AppError(404, "Client not found.");
  const user = await prisma.user.update({ where: { id: target.id }, data: { isActive: req.valid.body.isActive }, select: { id: true, name: true, isActive: true } });
  await audit(prisma, req.user.id, "CLIENT_UPDATED", "User", user.id, { isActive: user.isActive });
  res.json({ user });
}));

adminRouter.get("/assignments", asyncHandler(async (_req, res) => {
  const tasks = await prisma.complaint.findMany({ where: { workerId: { not: null } }, orderBy: { updatedAt: "desc" }, include: { worker: { select: { id: true, name: true } }, citizen: { select: { name: true } } } });
  res.json({ tasks });
}));

adminRouter.get("/map", asyncHandler(async (_req, res) => {
  const complaints = await prisma.complaint.findMany({ where: { latitude: { not: null }, longitude: { not: null } }, select: { id: true, trackingCode: true, title: true, status: true, latitude: true, longitude: true, address: true } });
  res.json({ complaints });
}));

adminRouter.get("/analytics", asyncHandler(async (_req, res) => {
  const data = await dashboardData();
  const [priority, fault] = await Promise.all([
    prisma.complaint.groupBy({ by: ["priority"], _count: { _all: true } }),
    prisma.complaint.groupBy({ by: ["faultType"], _count: { _all: true } }),
  ]);
  res.json({ ...data, priority, fault });
}));

adminRouter.get("/notifications", asyncHandler(async (req, res) => {
  const notifications = await prisma.notification.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: "desc" }, take: 50 });
  res.json({ notifications });
}));

adminRouter.post("/notifications/read", requireCsrf, asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({ where: { userId: req.user.id }, data: { isRead: true } });
  res.json({ ok: true });
}));

adminRouter.get("/audit", asyncHandler(async (_req, res) => {
  const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: "desc" }, take: 50, include: { admin: { select: { name: true } } } });
  res.json({ logs });
}));

adminRouter.get("/messages", asyncHandler(async (_req, res) => {
  const messages = await prisma.contactMessage.findMany({ orderBy: { createdAt: "desc" }, take: 200 });
  res.json({ messages });
}));

adminRouter.patch("/messages/:id/read", requireCsrf, validate(body({ isRead: z.boolean() })), asyncHandler(async (req, res) => {
  const msg = await prisma.contactMessage.update({ where: { id: req.params.id }, data: { isRead: req.valid.body.isRead } }).catch(() => null);
  if (!msg) throw new AppError(404, "Message not found.");
  res.json({ message: msg });
}));

adminRouter.get("/settings", asyncHandler(async (_req, res) => {
  res.json({ settings: { platform: "RITVYA", tagline: "Report. Track. Illuminate.", sessionDays: Number(process.env.SESSION_TTL_DAYS || 7), registration: "CITIZEN_ONLY" } });
}));
