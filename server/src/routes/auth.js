import { Router } from "express";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import { prisma } from "../lib/prisma.js";
import { validate, zStr } from "../middleware/validate.js";
import { asyncHandler, AppError } from "../middleware/error.js";
import { hashPassword, verifyPassword, createSession, destroySession, requireAuth, requireCsrf } from "../middleware/auth.js";
import { randomToken, sha256 } from "../lib/crypto.js";

export const authRouter = Router();

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 30, standardHeaders: true, legacyHeaders: false });
authRouter.use(limiter);

const registerSchema = z.object({
  body: z.object({
    name: zStr(2, 80),
    email: z.string().trim().toLowerCase().email().max(120),
    phone: z.string().trim().max(20).optional().or(z.literal("")),
    password: z.string().min(8).max(100),
  }), query: z.any(), params: z.any()
});

authRouter.post("/register", validate(registerSchema), asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.valid.body;
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) throw new AppError(409, "An account with this email already exists.");
  const user = await prisma.user.create({
    data: { name, email, phone: phone || null, passwordHash: await hashPassword(password), role: "CITIZEN" },
    select: { id: true, name: true, email: true, role: true }
  });
  const csrfToken = await createSession(res, user.id);
  res.status(201).json({ user, csrfToken });
}));

const loginSchema = z.object({
  body: z.object({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1).max(100) }),
  query: z.any(), params: z.any()
});

authRouter.post("/login", validate(loginSchema), asyncHandler(async (req, res) => {
  const { email, password } = req.valid.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive || !(await verifyPassword(user.passwordHash, password))) {
    throw new AppError(401, "Incorrect email or password.");
  }
  const csrfToken = await createSession(res, user.id);
  res.json({ user: { id: user.id, name: user.name, email: user.email, role: user.role }, csrfToken });
}));

authRouter.post("/logout", requireAuth, requireCsrf, asyncHandler(async (req, res) => {
  await destroySession(req, res);
  res.json({ ok: true });
}));

authRouter.get("/me", requireAuth, asyncHandler(async (req, res) => {
  const u = req.user;
  res.json({ user: { id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role }, csrfToken: req.session.csrfToken });
}));

const forgotSchema = z.object({ body: z.object({ email: z.string().trim().toLowerCase().email() }), query: z.any(), params: z.any() });
authRouter.post("/forgot-password", validate(forgotSchema), asyncHandler(async (req, res) => {
  const { email } = req.valid.body;
  const user = await prisma.user.findUnique({ where: { email } });
  // Always respond ok to avoid account enumeration
  if (user && user.isActive) {
    const token = randomToken(32);
    await prisma.passwordResetToken.create({
      data: { userId: user.id, tokenHash: sha256(token), expiresAt: new Date(Date.now() + 60 * 60 * 1000) }
    });
    // shortcut: no email provider wired; log reset link server-side. Upgrade: send via SMTP/provider.
    const link = `${process.env.CLIENT_ORIGIN || "http://localhost:5173"}/reset-password?token=${token}`;
    console.log(`[RITVYA] Password reset for ${email}: ${link}`);
  }
  res.json({ ok: true, message: "If that email exists, a reset link was generated. Check with the administrator in this demo setup." });
}));

const resetSchema = z.object({ body: z.object({ token: z.string().min(10), password: z.string().min(8).max(100) }), query: z.any(), params: z.any() });
authRouter.post("/reset-password", validate(resetSchema), asyncHandler(async (req, res) => {
  const { token, password } = req.valid.body;
  const rec = await prisma.passwordResetToken.findUnique({ where: { tokenHash: sha256(token) } });
  if (!rec || rec.usedAt || rec.expiresAt < new Date()) throw new AppError(400, "This reset link is invalid or expired.");
  await prisma.$transaction([
    prisma.user.update({ where: { id: rec.userId }, data: { passwordHash: await hashPassword(password) } }),
    prisma.passwordResetToken.update({ where: { id: rec.id }, data: { usedAt: new Date() } }),
    prisma.session.deleteMany({ where: { userId: rec.userId } }), // invalidate existing sessions
  ]);
  res.json({ ok: true });
}));
