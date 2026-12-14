import { Router } from "express";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import { prisma } from "../lib/prisma.js";
import { validate, zStr } from "../middleware/validate.js";
import { asyncHandler, AppError } from "../middleware/error.js";
import { requireAuth, requireRole, requireCsrf } from "../middleware/auth.js";
import { trackingCode } from "../lib/crypto.js";
import { notify } from "../lib/workflow.js";
import { upload } from "../lib/upload.js";

export const complaintRouter = Router();
const body = (shape) => z.object({ body: z.object(shape), query: z.any(), params: z.any() });

const photoUrl = (req) => req.file ? `/uploads/${req.file.filename}` : null;

const faultTypes = ["NOT_WORKING","FLICKERING","INTERMITTENT","DAMAGED_POLE","DAMAGED_FIXTURE","OTHER"];
const createSchema = body({
  title: zStr(5, 120),
  description: zStr(10, 2000),
  address: zStr(5, 300),
  landmark: z.string().trim().max(200).optional().or(z.literal("")),
  faultType: z.enum(faultTypes).optional(),
  latitude: z.coerce.number().min(-90).max(90).optional().or(z.literal("")),
  longitude: z.coerce.number().min(-180).max(180).optional().or(z.literal("")),
});

complaintRouter.post("/", requireAuth, requireRole("CITIZEN"), requireCsrf, upload.single("photo"), validate(createSchema), asyncHandler(async (req, res) => {
  const b = req.valid.body;
  const data = {
    trackingCode: trackingCode(),
    citizenId: req.user.id,
    title: b.title,
    description: b.description,
    address: b.address,
    landmark: b.landmark || null,
    faultType: b.faultType || null,
    latitude: b.latitude === "" || b.latitude === undefined ? null : Number(b.latitude),
    longitude: b.longitude === "" || b.longitude === undefined ? null : Number(b.longitude),
    photoUrl: photoUrl(req),
  };
  const complaint = await prisma.complaint.create({
    data: { ...data, logs: { create: { toStatus: "REPORTED", byUserId: req.user.id, note: "Complaint reported." } } },
    select: { id: true, trackingCode: true, title: true, status: true, createdAt: true },
  });
  await notify(prisma, req.user.id, "Complaint submitted", `${complaint.trackingCode} — ${complaint.title}`, `/citizen/complaints/${complaint.id}`);
  res.status(201).json({ complaint });
}));

complaintRouter.get("/mine", requireAuth, requireRole("CITIZEN"), asyncHandler(async (req, res) => {
  const q = String(req.query.q || "").trim();
  const status = req.query.status ? String(req.query.status) : undefined;
  const complaints = await prisma.complaint.findMany({
    where: {
      citizenId: req.user.id,
      ...(q ? { OR: [{ trackingCode: { contains: q, mode: "insensitive" } }, { title: { contains: q, mode: "insensitive" } }] } : {}),
      ...(status ? { status } : {}),
    },
    orderBy: { createdAt: "desc" },
    select: { id: true, trackingCode: true, title: true, status: true, priority: true, address: true, faultType: true, createdAt: true, updatedAt: true, resolvedAt: true },
  });
  res.json({ complaints });
}));

complaintRouter.get("/mine/:id", requireAuth, requireRole("CITIZEN"), asyncHandler(async (req, res) => {
  const complaint = await prisma.complaint.findFirst({
    where: { id: req.params.id, citizenId: req.user.id },
    include: { logs: { orderBy: { createdAt: "asc" }, include: { byUser: { select: { name: true, role: true } } } } },
  });
  if (!complaint) throw new AppError(404, "Complaint not found.");
  res.json({ complaint });
}));

complaintRouter.get("/notifications", requireAuth, requireRole("CITIZEN"), asyncHandler(async (req, res) => {
  const notifications = await prisma.notification.findMany({ where: { userId: req.user.id }, orderBy: { createdAt: "desc" }, take: 50 });
  res.json({ notifications });
}));

complaintRouter.post("/notifications/read", requireAuth, requireRole("CITIZEN"), requireCsrf, asyncHandler(async (req, res) => {
  await prisma.notification.updateMany({ where: { userId: req.user.id }, data: { isRead: true } });
  res.json({ ok: true });
}));

// Public tracking: limited fields only, rate-limited
complaintRouter.get("/track/:code", rateLimit({ windowMs: 60_000, max: 30 }), asyncHandler(async (req, res) => {
  const code = String(req.params.code || "").trim().toUpperCase();
  const c = await prisma.complaint.findUnique({
    where: { trackingCode: code },
    select: { trackingCode: true, title: true, status: true, address: true, createdAt: true, updatedAt: true, resolvedAt: true, logs: { orderBy: { createdAt: "asc" }, select: { toStatus: true, note: true, createdAt: true } } },
  });
  if (!c) throw new AppError(404, "No complaint found for this tracking code.");
  res.json({ complaint: c });
}));
