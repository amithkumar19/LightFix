import crypto from "crypto";

export function randomToken(bytes = 32) {
  return crypto.randomBytes(bytes).toString("hex");
}
export function sha256(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}
export function trackingCode() {
  // short human-friendly tracking code
  const d = new Date();
  const y = String(d.getFullYear()).slice(-2);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const rand = crypto.randomBytes(3).toString("hex").toUpperCase();
  return `RTV-${y}${m}${day}-${rand}`;
}
export function sessionExpiry() {
  const days = Number(process.env.SESSION_TTL_DAYS || 7);
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000);
}
