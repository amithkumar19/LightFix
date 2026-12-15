import { useState } from "react";
import { Link } from "react-router-dom";
import { api, errMsg } from "../../lib/api";
import { useToast } from "../../components/Toast";

export default function ForgotPassword() {
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await api.post("/auth/forgot-password", { email }); setSent(true); toast.success("Reset request submitted."); }
    catch (e) { toast.error(errMsg(e)); }
    finally { setBusy(false); }
  };
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md card p-7">
        <h1 className="text-2xl font-extrabold">Forgot password</h1>
        <p className="muted text-sm mt-2">Enter your account email to request a password reset. Emailed reset links work only when the operator has configured email delivery.</p>
        {sent ? <div className="mt-6 rounded-lg bg-blue/10 border border-blue/20 text-blue text-sm p-4">If the account exists and email delivery is configured, a reset link has been sent. Contact the platform operator if you do not receive it.</div> : (
          <form onSubmit={submit} className="mt-6 grid gap-4">
            <div><label className="label">Email</label><input className="input" type="email" value={email} onChange={(e)=>setEmail(e.target.value)} required/></div>
            <button className="btn-primary w-full" disabled={busy}>{busy?"Submitting...":"Request reset"}</button>
          </form>
        )}
        <p className="mt-6 text-center text-sm"><Link to="/login" className="text-blue font-semibold hover:underline">Back to login</Link></p>
      </div>
    </div>
  );
}
