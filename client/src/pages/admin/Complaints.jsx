import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import { StatusBadge } from "../../components/StatusBadge";

export default function AdminComplaints() {
  const [items, setItems] = useState([]);
  const [filter, setFilter] = useState("");
  const [loading, setLoading] = useState(true);
  useEffect(() => { setLoading(true); api.get("/admin/complaints", { params: filter ? { status: filter } : {} }).then(r=>setItems(r.data.complaints)).catch(()=>{}).finally(()=>setLoading(false)); }, [filter]);
  return (
    <div className="max-w-7xl">
      <h1 className="text-3xl font-extrabold">Complaints</h1>
      <p className="muted mt-1">Review, verify, and assign reports to maintenance workers.</p>
      <div className="mt-6 flex flex-wrap gap-2">
        {["", "REPORTED","VERIFIED","ASSIGNED","IN_PROGRESS","RESOLVED","REJECTED"].map(s=>(
          <button key={s} onClick={()=>setFilter(s)} className={`text-xs font-semibold rounded-full px-3 py-1.5 border transition ${filter===s?"bg-navy text-white border-navy":"bg-white text-tgrey border-navy/10 hover:text-navy"}`}>{s||"All"}</button>
        ))}
      </div>
      <div className="card mt-5 overflow-hidden">
        {loading ? <div className="p-8 text-center muted">Loading...</div> : items.length===0 ? <div className="p-12 text-center muted">No complaints found.</div> : (
          <div className="overflow-x-auto"><table className="w-full text-sm">
            <thead className="bg-bg text-tgrey text-xs uppercase tracking-wide"><tr><th className="text-left px-5 py-3">Code</th><th className="text-left px-5 py-3">Issue</th><th className="text-left px-5 py-3">Reporter</th><th className="text-left px-5 py-3">Status</th><th className="text-left px-5 py-3">Worker</th><th className="px-5 py-3"></th></tr></thead>
            <tbody className="divide-y divide-navy/5">{items.map(c=>(
              <tr key={c.id} className="hover:bg-bg/60">
                <td className="px-5 py-4 font-mono text-xs font-semibold">{c.trackingCode}</td>
                <td className="px-5 py-4"><div className="font-medium max-w-xs truncate">{c.title}</div><div className="text-xs muted mt-0.5">{c.address}</div></td>
                <td className="px-5 py-4"><div className="text-xs">{c.citizen.name}</div><div className="text-xs muted">{c.citizen.email}</div></td>
                <td className="px-5 py-4"><StatusBadge status={c.status}/></td>
                <td className="px-5 py-4 text-xs">{c.worker?.name || <span className="muted">Unassigned</span>}</td>
                <td className="px-5 py-4"><Link to={`/admin/complaints/${c.id}`} className="text-blue font-semibold hover:underline text-xs">Review</Link></td>
              </tr>
            ))}</tbody>
          </table></div>
        )}
      </div>
    </div>
  );
}
