import { useState } from "react";
import { api, errMsg } from "../../lib/api";
import { useAuth } from "../../lib/auth";
import { useToast } from "../../components/Toast";

export default function CitizenProfile() {
  const { user, refresh } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user?.name || "", phone: user?.phone || "" });
  const [busy, setBusy] = useState(false);
  const submit = async (e) => { e.preventDefault(); setBusy(true); try { await api.patch("/auth/me", form); await refresh(); toast.success("Profile updated."); } catch(e){ toast.error(errMsg(e)); } finally { setBusy(false); } };
  return <div className="max-w-xl"><h1 className="text-3xl font-extrabold">Profile</h1><p className="muted mt-1">Client Portal account settings.</p><form onSubmit={submit} className="card p-6 mt-6 grid gap-4">
    <div><label className="label">Full name</label><input className="input" value={form.name} onChange={e=>setForm({...form,name:e.target.value})} required minLength={2}/></div>
    <div><label className="label">Email</label><input className="input bg-bg" value={user?.email||""} disabled/><p className="text-xs muted mt-1">Email cannot be changed here.</p></div>
    <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></div>
    <div><label className="label">Role</label><input className="input bg-bg" value="Client (CITIZEN)" disabled/></div>
    <button className="btn-primary justify-self-start" disabled={busy}>{busy?"Saving...":"Save changes"}</button>
  </form></div>;
}
