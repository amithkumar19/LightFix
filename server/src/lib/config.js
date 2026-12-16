const trim = (v) => String(v || "").trim();

export const POLICY_VERSION = "2026-12-16";
export const emailConfigured = Boolean(trim(process.env.EMAIL_API_URL) && trim(process.env.EMAIL_API_KEY) && trim(process.env.EMAIL_FROM));
export const requireEmailVerification = process.env.REQUIRE_EMAIL_VERIFICATION === "true";
export const captchaConfigured = Boolean(trim(process.env.TURNSTILE_SECRET_KEY));

export function validateProductionConfig(clientOrigins) {
  const problems = [];
  const origins = String(clientOrigins || "").split(",").map((s) => s.trim()).filter(Boolean);
  if (!trim(process.env.DATABASE_URL)) problems.push("DATABASE_URL is required");
  if (!origins.length || origins.some((o) => !/^https:\/\//.test(o))) problems.push("CLIENT_ORIGIN must be one or more HTTPS URLs, comma-separated");

  const sameSite = (process.env.COOKIE_SAME_SITE || "none").toLowerCase();
  if (!["lax", "strict", "none"].includes(sameSite)) problems.push("COOKIE_SAME_SITE must be lax, strict, or none");
  if (sameSite === "none" && origins.some((o) => !/^https:\/\//.test(o))) problems.push("COOKIE_SAME_SITE=none requires HTTPS CLIENT_ORIGIN");

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trim(process.env.ADMIN_EMAIL))) problems.push("ADMIN_EMAIL is required");
  if (trim(process.env.ADMIN_PASSWORD).length < 12) problems.push("ADMIN_PASSWORD must be at least 12 characters");

  if (!requireEmailVerification) problems.push("REQUIRE_EMAIL_VERIFICATION=true is required for new public accounts");
  if (!emailConfigured) problems.push("EMAIL_API_URL, EMAIL_API_KEY and EMAIL_FROM are required");
  if (!trim(process.env.TURNSTILE_SECRET_KEY)) problems.push("TURNSTILE_SECRET_KEY is required");

  const cloud = [process.env.CLOUDINARY_CLOUD_NAME, process.env.CLOUDINARY_API_KEY, process.env.CLOUDINARY_API_SECRET].map(trim);
  if (cloud.some((v) => !v)) problems.push("CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET are required for persistent photo storage");

  const days = Number(process.env.SESSION_TTL_DAYS || 7);
  if (!Number.isFinite(days) || days < 1 || days > 30) problems.push("SESSION_TTL_DAYS must be between 1 and 30");

  if (problems.length) throw new Error("Invalid production configuration: " + problems.join("; ") + ".");
}
