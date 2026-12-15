import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Map, Clock3, Wrench, CircleCheck, XCircle, Users, ListChecks, TrendingUp, MapPin } from "lucide-react";
import { api } from "../../lib/api";
import { StatusBadge } from "../../components/StatusBadge";
import { Reveal } from "../../components/Reveal";
import { CountUp } from "../../components/CountUp";

const cards = (s) => [
  { label:"Total complaints", value:s?.total, icon:ListChecks, color:"text-navy" },
  { label:"New (reported)", value:s?.REPORTED, icon:Clock3, color:"text-blue" },
  { label:"Pending verification", value:s?.VERIFIED, icon:Clock3, color:"text-indigo-600" },
  { label:"Assigned", value:s?.ASSIGNED, icon:Users, color:"text-amber-600" },
  { label:"In progress", value:s?.IN_PROGRESS, icon:Wrench, color:"text-orange-600" },
  { label:"Awaiting verification", value:s?.RESOLUTION_SUBMITTED, icon:Wrench, color:"text-purple-700" },
  { label:"Completed", value:s?.RESOLVED, icon:CircleCheck, color:"text-success" },
  { label:"Rejected", value:s?.REJECTED, icon:XCircle, color:"text-danger" },
  { label:"Total clients", value:s?.clients, icon:Users, color:"text-navy" },
  { label:"Maintenance workers", value:s?.workers, icon:Wrench, color:"text-blue" },
];
const fmt = d => d ? new Date(d).toLocaleString() : "-";

export default function AdminDashboard() {
  const [d, setD] = useState(null);
  useEffect(()=>{ api.get("/admin/dashboard").then(r=>setD(r.data)).catch(()=>{}); }, []);
  const s = d?.stats;
  const maxTrend = Math.max(1, ...(d?.trends||[]).map(t=>t.count));
  const maxArea = Math.max(1, ...(d?.areas||[]).map(a=>a.count));
  return (
    <div className="max-w-7xl">
      <p className="text-xs font-bold uppercase tracking-wide text-lime-700">Admin Portal</p>
      <h1 className="text-3xl font-extrabold">Operations dashboard</h1>
      <p className="muted mt-1">Real data from the RITVYA database.</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-8">{cards(s).map((c,i)=><Reveal key={i} delay={i*35}><div className="card p-5 flex items-start justify-between hover-lift"><div><div className={`text-2xl font-extrabold ${c.color}`}>{typeof c.value === "number" ? <CountUp value={c.value}/> : (c.value ?? "-")}</div><div className="text-xs muted mt-1">{c.label}</div></div><span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-navy/[0.04]"><c.icon className={c.color} size={18}/></span></div></Reveal>)}</div>
      <div className="grid lg:grid-cols-3 gap-6 mt-6">
        <div className="card p-6 hover-lift"><h2 className="font-bold flex items-center gap-2"><TrendingUp size={18}/>Complaint trends (7 days)</h2><div className="mt-6 space-y-3">{(d?.trends||[]).map(t=><div key={t.label} className="flex items-center gap-3 text-xs"><span className="w-10 muted">{t.label}</span><div className="flex-1 h-2.5 rounded-full bg-navy/5 overflow-hidden"><div className="h-full bg-blue rounded-full transition-all duration-700" style={{width:`${(t.count/maxTrend)*100}%`}}/></div><span className="font-bold w-6 text-right">{t.count}</span></div>)}</div></div>
        <div className="card p-6 hover-lift"><h2 className="font-bold flex items-center gap-2"><MapPin size={18}/>Area distribution</h2><div className="mt-6 space-y-3">{(d?.areas||[]).length===0?<p className="text-sm muted">No address data yet.</p>:(d.areas).map(a=><div key={a.label} className="flex items-center gap-3 text-xs"><span className="w-24 truncate muted">{a.label}</span><div className="flex-1 h-2.5 rounded-full bg-navy/5 overflow-hidden"><div className="h-full bg-lime rounded-full transition-all duration-700" style={{width:`${(a.count/maxArea)*100}%`}}/></div><span className="font-bold w-6 text-right">{a.count}</span></div>)}</div></div>
        <div className="card p-6 hover-lift"><h2 className="font-bold flex items-center gap-2"><Clock3 size={18}/>Recent activity</h2><div className="mt-4 divide-y divide-navy/5">{(d?.recent||[]).length===0?<p className="text-sm muted">No activity yet.</p>:d.recent.slice(0,7).map((l,i)=><div key={i} className="py-2 animate-fade-in"><div className="flex gap-2 items-center"><StatusBadge status={l.toStatus}/><span className="text-xs muted ml-auto">{fmt(l.createdAt)}</span></div><div className="text-xs muted mt-1 truncate">{l.complaint?.trackingCode} · {l.byUser?.name}</div></div>)}</div></div>
      </div>
      <div className="card p-6 mt-6 flex flex-wrap items-center gap-3 hover-lift"><span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy/[0.04] text-blue"><Map size={20}/></span><span className="text-sm font-semibold flex-1">Map overview</span><Link to="/admin/map" className="btn-outline">Open map</Link><Link to="/admin/complaints" className="btn-primary">Review complaints</Link></div>
    </div>
  );
}
