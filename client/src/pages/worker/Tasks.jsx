import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import { StatusBadge } from "../../components/StatusBadge";
import { useAuth } from "../../lib/auth";

export default function WorkerTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  useEffect(()=>{ api.get("/worker/tasks").then(r=>setTasks(r.data.tasks)).catch(()=>{}); },[]);
  const mine = tasks.filter(t=>t.workerId===user?.id);
  return (
    <div className="max-w-6xl"><p className="text-xs font-bold uppercase tracking-wide text-lime-700">Maintenance Portal</p><h1 className="text-3xl font-extrabold">My tasks</h1><p className="muted mt-1">Only tasks assigned to your account are shown. Backend verifies ownership on every request.</p>
      <div className="card mt-6 overflow-hidden">{mine.length===0?<div className="p-12 text-center muted">No tasks assigned yet.</div>:<div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-bg/70 text-tgrey text-xs uppercase"><tr><th className="text-left px-5 py-3">Code</th><th className="text-left px-5 py-3">Issue</th><th className="text-left px-5 py-3">Priority</th><th className="text-left px-5 py-3">Status</th><th className="px-5 py-3"></th></tr></thead><tbody className="divide-y divide-navy/5">{mine.map(t=><tr key={t.id} className="table-row-hover"><td className="px-5 py-4 font-mono text-xs">{t.trackingCode}</td><td className="px-5 py-4"><div className="font-medium">{t.title}</div><div className="text-xs muted">{t.address}</div></td><td className="px-5 py-4 text-xs">{t.priority}</td><td className="px-5 py-4"><StatusBadge status={t.status}/></td><td className="px-5 py-4"><Link to={`/worker/tasks/${t.id}`} className="text-blue font-semibold text-xs hover:underline">Open</Link></td></tr>)}</tbody></table></div>}</div>
    </div>
  );
}
