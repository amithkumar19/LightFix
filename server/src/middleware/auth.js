import argon2 from "argon2";
import { prisma } from "../lib/prisma.js";
import { randomToken, sha256, sessionExpiry } from "../lib/crypto.js";
import { AppError } from "./error.js";

const COOKIE = "ritvya_session";
const isProd = process.env.NODE_ENV === "production";

export async function hashPassword(pw) { return argon2.hash(pw, { type: argon2.argon2id }); }
export async function verifyPassword(hash, pw) { return argon2.verify(hash, pw); }

export async function createSession(res, userId) {
  const token = randomToken(32);
  const csrfToken = randomToken(16);
  await prisma.session.create({
    data: { userId, tokenHash: sha256(token), csrfToken, expiresAt: sessionExpiry() },
  });
  res.cookie(COOKIE, token, {
    httpOnly: true,
    secure: isProd,
    sameSite: "lax",
    expires: sessionExpiry(),
    path: "/",
  });
  // readable by JS for double-submit CSRF header
  res.cookie("ritvya_csrf", csrfToken, {
    httpOnly: false,
    secure: isProd,
    sameSite: "lax",
    expires: sessionExpiry(),
    path: "/",
  });
  return csrfToken;
}

export async function destroySession(req, res) {
  const token = req.cookies?.[COOKIE];
  if (token) await prisma.session.deleteMany({ where: { tokenHash: sha256(token) } });
  res.clearCookie(COOKIE, { path: "/" });
  res.clearCookie("ritvya_csrf", { path: "/" });
}

export async function requireAuth(req, _res, next) {
  const token = req.cookies?.[COOKIE];
  if (!token) return next(new AppError(401, "Please log in."));
  const session = await prisma.session.findUnique({ where: { tokenHash: sha256(token) }, include: { user: true } });
  if (!session || session.expiresAt < new Date() || !session.user.isActive) {
    return next(new AppError(401, "Session expired. Please log in again."));
  }
  req.user = session.user;
  req.session = session;
  next();
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return next(new AppError(403, "You do not have access to this."));
    next();
  };
}

// CSRF: for cookie-auth state-changing requests, require header to match session token
export function requireCsrf(req, _res, next) {
  const header = req.get("x-csrf-token");
  if (!req.session || !header || header !== req.session.csrfToken) {
    return next(new AppError(403, "Invalid request token."));
  }
  next();
}
