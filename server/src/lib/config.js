const trim = (v) => String(v || "").trim();

export const POLICY_VERSION = "2026-12-15";
export const emailConfigured = Boolean(trim(process.env.EMAIL_API_URL) && trim(process.env.EMAIL_API_KEY) && trim(process.env.EMAIL_FROM));
export const requireEmailVerification = process.env.REQUIRE_EMAIL_VERIFICATION === "true";
export const captchaConfigured = Boolean(trim(process.env.TURNSTILE_SECRET_KEY));

export function validateProductionConfig(clientOrigin) {
  const problems = [];
  if (!trim(process.env.DATABASE_URL)) problems.push("DATABASE_URL is required");
  if (!/^https:\/\//.test(trim(clientOrigin))) problems.push("CLIENT_ORIGIN must be an HTTPS URL");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trim(process.env.ADMIN_EMAIL))) problems.push("ADMIN_EMAIL is required");
  if (trim(process.env.ADMIN_PASSWORD).length < 12) problems.push("ADMIN_PASSWORD must be at least 12 characters");
  if (requireEmailVerification && !emailConfigured) problems.push("EMAIL_API_URL, EMAIL_API_KEY and EMAIL_FROM are required when email verification is enabled");
  const days = Number(process.env.SESSION_TTL_DAYS || 7);
  if (!Number.isFinite(days) || days < 1 || days > 30) problems.push("SESSION_TTL_DAYS must be between 1 and 30");
  if (problems.length) throw new Error("Invalid production configuration: " + problems.join("; ") + ".");
}
