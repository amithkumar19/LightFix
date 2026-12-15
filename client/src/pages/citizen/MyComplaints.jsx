import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, CirclePlus } from "lucide-react";
import { api } from "../../lib/api";
import { StatusBadge } from "../../components/StatusBadge";

const statuses = ["", "REPORTED","VERIFIED","ASSIGNED","IN_PROGRESS","RESOLUTION_SUBMITTED","RESOLVED","REJECTED"];
export default function MyComplaints() {
  const [items, setItems] = useState([]);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    setLoading(true);
    const t = setTimeout(() => api.get("/complaints/mine", { params: { q, status } }).then(r=>setItems(r.data.complaints)).catch(()=>{}).finally(()=>setLoading(false)), 200);
    return () => clearTimeout(t);
  }, [q, status]);
  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap justify-between items-end gap-4"><div><p className="text-xs font-bold uppercase tracking-wide text-lime-700">Client Portal</p><h1 className="text-3xl font-extrabold">My complaints</h1><p className="muted mt-1">Search by tracking ID and filter by status.</p></div><Link to="/citizen/report" className="btn-primary"><CirclePlus size={18}/>New report</Link></div>
      <div className="card p-4 mt-6 flex flex-wrap gap-3"><div className="relative flex-1 min-w-[220px]"><Search className="absolute left-3 top-2.5 text-tgrey" size={16}/><input className="input pl-9" placeholder="Search tracking code or title..." value={q} onChange={e=>setQ(e.target.value)}/></div><select className="input max-w-xs" value={status} onChange={e=>setStatus(e.target.value)}>{statuses.map(s=><option key={s} value={s}>{s||"All statuses"}</option>)}</select></div>
      <div className="card mt-4 overflow-hidden">
        {loading ? <div className="p-8 text-center muted">Loading...</div> : items.length===0 ? <div className="p-12 text-center muted">No complaints found.</div> : <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-bg/70 text-tgrey text-xs uppercase tracking-wide"><tr><th className="text-left px-5 py-3">Tracking code</th><th className="text-left px-5 py-3">Issue</th><th className="text-left px-5 py-3">Status</th><th className="text-left px-5 py-3">Priority</th><th className="text-left px-5 py-3">Submitted</th><th className="px-5 py-3"></th></tr></thead><tbody className="divide-y divide-navy/5">{items.map(c=><tr key={c.id} className="table-row-hover"><td className="px-5 py-4 font-mono text-xs font-semibold">{c.trackingCode}</td><td className="px-5 py-4"><div className="font-medium">{c.title}</div><div className="text-xs muted mt-0.5">{c.address}</div></td><td className="px-5 py-4"><StatusBadge status={c.status}/></td><td className="px-5 py-4 text-xs">{c.priority}</td><td className="px-5 py-4 muted text-xs">{new Date(c.createdAt).toLocaleDateString()}</td><td className="px-5 py-4"><Link to={`/citizen/complaints/${c.id}`} className="text-blue font-semibold hover:underline text-xs">View</Link></td></tr>)}</tbody></table></div>}
      </div>
    </div>
  );
}
