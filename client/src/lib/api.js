
import axios from "axios";

const configuredBase = (
  import.meta.env.VITE_API_URL ||
  import.meta.env.VITE_API_BASE_URL ||
  ""
).replace(/\/$/, "");

export const api = axios.create({ 
  baseURL: configuredBase ? `${configuredBase}/api` : "/api",
  withCredentials: true,
});

// Store the CSRF token returned by the backend.
let csrfToken = null;

export function setCsrfToken(token) {
  csrfToken = token || null;
}

api.interceptors.request.use((config) => {
  const method = (config.method || "get").toLowerCase();

  if (["post", "put", "patch", "delete"].includes(method) && csrfToken) {
    config.headers = config.headers || {};
    config.headers["x-csrf-token"] = csrfToken;
  }

  return config;
});

export function errMsg(e, fallback = "Something went wrong.") {
  return e?.response?.data?.error || e?.message || fallback;
}
