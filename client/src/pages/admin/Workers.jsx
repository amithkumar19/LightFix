import { useEffect, useState } from "react";
import { Users, Plus, X } from "lucide-react";
import { api, errMsg } from "../../lib/api";
import { useToast } from "../../components/Toast";

export default function AdminWorkers() {
  const toast = useToast();
  const [workers, setWorkers] = useState([]);
  const [show, setShow] = useState(false);
  const [form, setForm] = useState({ name:"", email:"", phone:"", password:"" });
  const [busy, setBusy] = useState(false);
  const load = () => api.get("/admin/workers").then(r=>setWorkers(r.data.workers)).catch(()=>{});
  useEffect(()=>{ load(); }, []);
  const set = (k) => (e) => setForm({...form,[k]:e.target.value});
  const create = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await api.post("/admin/workers", form); toast.success("Worker account created."); setShow(false); setForm({name:"",email:"",phone:"",password:""}); load(); }
    catch(e){ toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  return (
    <div className="max-w-5xl">
      <div className="flex items-end justify-between gap-4"><div><h1 className="text-3xl font-extrabold">Maintenance workers</h1><p className="muted mt-1">Create worker accounts and view their assigned load.</p></div><button className="btn-primary" onClick={()=>setShow(!show)}><Plus size={18}/>Add worker</button></div>
      {show && <form onSubmit={create} className="card p-6 mt-6 grid sm:grid-cols-2 gap-4 animate-fade-in">
        <div><label className="label">Name</label><input className="input" value={form.name} onChange={set("name")} required minLength={2}/></div>
        <div><label className="label">Email</label><input className="input" type="email" value={form.email} onChange={set("email")} required/></div>
        <div><label className="label">Phone</label><input className="input" value={form.phone} onChange={set("phone")}/></div>
        <div><label className="label">Temporary password</label><input className="input" type="password" value={form.password} onChange={set("password")} required minLength={8}/></div>
        <div className="sm:col-span-2 flex gap-3"><button className="btn-primary" disabled={busy}>{busy?"Creating...":"Create worker"}</button><button type="button" className="btn-outline" onClick={()=>setShow(false)}><X size={16}/>Cancel</button></div>
      </form>}
      <div className="card mt-6 overflow-hidden">
        {workers.length===0 ? <div className="p-12 text-center muted"><Users className="mx-auto mb-3" size={32}/>No worker accounts yet.</div> : (
          <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-bg/70 text-tgrey text-xs uppercase tracking-wide"><tr><th className="text-left px-5 py-3">Name</th><th className="text-left px-5 py-3">Email</th><th className="text-left px-5 py-3">Phone</th><th className="text-left px-5 py-3">Tasks</th><th className="text-left px-5 py-3">Status</th></tr></thead>
          <tbody className="divide-y divide-navy/5">{workers.map(w=>(<tr key={w.id} className="table-row-hover"><td className="px-5 py-4 font-medium">{w.name}</td><td className="px-5 py-4 muted">{w.email}</td><td className="px-5 py-4 muted">{w.phone||"-"}</td><td className="px-5 py-4 font-bold">{w._count?.assignments ?? 0}</td><td className="px-5 py-4"><span className={`text-xs font-semibold ${w.isActive?"text-success":"text-danger"}`}>{w.isActive?"Active":"Inactive"}</span></td></tr>))}</tbody></table></div>
        )}
      </div>
    </div>
  );
}
