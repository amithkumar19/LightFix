import { Router } from "express";
import { z } from "zod";
import rateLimit from "express-rate-limit";
import { prisma } from "../lib/prisma.js";
import { validate, zStr } from "../middleware/validate.js";
import { asyncHandler, AppError } from "../middleware/error.js";
import { hashPassword, verifyPassword, createSession, destroySession, requireAuth, requireRole, requireCsrf } from "../middleware/auth.js";
import { randomToken, sha256 } from "../lib/crypto.js";

export const authRouter = Router();
authRouter.use(rateLimit({ windowMs: 15 * 60 * 1000, max: 30, standardHeaders: true, legacyHeaders: false }));

const body = (shape) => z.object({ body: z.object(shape), query: z.any(), params: z.any() });

const registerSchema = body({
  name: zStr(2, 80),
  email: z.string().trim().toLowerCase().email().max(120),
  phone: z.string().trim().max(20).optional().or(z.literal("")),
  password: z.string().min(8).max(100),
});

authRouter.post("/register", validate(registerSchema), asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.valid.body;
  if (await prisma.user.findUnique({ where: { email }, select: { id: true } })) {
    throw new AppError(409, "An account with this email already exists.");
  }
  try {
    const user = await prisma.user.create({
      data: { name, email, phone: phone || null, passwordHash: await hashPassword(password), role: "CITIZEN" },
      select: { id: true, name: true, email: true, phone: true, role: true },
    });
    const csrfToken = await createSession(res, user.id);
    res.status(201).json({ user, csrfToken });
  } catch (e) {
    // unique constraint race
    if (e?.code === "P2002") throw new AppError(409, "An account with this email already exists.");
    throw e;
  }
}));

authRouter.post("/login", validate(body({ email: z.string().trim().toLowerCase().email(), password: z.string().min(1).max(100) })), asyncHandler(async (req, res) => {
  const { email, password } = req.valid.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive || !(await verifyPassword(user.passwordHash, password))) {
    throw new AppError(401, "Incorrect email or password.");
  }
  const csrfToken = await createSession(res, user.id);
  res.json({ user: { id: user.id, name: user.name, email: user.email, phone: user.phone, role: user.role }, csrfToken });
}));

authRouter.post("/logout", requireAuth, requireCsrf, asyncHandler(async (req, res) => {
  await destroySession(req, res);
  res.json({ ok: true });
}));

authRouter.get("/me", requireAuth, asyncHandler(async (req, res) => {
  const u = req.user;
  res.json({ user: { id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role }, csrfToken: req.session.csrfToken });
}));

// Profile update (self-service, no role or email escalation)
authRouter.patch("/me", requireAuth, requireCsrf, validate(body({ name: zStr(2, 80).optional(), phone: z.string().trim().max(20).optional().or(z.literal("")) })), asyncHandler(async (req, res) => {
  const { name, phone } = req.valid.body;
  const user = await prisma.user.update({ where: { id: req.user.id }, data: { ...(name ? { name } : {}), ...(phone !== undefined ? { phone: phone || null } : {}) }, select: { id: true, name: true, email: true, phone: true, role: true } });
  res.json({ user });
}));

authRouter.post("/forgot-password", validate(body({ email: z.string().trim().toLowerCase().email() })), asyncHandler(async (req, res) => {
  const { email } = req.valid.body;
  const user = await prisma.user.findUnique({ where: { email } });
  if (user && user.isActive) {
    const token = randomToken(32);
    await prisma.passwordResetToken.create({ data: { userId: user.id, tokenHash: sha256(token), expiresAt: new Date(Date.now() + 60 * 60 * 1000) } });
    // shortcut: reset token is stored but not delivered; wire an email provider before enabling password reset.
  }
  res.json({ ok: true, message: "If the email exists, a reset link has been generated." });
}));

authRouter.post("/reset-password", validate(body({ token: z.string().min(10), password: z.string().min(8).max(100) })), asyncHandler(async (req, res) => {
  const { token, password } = req.valid.body;
  const rec = await prisma.passwordResetToken.findUnique({ where: { tokenHash: sha256(token) } });
  if (!rec || rec.usedAt || rec.expiresAt < new Date()) throw new AppError(400, "This reset link is invalid or expired.");
  const hash = await hashPassword(password);
  await prisma.$transaction([
    prisma.user.update({ where: { id: rec.userId }, data: { passwordHash: hash } }),
    prisma.passwordResetToken.update({ where: { id: rec.id }, data: { usedAt: new Date() } }),
    prisma.session.deleteMany({ where: { userId: rec.userId } }),
  ]);
  res.json({ ok: true });
}));
