import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import { StatusBadge } from "../../components/StatusBadge";

export default function WorkerTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(()=>{ api.get("/worker/tasks").then(r=>setTasks(r.data.tasks)).catch(()=>{}).finally(()=>setLoading(false)); }, []);
  return (
    <div className="max-w-6xl">
      <h1 className="text-3xl font-extrabold">My tasks</h1>
      <p className="muted mt-1">Complaints assigned to you for repair.</p>
      <div className="card mt-6 overflow-hidden">
        {loading ? <div className="p-8 text-center muted">Loading...</div> : tasks.length===0 ? <div className="p-12 text-center muted">No tasks assigned yet.</div> : (
          <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-bg text-tgrey text-xs uppercase tracking-wide"><tr><th className="text-left px-5 py-3">Code</th><th className="text-left px-5 py-3">Issue</th><th className="text-left px-5 py-3">Reported by</th><th className="text-left px-5 py-3">Status</th><th className="px-5 py-3"></th></tr></thead>
          <tbody className="divide-y divide-navy/5">{tasks.map(t=>(<tr key={t.id} className="hover:bg-bg/60"><td className="px-5 py-4 font-mono text-xs font-semibold">{t.trackingCode}</td><td className="px-5 py-4"><div className="font-medium max-w-xs truncate">{t.title}</div><div className="text-xs muted mt-0.5">{t.address}</div></td><td className="px-5 py-4 text-xs">{t.citizen?.name||"—"}</td><td className="px-5 py-4"><StatusBadge status={t.status}/></td><td className="px-5 py-4"><Link to={`/worker/tasks/${t.id}`} className="text-blue font-semibold hover:underline text-xs">Open</Link></td></tr>))}</tbody></table></div>
        )}
      </div>
    </div>
  );
}
