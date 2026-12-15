import { emailConfigured } from "./config.js";

// Single HTTP email API (Resend-compatible payload). No tokens are logged.
export async function sendMail({ to, subject, text }) {
  if (!emailConfigured) return false;
  const response = await fetch(process.env.EMAIL_API_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${process.env.EMAIL_API_KEY}`,
    },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject, text }),
    signal: AbortSignal.timeout(8000),
  });
  if (!response.ok) throw new Error("Email delivery failed.");
  return true;
}
