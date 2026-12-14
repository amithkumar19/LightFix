import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "../../lib/api";
import { StatusBadge } from "../../components/StatusBadge";

export default function MyComplaints() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => { api.get("/complaints/mine").then(r=>setItems(r.data.complaints)).catch(()=>{}).finally(()=>setLoading(false)); }, []);
  return (
    <div className="max-w-6xl">
      <h1 className="text-3xl font-extrabold">My complaints</h1>
      <p className="muted mt-1">All reports you have submitted, newest first.</p>
      <div className="card mt-6 overflow-hidden">
        {loading ? <div className="p-8 text-center muted">Loading...</div> : items.length===0 ? (
          <div className="p-12 text-center muted"><p>No complaints yet.</p><Link to="/citizen/report" className="btn-primary mt-4 inline-flex">Report an issue</Link></div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-bg text-tgrey text-xs uppercase tracking-wide"><tr><th className="text-left px-5 py-3">Tracking code</th><th className="text-left px-5 py-3">Issue</th><th className="text-left px-5 py-3">Status</th><th className="text-left px-5 py-3">Submitted</th><th className="px-5 py-3"></th></tr></thead>
              <tbody className="divide-y divide-navy/5">
                {items.map(c=>(
                  <tr key={c.id} className="hover:bg-bg/60">
                    <td className="px-5 py-4 font-mono text-xs font-semibold">{c.trackingCode}</td>
                    <td className="px-5 py-4"><div className="font-medium">{c.title}</div><div className="text-xs muted mt-0.5">{c.address}</div></td>
                    <td className="px-5 py-4"><StatusBadge status={c.status}/></td>
                    <td className="px-5 py-4 muted text-xs">{new Date(c.createdAt).toLocaleDateString()}</td>
                    <td className="px-5 py-4"><Link to={`/citizen/complaints/${c.id}`} className="text-blue font-semibold hover:underline text-xs">View</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
