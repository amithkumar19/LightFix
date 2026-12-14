import { Router } from "express";
import { z } from "zod";
import multer from "multer";
import path from "path";
import fs from "fs";
import { prisma } from "../lib/prisma.js";
import { validate, zStr } from "../middleware/validate.js";
import { asyncHandler, AppError } from "../middleware/error.js";
import { requireAuth, requireRole, requireCsrf } from "../middleware/auth.js";
import { trackingCode } from "../lib/crypto.js";

export const complaintRouter = Router();

const uploadDir = path.resolve("server/uploads");
fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const safe = Date.now() + "-" + Math.round(Math.random() * 1e6) + path.extname(file.originalname || ".jpg").slice(0, 8);
    cb(null, safe);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (/^image\/(jpeg|png|webp)$/.test(file.mimetype)) cb(null, true);
    else cb(new AppError(400, "Only JPG, PNG, or WEBP images are allowed."));
  }
});

function photoUrl(req) {
  if (!req.file) return null;
  // shortcut: local disk storage when Cloudinary not configured. Upgrade: upload to Cloudinary and store secure URL.
  return `/uploads/${req.file.filename}`;
}

const createSchema = z.object({
  body: z.object({
    title: zStr(5, 120),
    description: zStr(10, 2000),
    address: zStr(5, 300),
    landmark: z.string().trim().max(200).optional().or(z.literal("")),
    latitude: z.coerce.number().min(-90).max(90).optional().or(z.literal("")),
    longitude: z.coerce.number().min(-180).max(180).optional().or(z.literal("")),
  }), query: z.any(), params: z.any()
});

// Citizen: create complaint
complaintRouter.post("/", requireAuth, requireRole("CITIZEN"), requireCsrf, upload.single("photo"), validate(createSchema), asyncHandler(async (req, res) => {
  const b = req.valid.body;
  const lat = b.latitude === "" || b.latitude === undefined ? null : Number(b.latitude);
  const lng = b.longitude === "" || b.longitude === undefined ? null : Number(b.longitude);
  const complaint = await prisma.complaint.create({
    data: {
      trackingCode: trackingCode(),
      citizenId: req.user.id,
      title: b.title,
      description: b.description,
      address: b.address,
      landmark: b.landmark || null,
      latitude: lat,
      longitude: lng,
      photoUrl: photoUrl(req),
      logs: { create: { toStatus: "REPORTED", byUserId: req.user.id, note: "Complaint reported." } }
    }
  });
  res.status(201).json({ complaint });
}));

// Citizen: my complaints
complaintRouter.get("/mine", requireAuth, requireRole("CITIZEN"), asyncHandler(async (req, res) => {
  const complaints = await prisma.complaint.findMany({
    where: { citizenId: req.user.id },
    orderBy: { createdAt: "desc" },
    select: { id: true, trackingCode: true, title: true, status: true, address: true, createdAt: true, updatedAt: true, resolvedAt: true }
  });
  res.json({ complaints });
}));

// Citizen: my complaint detail
complaintRouter.get("/mine/:id", requireAuth, requireRole("CITIZEN"), asyncHandler(async (req, res) => {
  const complaint = await prisma.complaint.findFirst({
    where: { id: req.params.id, citizenId: req.user.id },
    include: { logs: { orderBy: { createdAt: "asc" }, include: { byUser: { select: { name: true, role: true } } } } }
  });
  if (!complaint) throw new AppError(404, "Complaint not found.");
  res.json({ complaint });
}));

// Public: track by code (limited fields)
complaintRouter.get("/track/:code", asyncHandler(async (req, res) => {
  const code = String(req.params.code || "").trim().toUpperCase();
  const c = await prisma.complaint.findUnique({
    where: { trackingCode: code },
    select: {
      trackingCode: true, title: true, status: true, address: true, createdAt: true, updatedAt: true, resolvedAt: true,
      logs: { orderBy: { createdAt: "asc" }, select: { toStatus: true, note: true, createdAt: true } }
    }
  });
  if (!c) throw new AppError(404, "No complaint found for this tracking code.");
  res.json({ complaint: c });
}));
