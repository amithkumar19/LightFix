import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import { StatusBadge } from "../../components/StatusBadge";

export default function AdminAssignments() {
  const [tasks, setTasks] = useState([]);
  useEffect(()=>{ api.get("/admin/assignments").then(r=>setTasks(r.data.tasks)).catch(()=>{}); },[]);
  return (
    <div className="max-w-6xl"><p className="text-xs font-bold uppercase tracking-wide text-lime-700">Admin Portal</p><h1 className="text-3xl font-extrabold">Assignments</h1><p className="muted mt-1">Monitor every assigned maintenance task.</p>
      <div className="card mt-6 overflow-hidden">{tasks.length===0?<div className="p-12 text-center muted">No assignments yet.</div>:<div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-bg/70 text-tgrey text-xs uppercase"><tr><th className="text-left px-5 py-3">Code</th><th className="text-left px-5 py-3">Issue</th><th className="text-left px-5 py-3">Worker</th><th className="text-left px-5 py-3">Status</th><th className="px-5 py-3"></th></tr></thead><tbody className="divide-y divide-navy/5">{tasks.map(t=><tr key={t.id} className="table-row-hover"><td className="px-5 py-4 font-mono text-xs">{t.trackingCode}</td><td className="px-5 py-4"><div className="font-medium">{t.title}</div><div className="text-xs muted">{t.address}</div></td><td className="px-5 py-4">{t.worker?.name||"-"}</td><td className="px-5 py-4"><StatusBadge status={t.status}/></td><td className="px-5 py-4"><Link to={`/admin/complaints/${t.id}`} className="text-blue font-semibold text-xs hover:underline">View</Link></td></tr>)}</tbody></table></div>}</div>
    </div>
  );
}
