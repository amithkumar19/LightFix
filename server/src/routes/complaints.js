import { Router } from "express";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import { prisma } from "../lib/prisma.js";
import { validate, zStr } from "../middleware/validate.js";
import { asyncHandler, AppError } from "../middleware/error.js";
import { requireAuth, requireRole, requireCsrf } from "../middleware/auth.js";
import { trackingCode } from "../lib/crypto.js";
import { notify } from "../lib/workflow.js";
import { upload, saveApprovedImage, photoUrl } from "../lib/upload.js";
import { requireEmailVerification } from "../lib/config.js";

export const complaintRouter = Router();
const body = (shape) => z.object({ body: z.object(shape), query: z.any(), params: z.any() });
const writeLimiter = rateLimit({ windowMs: 60 * 60_000, max: 20, standardHeaders: true, legacyHeaders: false, handler: (_req, res) => res.status(429).json({ error: "Too many submissions. Try again later." }) });
export const generalArea = (address) => {
  const parts = String(address || "").split(",").map((s) => s.trim()).filter(Boolean);
  // Only share a broad area. A single-line address may be a full street address, so do not reveal it.
  return parts.length > 1 ? parts[parts.length - 1].replace(/^\d+\s*/, "") || "Area not specified" : "Area not specified";
};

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

complaintRouter.post("/", requireAuth, requireRole("CITIZEN"), requireCsrf, writeLimiter, upload.single("photo"), validate(createSchema), saveApprovedImage, asyncHandler(async (req, res) => {
  if (requireEmailVerification && !req.user.emailVerifiedAt) throw new AppError(403, "Verify your email before submitting a complaint.");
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
  await notify(prisma, req.user.id, "Complaint submitted", `${complaint.trackingCode} - ${complaint.title}`, `/citizen/complaints/${complaint.id}`);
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

// Public tracking: limited fields only, rate-limited. Code is treated as a secret.
const trackingLimiter = rateLimit({
  windowMs: 15 * 60_000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (_req, res) => {
    console.warn("RITVYA: public tracking rate limit reached"); // no code, IP or personal data
    res.status(429).json({ error: "Too many tracking attempts. Try again later." });
  },
});
complaintRouter.get("/track/:code", trackingLimiter, asyncHandler(async (req, res) => {
  const code = String(req.params.code || "").trim().toUpperCase();
  if (!/^RTV-[A-F0-9]{32}$/.test(code) && !/^RTV-\d{6}-[A-F0-9]{6}$/.test(code)) throw new AppError(404, "Tracking code not found or unavailable.");
  const c = await prisma.complaint.findUnique({
    where: { trackingCode: code },
    select: { trackingCode: true, status: true, address: true, createdAt: true, updatedAt: true, resolvedAt: true, logs: { orderBy: { createdAt: "asc" }, select: { toStatus: true, createdAt: true } } },
  });
  if (!c) throw new AppError(404, "Tracking code not found or unavailable.");
  res.json({ complaint: { trackingCode: c.trackingCode, status: c.status, generalArea: generalArea(c.address), createdAt: c.createdAt, updatedAt: c.updatedAt, resolvedAt: c.resolvedAt, logs: c.logs } });
}));
