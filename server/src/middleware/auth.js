import argon2 from "argon2";
import { prisma } from "../lib/prisma.js";
import { randomToken, sha256, sessionExpiry } from "../lib/crypto.js";
import { AppError } from "./error.js";

const COOKIE = "ritvya_session";
const isProd = process.env.NODE_ENV === "production";
const cookieBase = {
  path: "/",
  secure: isProd,
  sameSite: (process.env.COOKIE_SAME_SITE || (isProd ? "none" : "lax")).toLowerCase(),
  ...(process.env.COOKIE_DOMAIN ? { domain: process.env.COOKIE_DOMAIN } : {}),
};

export async function hashPassword(pw) { return argon2.hash(pw, { type: argon2.argon2id }); }
export async function verifyPassword(hash, pw) { return argon2.verify(hash, pw); }

export async function createSession(res, userId) {
  const token = randomToken(32);
  const csrfToken = randomToken(16);
  // Rotate on every authentication: old sessions for this account are invalidated.
  await prisma.session.deleteMany({ where: { userId } });
  await prisma.session.create({
    data: { userId, tokenHash: sha256(token), csrfToken, expiresAt: sessionExpiry() },
  });
  res.cookie(COOKIE, token, { ...cookieBase, httpOnly: true, expires: sessionExpiry() });
  // Readable by JS for double-submit CSRF header.
  res.cookie("ritvya_csrf", csrfToken, { ...cookieBase, httpOnly: false, expires: sessionExpiry() });
  return csrfToken;
}

export async function destroySession(req, res) {
  const token = req.cookies?.[COOKIE];
  if (token) await prisma.session.deleteMany({ where: { tokenHash: sha256(token) } });
  res.clearCookie(COOKIE, cookieBase);
  res.clearCookie("ritvya_csrf", cookieBase);
}

export function requireAuth(req, _res, next) {
  (async () => {
    const token = req.cookies?.[COOKIE];
    if (!token) throw new AppError(401, "Please log in.");
    const session = await prisma.session.findUnique({ where: { tokenHash: sha256(token) }, include: { user: true } });
    if (!session || session.expiresAt < new Date() || !session.user.isActive) {
      throw new AppError(401, "Session expired. Please log in again.");
    }
    req.user = session.user;
    req.session = session;
    next();
  })().catch(next);
}

export function requireRole(...roles) {
  return (req, _res, next) => {
    if (!req.user || !roles.includes(req.user.role)) return next(new AppError(403, "You do not have access to this."));
    next();
  };
}

// CSRF: for cookie-auth state-changing requests, require header to match session token.
export function requireCsrf(req, _res, next) {
  const header = req.get("x-csrf-token");
  if (!req.session || !header || header !== req.session.csrfToken) {
    return next(new AppError(403, "Invalid request token."));
  }
  next();
}