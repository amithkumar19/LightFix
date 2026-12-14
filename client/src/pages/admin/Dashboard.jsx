import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ListChecks, Users, CircleCheck, Clock3 } from "lucide-react";
import { api } from "../../lib/api";

export default function AdminDashboard() {
  const [s, setS] = useState(null);
  useEffect(() => { api.get("/admin/stats").then(r=>setS(r.data.stats)).catch(()=>{}); }, []);
  const cards = s ? [
    { label:"Total complaints", value:s.total, icon:ListChecks, color:"text-navy" },
    { label:"Awaiting verification", value:s.reported, icon:Clock3, color:"text-blue" },
    { label:"In progress", value:s.assigned+s.inProgress, icon:Clock3, color:"text-amber-600" },
    { label:"Resolved", value:s.resolved, icon:CircleCheck, color:"text-success" },
  ] : [];
  const bars = s ? [
    { label:"Reported", value:s.reported, color:"bg-blue" },
    { label:"Verified", value:s.verified, color:"bg-indigo-500" },
    { label:"Assigned", value:s.assigned, color:"bg-amber-500" },
    { label:"In progress", value:s.inProgress, color:"bg-orange-500" },
    { label:"Resolved", value:s.resolved, color:"bg-success" },
    { label:"Rejected", value:s.rejected, color:"bg-danger" },
  ] : [];
  const max = Math.max(1, ...bars.map(b=>b.value));
  return (
    <div className="max-w-6xl">
      <h1 className="text-3xl font-extrabold">Admin dashboard</h1>
      <p className="muted mt-1">Overview of reports, assignments, and the maintenance team.</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
        {cards.map((c,i)=><div key={i} className="card p-6 flex items-start justify-between"><div><div className={`text-3xl font-extrabold ${c.color}`}>{c.value}</div><div className="text-sm muted mt-1">{c.label}</div></div><c.icon className={c.color} size={22}/></div>)}
      </div>
      <div className="grid lg:grid-cols-3 gap-6 mt-6">
        <div className="card p-6 lg:col-span-2">
          <h2 className="font-bold">Complaints by status</h2>
          <div className="mt-6 space-y-4">
            {bars.map(b=><div key={b.label} className="flex items-center gap-4"><span className="text-xs muted w-24 shrink-0">{b.label}</span><div className="flex-1 h-3 rounded-full bg-navy/5 overflow-hidden"><div className={`h-full ${b.color} rounded-full transition-all`} style={{width:`${(b.value/max)*100}%`}}/></div><span className="text-sm font-bold w-8 text-right">{b.value}</span></div>)}
          </div>
        </div>
        <div className="card p-6">
          <h2 className="font-bold">Team</h2>
          <div className="mt-4 space-y-4 text-sm">
            <div className="flex items-center gap-3"><Users size={18} className="text-blue"/><span className="muted flex-1">Active workers</span><span className="font-bold">{s?.workers ?? "—"}</span></div>
            <div className="flex items-center gap-3"><Users size={18} className="text-blue"/><span className="muted flex-1">Registered citizens</span><span className="font-bold">{s?.citizens ?? "—"}</span></div>
          </div>
          <div className="mt-6 flex flex-col gap-2"><Link to="/admin/complaints" className="btn-primary w-full">Review complaints</Link><Link to="/admin/workers" className="btn-outline w-full">Manage workers</Link></div>
        </div>
      </div>
    </div>
  );
}
