import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { Eye, EyeOff, Lightbulb } from "lucide-react";
import { useAuth } from "../../lib/auth";
import { api, errMsg } from "../../lib/api";
import { useToast } from "../../components/Toast";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();
  const loc = useLocation();
  const toast = useToast();
  const [form, setForm] = useState({ email:"", password:"" });
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      const u = await login(form.email, form.password);
      toast.success(`Welcome back, ${u.name}.`);
      const dest = loc.state?.from;
      nav(dest || (u.role==="ADMIN"?"/admin/dashboard":u.role==="WORKER"?"/worker/dashboard":"/citizen/dashboard"), { replace: true });
    } catch (e) { toast.error(errMsg(e)); }
    finally { setBusy(false); }
  };
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-navy text-lime mx-auto"><Lightbulb/></span>
          <h1 className="text-2xl font-extrabold mt-4">Welcome back</h1>
          <p className="muted text-sm mt-1">Log in to your RITVYA account.</p>
        </div>
        <form onSubmit={submit} className="card p-7 grid gap-4">
          <div><label className="label">Email</label><input className="input" type="email" value={form.email} onChange={(e)=>setForm({...form,email:e.target.value})} required /></div>
          <div><label className="label">Password</label><div className="relative"><input className="input pr-11" type={show?"text":"password"} value={form.password} onChange={(e)=>setForm({...form,password:e.target.value})} required /><button type="button" onClick={()=>setShow(!show)} className="absolute right-3 top-2.5 text-tgrey" aria-label="Toggle password visibility">{show?<EyeOff size={18}/>:<Eye size={18}/>}</button></div></div>
          <div className="text-right"><Link to="/forgot-password" className="text-sm text-blue font-semibold hover:underline">Forgot password?</Link></div>
          <button className="btn-primary w-full" disabled={busy}>{busy?"Logging in...":"Log in"}</button>
          <p className="text-center text-sm muted">New here? <Link to="/register" className="text-blue font-semibold hover:underline">Create an account</Link></p>
        </form>
      </div>
    </div>
  );
}
