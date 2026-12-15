import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FilePlus2, ListChecks, Lightbulb, ArrowRight, Clock3, Wrench, CircleCheck, Bell } from "lucide-react";
import { api } from "../../lib/api";
import { StatusBadge } from "../../components/StatusBadge";
import { useAuth } from "../../lib/auth";
import { Reveal } from "../../components/Reveal";
import { CountUp } from "../../components/CountUp";

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [notes, setNotes] = useState([]);
  useEffect(() => {
    api.get("/complaints/mine").then(r=>setItems(r.data.complaints)).catch(()=>{});
    api.get("/citizen/notifications").then(r=>setNotes(r.data.notifications.slice(0,4))).catch(()=>{});
  }, []);
  const count = (s) => items.filter(c=>c.status===s).length;
  const pending = count("REPORTED") + count("VERIFIED") + count("ASSIGNED");
  const inProgress = count("IN_PROGRESS") + count("RESOLUTION_SUBMITTED");
  const resolved = count("RESOLVED");
  const cards = [
    { label:"Total complaints", value:items.length, icon:ListChecks, cls:"text-navy" },
    { label:"Pending", value:pending, icon:Clock3, cls:"text-blue" },
    { label:"In progress", value:inProgress, icon:Wrench, cls:"text-amber-600" },
    { label:"Resolved", value:resolved, icon:CircleCheck, cls:"text-success" },
  ];
  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4"><div><p className="text-xs font-bold uppercase tracking-wide text-lime-700">Client Portal</p><h1 className="text-3xl font-extrabold">Welcome, {user?.name?.split(" ")[0]}</h1><p className="muted mt-1">Track your reports and see the latest progress.</p></div><Link to="/citizen/report" className="btn-primary"><FilePlus2 size={18}/>Quick report</Link></div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">{cards.map((c,i)=><Reveal key={i} delay={i*50}><div className="card p-6 flex items-start justify-between hover-lift"><div><div className={`text-3xl font-extrabold ${c.cls}`}><CountUp value={c.value}/></div><div className="text-sm muted mt-1">{c.label}</div></div><span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy/[0.04]"><c.icon className={c.cls} size={20}/></span></div></Reveal>)}</div>
      <div className="mt-6 grid lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-2 hover-lift">
          <div className="flex items-center justify-between mb-4"><h2 className="font-bold">Recent complaints</h2><Link to="/citizen/complaints" className="text-sm text-blue font-semibold hover:underline">View all</Link></div>
          {items.length===0 ? <div className="text-center py-10 muted"><Lightbulb className="mx-auto mb-3 text-lime-700" size={32}/><p className="text-sm">No reports yet. Notice a faulty streetlight?</p><Link to="/citizen/report" className="btn-primary mt-4 inline-flex">Report now <ArrowRight size={16}/></Link></div> : <div className="divide-y divide-navy/5">{items.slice(0,6).map(c=><Link key={c.id} to={`/citizen/complaints/${c.id}`} className="flex items-center gap-4 py-3 px-3 -mx-2 hover:bg-navy/[0.03] rounded-xl transition-all duration-200 hover:translate-x-0.5"><div className="flex-1 min-w-0"><div className="font-medium truncate text-sm">{c.title}</div><div className="text-xs muted mt-0.5">{c.trackingCode} · {c.address}</div></div><StatusBadge status={c.status}/></Link>)}</div>}
        </div>
        <div className="space-y-6">
          <div className="card p-6 hover-lift"><h2 className="font-bold flex items-center gap-2"><Bell size={18}/>Notifications</h2>{notes.length===0?<p className="muted text-sm mt-3">Nothing new.</p>:<div className="mt-3 divide-y divide-navy/5">{notes.map(n=><div key={n.id} className="py-2 animate-fade-in"><div className="text-sm font-medium">{n.title}</div><div className="text-xs muted">{n.body}</div></div>)}</div>}<Link to="/citizen/notifications" className="text-sm text-blue font-semibold hover:underline mt-4 inline-block">All notifications</Link></div>
          <div className="card p-6 hover-lift"><h2 className="font-bold">Complaint activity</h2><p className="muted text-sm mt-2">Each complaint keeps a full status timeline. Open a report to see who verified, assigned, and repaired it.</p></div>
        </div>
      </div>
    </div>
  );
}
