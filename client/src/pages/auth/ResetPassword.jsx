import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { api, errMsg } from "../../lib/api";
import { useToast } from "../../components/Toast";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get("token") || "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const nav = useNavigate();
  const toast = useToast();
  const submit = async (e) => {
    e.preventDefault();
    if (password !== confirm) { toast.error("Passwords do not match."); return; }
    setBusy(true);
    try { await api.post("/auth/reset-password", { token, password }); toast.success("Password reset. Please log in."); nav("/login"); }
    catch (e) { toast.error(errMsg(e)); }
    finally { setBusy(false); }
  };
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md card p-7">
        <h1 className="text-2xl font-extrabold">Reset password</h1>
        <form onSubmit={submit} className="mt-6 grid gap-4">
          <div><label className="label">Reset token</label><input className="input font-mono text-xs" value={token} onChange={(e)=>setToken(e.target.value)} required/></div>
          <div><label className="label">New password</label><input className="input" type="password" value={password} onChange={(e)=>setPassword(e.target.value)} required minLength={8}/></div>
          <div><label className="label">Confirm password</label><input className="input" type="password" value={confirm} onChange={(e)=>setConfirm(e.target.value)} required minLength={8}/></div>
          <button className="btn-primary w-full" disabled={busy}>{busy?"Resetting...":"Reset password"}</button>
        </form>
        <p className="mt-6 text-center text-sm"><Link to="/login" className="text-blue font-semibold hover:underline">Back to login</Link></p>
      </div>
    </div>
  );
}
