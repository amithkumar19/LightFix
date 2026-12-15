import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, Lightbulb, ArrowRight, ShieldCheck, MapPin } from "lucide-react";
import { useAuth } from "../../lib/auth";
import { errMsg } from "../../lib/api";
import { useToast } from "../../components/Toast";
import { roleHome } from "../../components/Protected";

export default function Login() {
  const { user, login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const toast = useToast();
  const [form, setForm] = useState({ email:"", password:"" });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const submit = async (e) => {
    e.preventDefault(); setError(""); setBusy(true);
    try {
      const u = await login(form.email, form.password);
      toast.success(`Welcome back, ${u.name}.`);
      const dest = loc.state?.from;
      nav(dest || (u.role==="ADMIN"?"/admin/dashboard":u.role==="WORKER"?"/worker/dashboard":"/citizen/dashboard"), { replace: true });
    } catch (e) { const msg = errMsg(e); setError(msg); toast.error(msg); }
    finally { setBusy(false); }
  };
  return (
    <div className="min-h-[calc(100vh-68px)] px-4 py-8 sm:py-12 flex items-center">
      <div className="w-full max-w-6xl mx-auto grid lg:grid-cols-2 gap-6 items-stretch">
        <div className="relative overflow-hidden rounded-3xl bg-navy text-white p-8 sm:p-10 lg:p-12 min-h-[320px] flex flex-col justify-between border border-white/10 shadow-[0_20px_60px_rgba(16,29,53,0.28)]">
          <div className="absolute inset-0 hero-sheen" aria-hidden="true" />
          <div className="absolute inset-0 hero-particles opacity-50" aria-hidden="true" />
          <div className="absolute -top-16 -right-10 h-56 w-56 rounded-full bg-lime/15 blur-3xl float-slow" aria-hidden="true" />
          <div className="absolute bottom-10 -left-10 h-48 w-48 rounded-full bg-blue/40 blur-3xl float-slow" style={{animationDelay:"-2s"}} aria-hidden="true" />
          <div className="relative">
            <Link to={user ? roleHome(user.role) : "/"} className="inline-flex items-center gap-2.5 font-extrabold text-lg group">
              <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-lime text-navy shadow-[0_8px_24px_rgba(199,243,107,0.35)] transition-transform duration-200 group-hover:scale-105"><Lightbulb size={20}/></span>
              RITVYA
            </Link>
            <p className="mt-8 text-xs font-bold tracking-[0.22em] text-lime/90 uppercase">Report. Track. Illuminate.</p>
            <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold leading-tight max-w-md">A brighter city starts with one report.</h1>
            <p className="mt-4 text-white/72 max-w-md leading-relaxed">Log in to report faulty streetlights, track progress in real time, and keep every repair accountable.</p>
          </div>
          <div className="relative mt-10 grid sm:grid-cols-2 gap-3 max-w-md">
            <div className="rounded-2xl bg-white/[0.08] border border-white/10 backdrop-blur-md p-4 animate-rise">
              <div className="flex items-center gap-2 text-lime text-sm font-semibold"><MapPin size={16}/> Live reporting</div>
              <p className="text-xs text-white/65 mt-1.5">Pin the location and submit evidence in minutes.</p>
            </div>
            <div className="rounded-2xl bg-white/[0.08] border border-white/10 backdrop-blur-md p-4 animate-rise" style={{animationDelay:"100ms"}}>
              <div className="flex items-center gap-2 text-lime text-sm font-semibold"><ShieldCheck size={16}/> Verified repairs</div>
              <p className="text-xs text-white/65 mt-1.5">Transparent status from report to resolution.</p>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center">
          <div className="w-full max-w-md">
            <div className="mb-7">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-lime-700">Welcome back</p>
              <h2 className="text-3xl font-extrabold mt-2 text-navy">Log in to RITVYA</h2>
              <p className="muted text-sm mt-2">Access your dashboard and keep your community illuminated.</p>
            </div>
            <form onSubmit={submit} className="card glass p-7 sm:p-8 grid gap-5 shadow-[0_16px_45px_rgba(16,29,53,0.10)]">
              {error && <div className="rounded-xl border border-danger/20 bg-danger/[0.06] px-4 py-3 text-sm text-danger animate-fade-in">{error}</div>}
              <div>
                <label className="label">Email</label>
                <input className="input" type="email" value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})} placeholder="you@example.com" autoComplete="email" required />
              </div>
              <div>
                <label className="label">Password</label>
                <div className="relative">
                  <input className="input pr-11" type={show?"text":"password"} value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})} placeholder="Enter your password" autoComplete="current-password" required />
                  <button type="button" onClick={()=>setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-tgrey hover:text-navy transition" aria-label={show?"Hide password":"Show password"}>{show?<EyeOff size={18}/>:<Eye size={18}/>}</button>
                </div>
              </div>
              <div className="flex items-center justify-end -mt-1">
                <Link to="/forgot-password" className="text-sm text-blue font-semibold hover:underline">Forgot password?</Link>
              </div>
              <button className="btn-primary w-full py-3" disabled={busy}>
                {busy ? <span className="inline-flex items-center gap-2"><span className="h-4 w-4 rounded-full border-2 border-navy/30 border-t-navy animate-spin" />Logging in...</span> : <span className="inline-flex items-center gap-2">Log in <ArrowRight size={16}/></span>}
              </button>
              <p className="text-center text-sm muted">New here? <Link to="/register" className="text-blue font-semibold hover:underline">Create an account</Link></p>
            </form>
            <p className="text-xs muted mt-4 text-center">By using RITVYA you agree to the <Link to="/terms" className="text-blue font-semibold hover:underline">Terms</Link> and <Link to="/privacy" className="text-blue font-semibold hover:underline">Privacy Policy</Link>.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
