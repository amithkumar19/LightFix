import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, Lightbulb } from "lucide-react";
import { useAuth } from "../../lib/auth";
import { api, errMsg } from "../../lib/api";
import { useToast } from "../../components/Toast";
import { roleHome } from "../../components/Protected";
import { resolveCaptchaMode } from "../../lib/captcha";

const siteKey = import.meta.env.VITE_TURNSTILE_SITE_KEY || "";

function strength(pw) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s; // 0-4
}

export default function Register() {
  const { user, register } = useAuth();
  const nav = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ name:"", email:"", phone:"", password:"", confirm:"", acceptedTerms:false });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [captchaMode, setCaptchaMode] = useState("unknown");
  const set = (k) => (e) => setForm({...form, [k]:e.target.type === "checkbox" ? e.target.checked : e.target.value});
  const score = strength(form.password);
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
    script.async = true;
    script.defer = true;
    document.body.appendChild(script);
  }, [showCaptcha]);

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    if (form.password !== form.confirm) { toast.error("Passwords do not match."); return; }
    if (!form.acceptedTerms) { toast.error("Please accept the Terms of Use and Privacy Policy."); return; }
    if (captchaBlocked) { toast.error(captchaMode === "misconfigured" ? "Bot check is required but not configured. Contact the administrator." : "Could not load bot-check configuration. Please try again."); return; }
    const captchaToken = showCaptcha ? window.turnstile?.getResponse?.() : undefined;
    if (showCaptcha && !captchaToken) { toast.error("Please complete the bot check."); return; }
    setBusy(true);
    try {
      const data = await register({ name:form.name, email:form.email, phone:form.phone, password:form.password, acceptedTerms:form.acceptedTerms, captchaToken });
      if (data.verificationRequired) {
        toast.success(data.verificationEmailSent ? "Check your email to verify your account." : "Account created. Contact the operator to verify your email.");
        nav("/verify-email", {replace:true});
      } else {
        toast.success("Account created.");
        nav("/citizen/dashboard", {replace:true});
      }
    } catch (e) {
      window.turnstile?.reset?.();
      toast.error(errMsg(e));
    } finally { setBusy(false); }
  };
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to={user ? roleHome(user.role) : "/"} className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-lime mx-auto transition-transform duration-200 hover:scale-105 active:scale-95"><Lightbulb/></Link>
          <h1 className="text-2xl font-extrabold mt-4">Create your account</h1>
          <p className="muted text-sm mt-1">Citizen accounts can report and track streetlight issues.</p>
        </div>
        <form onSubmit={submit} className="card p-7 grid gap-4">
          <div><label className="label">Full name</label><input className="input" value={form.name} onChange={set("name")} required minLength={2}/></div>
          <div><label className="label">Email</label><input className="input" type="email" value={form.email} onChange={set("email")} required/></div>
          <div><label className="label">Phone <span className="text-tgrey">(optional)</span></label><input className="input" value={form.phone} onChange={set("phone")}/></div>
          <div><label className="label">Password</label><div className="relative"><input className="input pr-11" type={show?"text":"password"} value={form.password} onChange={set("password")} required minLength={8}/><button type="button" onClick={()=>setShow(!show)} className="absolute right-3 top-2.5 text-tgrey" aria-label="Toggle password visibility">{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div>
            <div className="flex gap-1 mt-2">{[1,2,3,4].map(i=><div key={i} className={`h-1.5 flex-1 rounded ${score>=i?(score>=3?"bg-success":"bg-amber-400"):"bg-navy/10"}`}/>)}</div>
            <div className="text-xs muted mt-1">{score<3?"Use 8+ characters with upper/lowercase, a number, and a symbol.":"Good password strength."}</div>
          </div>
          <div><label className="label">Confirm password</label><input className="input" type={show?"text":"password"} value={form.confirm} onChange={set("confirm")} required minLength={8}/></div>
          <label className="flex items-start gap-3 text-sm text-tgrey">
            <input type="checkbox" className="mt-1 h-4 w-4 rounded border-navy/20" checked={form.acceptedTerms} onChange={set("acceptedTerms")} required />
            <span>I agree to the <Link to="/terms" className="text-blue font-semibold hover:underline">Terms of Use</Link> and <Link to="/privacy" className="text-blue font-semibold hover:underline">Privacy Policy</Link>.</span>
          </label>
          {showCaptcha && <div className="cf-turnstile" data-sitekey={siteKey} data-theme="light" />}
          <button className="btn-primary w-full" disabled={busy}>{busy?"Creating...":"Create account"}</button>
          <p className="text-center text-sm muted">Already have an account? <Link to="/login" className="text-blue font-semibold hover:underline">Log in</Link></p>
        </form>
        <p className="text-center text-xs muted mt-4">Admin and worker accounts are assigned by an administrator, not through public registration. Email verification, bot checks and emailed password resets are enabled only when the operator configures them.</p>
      </div>
    </div>
  );
}