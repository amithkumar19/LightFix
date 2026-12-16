import { useEffect, useState } from "react";
import { api, errMsg } from "../../lib/api";
import { useToast } from "../../components/Toast";
import { resolveCaptchaMode } from "../../lib/captcha";

const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || "";

export default function Contact() {
  const toast = useToast();
  const [form, setForm] = useState({ name:"", email:"", subject:"", message:"" });
  const [busy, setBusy] = useState(false);
  const [captchaMode, setCaptchaMode] = useState("unknown");
  const set = (k) => (e) => setForm({...form, [k]: e.target.value});
  const showCaptcha = captchaMode === "required";
  const captchaBlocked = captchaMode === "misconfigured" || captchaMode === "unknown";
  useEffect(() => {
    api.get("/public/config")
      .then((r) => setCaptchaMode(resolveCaptchaMode({ backendRequired: Boolean(r.data?.config?.captchaRequired), siteKeyPresent: Boolean(siteKey) })))
      .catch(() => setCaptchaMode("unknown"));
  }, []);
  useEffect(() => {
    if (!showCaptcha || window.turnstile) return;
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js";
    script.async = true; script.defer = true; document.body.appendChild(script);
  }, [showCaptcha]);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      if (captchaBlocked) { toast.error(captchaMode === "misconfigured" ? "Bot check is required but not configured. Contact the administrator." : "Could not load bot-check configuration. Please try again."); return; }
      const captchaToken = showCaptcha ? window.turnstile?.getResponse?.() : undefined;
      if (showCaptcha && !captchaToken) { toast.error("Please complete the bot check."); return; }
      await api.post("/public/contact", { ...form, captchaToken });
      toast.success("Message sent. We will get back to you.");
      setForm({name:"",email:"",subject:"",message:""});
      window.turnstile?.reset?.();
    }
    catch (e) { window.turnstile?.reset?.(); toast.error(errMsg(e)); }
    finally { setBusy(false); }
  };
  return (
    <div className="container-page py-16 max-w-2xl">
      <h1 className="text-4xl font-extrabold">Contact</h1>
      <p className="muted mt-3">Questions about RITVYA or the platform? Send us a message.</p>
      <form onSubmit={submit} className="card p-6 mt-8 grid gap-4">
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="label">Name</label><input className="input" value={form.name} onChange={set("name")} required minLength={2}/></div>
          <div><label className="label">Email</label><input className="input" type="email" value={form.email} onChange={set("email")} required/></div>
        </div>
        <div><label className="label">Subject</label><input className="input" value={form.subject} onChange={set("subject")} required minLength={3}/></div>
        <div><label className="label">Message</label><textarea className="input min-h-32" value={form.message} onChange={set("message")} required minLength={10}/></div>
        {showCaptcha && <div className="cf-turnstile" data-sitekey={siteKey} data-theme="light" />}
        <button className="btn-primary justify-self-start" disabled={busy}>{busy?"Sending...":"Send message"}</button>
      </form>
      <p className="text-xs muted mt-4">For issues with a specific streetlight, use the report flow instead of this form.</p>
    </div>
  );
}