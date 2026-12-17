import { emailConfigured } from "./config.js";

export async function sendMail({ to, subject, text }) {
  if (!emailConfigured) {
    throw new Error("Email service is not configured.");
  }

  const provider = String(process.env.EMAIL_PROVIDER || "resend")
    .trim()
    .toLowerCase();

  const isAppsScript = provider === "google-apps-script";

  const response = await fetch(process.env.EMAIL_API_URL, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      ...(isAppsScript
        ? {}
        : { authorization: `Bearer ${process.env.EMAIL_API_KEY}` }),
    },
    body: JSON.stringify(
      isAppsScript
        ? {
            secret: process.env.EMAIL_API_KEY,
            to,
            subject,
            text,
          }
        : {
            from: process.env.EMAIL_FROM,
            to: [to],
            subject,
            text,
          }
    ),
    signal: AbortSignal.timeout(15000),
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      `${isAppsScript ? "Google Apps Script" : "Resend"} API error (${response.status}): ${result.message || result.error || response.statusText}`
    );
  }

  if (isAppsScript && result.ok !== true) {
    throw new Error(
      `Google Apps Script mail error: ${result.error || "The mail relay did not confirm delivery."}`
    );
  }

  return true;
}
