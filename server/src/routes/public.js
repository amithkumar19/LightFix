import { Router } from "express";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import { prisma } from "../lib/prisma.js";
import { validate, zStr } from "../middleware/validate.js";
import { asyncHandler } from "../middleware/error.js";
import { emailConfigured, requireEmailVerification, captchaConfigured } from "../lib/config.js";

export const publicRouter = Router();

publicRouter.get("/config", (_req, res) => res.json({ config: {
  emailVerificationRequired: requireEmailVerification && emailConfigured,
  captchaRequired: captchaConfigured,
  passwordResetEmailEnabled: emailConfigured,
} }));

publicRouter.get("/stats", asyncHandler(async (_req, res) => {
  const [total, resolved, inProgress] = await Promise.all([
    prisma.complaint.count(),
    prisma.complaint.count({ where: { status: "RESOLVED" } }),
    prisma.complaint.count({ where: { status: { in: ["VERIFIED","ASSIGNED","IN_PROGRESS"] } } }),
  ]);
  // Real aggregate numbers only; no fake claims.
  res.json({ stats: { total, resolved, inProgress } });
}));

const contactSchema = z.object({
  body: z.object({ name: zStr(2,80), email: z.string().trim().toLowerCase().email(), subject: zStr(3,120), message: zStr(10,2000) }),
  query: z.any(), params: z.any()
});
const contactLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10 });
publicRouter.post("/contact", contactLimiter, validate(contactSchema), asyncHandler(async (req, res) => {
  const msg = await prisma.contactMessage.create({ data: req.valid.body });
  res.status(201).json({ ok: true, id: msg.id });
}));
