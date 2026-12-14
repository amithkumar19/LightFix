import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { ShieldCheck } from "lucide-react";

export default function AdminSettings() {
  const [settings, setSettings] = useState(null);
  const [logs, setLogs] = useState([]);
  useEffect(()=>{ api.get("/admin/settings").then(r=>setSettings(r.data.settings)).catch(()=>{}); api.get("/admin/audit").then(r=>setLogs(r.data.logs)).catch(()=>{}); },[]);
  return (
    <div className="max-w-5xl"><p className="text-xs font-bold uppercase tracking-wide text-lime-700">Admin Portal</p><h1 className="text-3xl font-extrabold">Settings & audit log</h1><p className="muted mt-1">Platform configuration and important administrative actions.</p>
      <div className="card p-6 mt-6"><h2 className="font-bold flex items-center gap-2"><ShieldCheck size={18}/>Platform settings</h2><div className="grid sm:grid-cols-2 gap-4 mt-4 text-sm">{Object.entries(settings||{}).map(([k,v])=><div key={k} className="rounded-lg bg-bg p-3"><div className="text-xs muted">{k}</div><div className="font-semibold mt-1">{String(v)}</div></div>)}</div></div>
      <div className="card mt-6 overflow-hidden"><div className="px-6 py-4 border-b border-navy/5 font-bold">Audit log</div>{logs.length===0?<div className="p-8 text-center muted">No actions logged yet.</div>:<div className="divide-y divide-navy/5">{logs.map(l=><div key={l.id} className="px-6 py-3 flex flex-wrap gap-2 text-sm"><span className="font-semibold">{l.action.replaceAll("_"," ")}</span><span className="muted">{l.admin?.name}</span><span className="muted ml-auto text-xs">{new Date(l.createdAt).toLocaleString()}</span></div>)}</div>}</div>
    </div>
  );
}
