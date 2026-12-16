import test from "node:test";
import assert from "node:assert/strict";

process.env.NODE_ENV = "production";
process.env.DATABASE_URL = "postgresql://placeholder:placeholder@localhost:5432/ritvya?schema=public";
process.env.CLIENT_ORIGIN = "https://app.example.com";
process.env.ADMIN_EMAIL = "admin@example.com";
process.env.ADMIN_PASSWORD = "LongEnoughPlaceholder1";
process.env.REQUIRE_EMAIL_VERIFICATION = "true";
process.env.EMAIL_API_URL = "https://api.resend.com/emails";
process.env.EMAIL_API_KEY = "placeholder";
process.env.EMAIL_FROM = "noreply@example.com";
process.env.TURNSTILE_SECRET_KEY = "placeholder";
process.env.CLOUDINARY_CLOUD_NAME = "placeholder";
process.env.CLOUDINARY_API_KEY = "placeholder";
process.env.CLOUDINARY_API_SECRET = "placeholder";
process.env.SESSION_TTL_DAYS = "7";
process.env.COOKIE_SAME_SITE = "none";

const { validateProductionConfig } = await import("../src/lib/config.js");

test("production configuration requires secure production services", () => {
  assert.doesNotThrow(() => validateProductionConfig(process.env.CLIENT_ORIGIN));
  delete process.env.TURNSTILE_SECRET_KEY;
  assert.throws(() => validateProductionConfig(process.env.CLIENT_ORIGIN), /TURNSTILE_SECRET_KEY/);
});
