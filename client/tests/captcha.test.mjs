import test from "node:test";
import assert from "node:assert/strict";
import { resolveCaptchaMode } from "../src/lib/captcha.js";

test("captcha enabled only when backend requires it and the site key exists", () => {
  assert.equal(resolveCaptchaMode({ backendRequired: true, siteKeyPresent: true }), "required");
});

test("captcha disabled when backend does not require it", () => {
  assert.equal(resolveCaptchaMode({ backendRequired: false, siteKeyPresent: true }), "disabled");
  assert.equal(resolveCaptchaMode({ backendRequired: false, siteKeyPresent: false }), "disabled");
});

test("captcha misconfigured when backend requires it but the site key is missing", () => {
  assert.equal(resolveCaptchaMode({ backendRequired: true, siteKeyPresent: false }), "misconfigured");
});

test("unknown backend config fails closed", () => {
  assert.equal(resolveCaptchaMode({ backendRequired: null, siteKeyPresent: true }), "unknown");
});
