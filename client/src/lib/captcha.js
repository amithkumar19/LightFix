export function resolveCaptchaMode({ backendRequired, siteKeyPresent }) {
  if (backendRequired === null || backendRequired === undefined) return "unknown";
  if (backendRequired === false) return "disabled";
  return siteKeyPresent ? "required" : "misconfigured";
}
