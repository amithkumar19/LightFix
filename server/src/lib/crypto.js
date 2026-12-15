import crypto from "crypto";

export function randomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString("hex");
}
export function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}
export function trackingCode() {
  // 128-bit random code; treat as a confidential access credential.
  return `RTV-${crypto.randomBytes(16).toString("hex").toUpperCase()}`;
}
export function sessionExpiry() {
  const days = Number(process.env.SESSION_TTL_DAYS || 7);
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}
