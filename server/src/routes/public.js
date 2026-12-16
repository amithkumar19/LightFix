import { Router } from "express";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import { prisma } from "../lib/prisma.js";
import { validate, zStr } from "../middleware/validate.js";
import { asyncHandler, AppError } from "../middleware/error.js";
import { emailConfigured, requireEmailVerification, captchaConfigured } from "../lib/config.js";
import { sendMail } from "../lib/mailer.js";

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
  body: z.object({
    name: zStr(2,80),
    email: z.string().trim().toLowerCase().email(),
    subject: zStr(3,120),
    message: zStr(10,2000),
    captchaToken: z.string().max(2000).optional(),
  }),
  query: z.any(), params: z.any()
});
const contactLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, standardHeaders: true, legacyHeaders: false, handler: (_req, res) => res.status(429).json({ error: "Too many messages. Try again later." }) });
publicRouter.post("/contact", contactLimiter, validate(contactSchema), asyncHandler(async (req, res) => {
  if (captchaConfigured) {
    const token = req.valid.body.captchaToken;
    if (!token) throw new AppError(400, "Bot check required. Please try again.");
    const r = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded" }, body: new URLSearchParams({ secret: process.env.TURNSTILE_SECRET_KEY, response: token }), signal: AbortSignal.timeout(8000) });
    const result = await r.json();
    if (!result.success) throw new AppError(400, "Bot check failed. Please try again.");
  }
  const { name, email, subject, message } = req.valid.body;
  const msg = await prisma.contactMessage.create({ data: { name, email, subject, message } });
  // Best-effort admin notification; message is already safely stored.
  const adminEmail = (process.env.ADMIN_EMAIL || "").trim();
  if (emailConfigured && adminEmail) {
    try { await sendMail({ to: adminEmail, subject: `RITVYA contact: ${subject}`, text: `New contact message\n\nFrom: ${name} <${email}>\nSubject: ${subject}\n\n${message}` }); } catch { /* no PII/token logging */ }
  }
  res.status(201).json({ ok: true, id: msg.id });
}));