// Run against a local API with a fresh/empty DB: node tests/smoke.mjs
const base = process.env.API_BASE || "http://localhost:4000";
const rand = Math.random().toString(36).slice(2, 10);
const client = { name: "Smoke Client", email: `smoke.${rand}@example.test`, phone: "9876543210", password: "SmokeTest123!", acceptedTerms: true };
const worker = { name: "Smoke Worker", email: `worker.${rand}@example.test`, phone: "9876543211", password: "SmokeTest123!" };
const admin = { email: process.env.SMOKE_ADMIN_EMAIL, password: process.env.SMOKE_ADMIN_PASSWORD };

function jar() {
  const cookies = new Map();
  return {
    async req(method, path, body, form) {
      const headers = {};
      if (cookies.size) headers.cookie = [...cookies].map(([k, v]) => `${k}=${v}`).join("; ");
      const csrf = cookies.get("ritvya_csrf");
      if (csrf && !["GET", "HEAD"].includes(method)) headers["x-csrf-token"] = csrf;
      let payload;
      if (form) payload = form;
      else if (body !== undefined) { payload = JSON.stringify(body); headers["content-type"] = "application/json"; }
      const r = await fetch(base + path, { method, headers, body: payload });
      (r.headers.getSetCookie?.() || []).forEach((c) => { const [kv] = c.split(";"); const i = kv.indexOf("="); cookies.set(kv.slice(0, i), kv.slice(i + 1)); });
      const text = await r.text();
      let data; try { data = JSON.parse(text); } catch { data = text; }
      return { status: r.status, data };
    },
  };
}
function assert(cond, msg, resp) {
  if (!cond) {
    const detail = resp?.data?.details?.map((d) => `${d.path}:${d.message}`).join(", ");
    throw new Error(`FAIL: ${msg}${resp ? ` (${resp.status}: ${resp.data?.error || "no error body"}${detail ? ` - ${detail}` : ""})` : ""}`);
  }
  console.log("ok - " + msg);
}

if (!admin.email || !admin.password) throw new Error("Set SMOKE_ADMIN_EMAIL and SMOKE_ADMIN_PASSWORD env vars.");
const c = jar(), a = jar(), w = jar();
const reg = await c.req("POST", "/api/auth/register", client);
assert(reg.status === 201, "new client registration", reg);
assert(reg.data.user.role === "CITIZEN", "registration is CITIZEN only");
assert(!("passwordHash" in reg.data.user), "password hash is not returned");
const dup = await jar().req("POST", "/api/auth/register", client);
assert(dup.status === 409, "duplicate email rejected");
const restored = await c.req("GET", "/api/auth/me");
assert(restored.status === 200 && restored.data.user.email === client.email, "session restoration");
const login = await a.req("POST", "/api/auth/login", admin);
assert(login.status === 200 && login.data.user.role === "ADMIN", "admin login", login);
const workerRes = await a.req("POST", "/api/admin/workers", worker);
assert(workerRes.status === 201, "admin creates maintenance account", workerRes);
const wlogin = await w.req("POST", "/api/auth/login", { email: worker.email, password: worker.password });
assert(wlogin.status === 200, "worker login");
const form = new FormData();
form.append("title", "Smoke test streetlight"); form.append("description", "This light is completely dark at night."); form.append("address", "12 Test Street, Demo Area"); form.append("faultType", "NOT_WORKING"); form.append("latitude", "20.59"); form.append("longitude", "78.96");
const report = await c.req("POST", "/api/complaints", undefined, form);
assert(report.status === 201 && /^RTV-/.test(report.data.complaint.trackingCode), "client complaint with tracking code", report);
const id = report.data.complaint.id;
const cross = jar(); await cross.req("POST", "/api/auth/register", { ...client, email: `other.${rand}@example.test` });
assert((await cross.req("GET", `/api/complaints/mine/${id}`)).status === 404, "cross-client complaint blocked");
assert((await w.req("GET", `/api/worker/tasks/${id}`)).status === 404, "unassigned worker task blocked");
assert((await a.req("PATCH", `/api/admin/complaints/${id}/status`, { status: "RESOLVED", note: "skip" })).status === 400, "invalid status transition blocked");
const verified = await a.req("PATCH", `/api/admin/complaints/${id}/status`, { status: "VERIFIED", note: "Verified" });
assert(verified.status === 200, "admin verifies complaint");
const assigned = await a.req("PATCH", `/api/admin/complaints/${id}/assign`, { workerId: workerRes.data.worker.id });
assert(assigned.status === 200, "admin assigns worker");
assert((await w.req("GET", `/api/worker/tasks/${id}`)).status === 200, "assigned worker can access task");
const started = await w.req("PATCH", `/api/worker/tasks/${id}`, { status: "IN_PROGRESS", note: "Started" });
assert(started.status === 200, "worker starts repair");
const badImg = new FormData(); badImg.append("status", "RESOLUTION_SUBMITTED"); badImg.append("photo", new Blob(["not an image"], { type: "text/plain" }), "bad.txt");
assert((await w.req("PATCH", `/api/worker/tasks/${id}`, undefined, badImg)).status === 400, "invalid image rejected");
const good = new FormData(); good.append("status", "RESOLUTION_SUBMITTED"); good.append("note", "Replaced fixture"); good.append("photo", new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xd9])], { type: "image/jpeg" }), "fix.jpg");
const goodRes = await w.req("PATCH", `/api/worker/tasks/${id}`, undefined, good);
assert(goodRes.status === 200, "worker submits repair evidence", goodRes);
const photoRes = await fetch(base + goodRes.data.task.resolutionPhotoUrl);
assert(photoRes.status !== 200, "uploaded photo is not publicly accessible without session");
await a.req("PATCH", `/api/admin/complaints/${id}/status`, { status: "RESOLVED", note: "Repair verified" });
const final = await c.req("GET", `/api/complaints/mine/${id}`);
assert(final.data.complaint.status === "RESOLVED", "client sees verified resolution");
assert(final.data.complaint.logs.length >= 6, "status timeline recorded");
const notes = await c.req("GET", "/api/complaints/notifications");
assert(notes.data.notifications.some((n) => n.title === "Complaint submitted"), "client notification recorded");
const logs = await a.req("GET", "/api/admin/audit");
assert(logs.data.logs.some((l) => l.action === "STATUS_VERIFIED"), "admin audit log recorded");
const tracked = await jar().req("GET", `/api/complaints/track/${report.data.complaint.trackingCode}`);
assert(tracked.data.complaint.status === "RESOLVED", "public tracking shows final status");
assert(tracked.data.complaint.generalArea && !tracked.data.complaint.address && !tracked.data.complaint.latitude, "public tracking hides exact address/coords");
assert((await c.req("GET", "/api/admin/stats")).status === 403, "client blocked from admin API");
assert((await w.req("GET", "/api/complaints/mine")).status === 403, "worker blocked from client API");
const out = await c.req("POST", "/api/auth/logout");
assert(out.status === 200 && (await c.req("GET", "/api/auth/me")).status === 401, "logout invalidates session");
console.log("ALL SMOKE TESTS PASSED");
