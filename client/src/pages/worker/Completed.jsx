import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { CircleCheck } from "lucide-react";
import { api } from "../../lib/api";

export default function WorkerCompleted() {
  const [tasks, setTasks] = useState([]);
  useEffect(()=>{ api.get("/worker/tasks").then(r=>setTasks(r.data.tasks.filter(t=>t.status==="RESOLVED"||t.status==="RESOLUTION_SUBMITTED"))).catch(()=>{}); },[]);
  return (
    <div className="max-w-6xl"><p className="text-xs font-bold uppercase tracking-wide text-lime-700">Maintenance Portal</p><h1 className="text-3xl font-extrabold">Completed repairs</h1><p className="muted mt-1">Submitted and verified repair history.</p>
      <div className="card mt-6 overflow-hidden">{tasks.length===0?<div className="p-12 text-center muted"><CircleCheck className="mx-auto mb-3" size={32}/>No completed repairs yet.</div>:<div className="divide-y divide-navy/5">{tasks.map(t=><Link key={t.id} to={`/worker/tasks/${t.id}`} className="flex items-center gap-4 px-5 py-4 hover:bg-navy/[0.03] transition-all duration-200"><div className="flex-1"><div className="font-medium text-sm">{t.title}</div><div className="text-xs muted">{t.trackingCode} · {t.address}</div></div><span className={`text-xs font-semibold ${t.status==="RESOLVED"?"text-success":"text-purple-700"}`}>{t.status.replaceAll("_"," ")}</span></Link>)}</div>}</div>
    </div>
  );
}
