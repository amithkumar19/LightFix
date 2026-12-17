/**
 * RITVYA mail relay.
 *
 * Deploy as a Web app:
 *   Execute as: Me
 *   Who has access: Anyone
 *
 * Before deploying, add Script Property:
 *   RITVYA_MAIL_SECRET = a long random secret
 *
 * Keep that secret only in Script Properties and Render's EMAIL_API_KEY.
 * Never put it in the frontend or commit it to Git.
 */

function doGet() {
  return ContentService
    .createTextOutput("RITVYA mail relay is running")
    .setMimeType(ContentService.MimeType.TEXT);
}

function doPost(e) {
  try {
    const payload = JSON.parse(e && e.postData && e.postData.contents || "{}");
    const expectedSecret = PropertiesService
      .getScriptProperties()
      .getProperty("RITVYA_MAIL_SECRET");

    if (!expectedSecret || payload.secret !== expectedSecret) {
      return json({ ok: false, error: "Unauthorized" });
    }

    const to = String(payload.to || "").trim();
    const subject = String(payload.subject || "").trim();
    const body = String(payload.text || "");

    if (!to || !subject || !body) {
      return json({ ok: false, error: "Missing to, subject, or text" });
    }

    if (MailApp.getRemainingDailyQuota() < 1) {
      return json({ ok: false, error: "Daily email quota exceeded" });
    }

    MailApp.sendEmail({
      to: to,
      subject: subject,
      body: body,
      name: "RITVYA"
    });

    return json({ ok: true });
  } catch (error) {
    console.error("RITVYA mail relay failed:", error);
    return json({ ok: false, error: "Email send failed" });
  }
}

function json(value) {
  return ContentService
    .createTextOutput(JSON.stringify(value))
    .setMimeType(ContentService.MimeType.JSON);
}
