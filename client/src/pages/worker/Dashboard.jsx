import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Wrench, CircleCheck, Clock3, AlertTriangle } from "lucide-react";
import { api } from "../../lib/api";
import { StatusBadge } from "../../components/StatusBadge";
import { useAuth } from "../../lib/auth";
import { Reveal } from "../../components/Reveal";
import { CountUp } from "../../components/CountUp";

export default function WorkerDashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [notes, setNotes] = useState([]);
  useEffect(()=>{ api.get("/worker/tasks").then(r=>setTasks(r.data.tasks)).catch(()=>{}); api.get("/worker/notifications").then(r=>setNotes(r.data.notifications.slice(0,4))).catch(()=>{}); },[]);
  const count = s => tasks.filter(t=>t.status===s).length;
  const cards = [
    {label:"Assigned tasks",value:tasks.length,icon:Wrench,color:"text-navy"},
    {label:"New tasks",value:count("ASSIGNED"),icon:Clock3,color:"text-blue"},
    {label:"In progress",value:count("IN_PROGRESS")+count("RESOLUTION_SUBMITTED"),icon:Wrench,color:"text-amber-600"},
    {label:"Completed",value:count("RESOLVED"),icon:CircleCheck,color:"text-success"},
    {label:"Priority tasks",value:tasks.filter(t=>t.priority==="HIGH").length,icon:AlertTriangle,color:"text-danger"},
  ];
  return (
    <div className="max-w-6xl"><p className="text-xs font-bold uppercase tracking-wide text-lime-700">Maintenance Portal</p><h1 className="text-3xl font-extrabold">Hello, {user?.name?.split(" ")[0]}</h1><p className="muted mt-1">Your assigned repair work.</p>
      <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4 mt-8">{cards.map((c,i)=><Reveal key={i} delay={i*45}><div className="card p-5 flex items-start justify-between hover-lift"><div><div className={`text-2xl font-extrabold ${c.color}`}><CountUp value={c.value}/></div><div className="text-xs muted mt-1">{c.label}</div></div><span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-navy/[0.04]"><c.icon className={c.color} size={18}/></span></div></Reveal>)}</div>
      <div className="grid lg:grid-cols-3 gap-6 mt-6"><div className="card p-6 lg:col-span-2 hover-lift"><div className="flex justify-between items-center mb-4"><h2 className="font-bold">Recent activity</h2><Link to="/worker/tasks" className="text-sm text-blue font-semibold hover:underline">All tasks</Link></div>{tasks.length===0?<p className="text-sm muted">No tasks assigned yet.</p>:<div className="divide-y divide-navy/5">{tasks.slice(0,6).map(t=><Link key={t.id} to={`/worker/tasks/${t.id}`} className="flex items-center gap-3 py-3 px-3 -mx-2 hover:bg-navy/[0.03] rounded-xl transition-all duration-200 hover:translate-x-0.5"><div className="flex-1 min-w-0"><div className="text-sm font-medium truncate">{t.title}</div><div className="text-xs muted">{t.trackingCode} · {t.address}</div></div><StatusBadge status={t.status}/></Link>)}</div>}</div><div className="card p-6 hover-lift"><h2 className="font-bold">Notifications</h2>{notes.length===0?<p className="muted text-sm mt-3">Nothing new.</p>:<div className="mt-3 divide-y divide-navy/5">{notes.map(n=><div key={n.id} className="py-2 animate-fade-in"><div className="text-sm font-medium">{n.title}</div><div className="text-xs muted">{n.body}</div></div>)}</div>}<Link to="/worker/notifications" className="text-sm text-blue font-semibold hover:underline mt-4 inline-block">All notifications</Link></div></div>
    </div>
  );
}
