import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FilePlus2, ListChecks, Lightbulb, ArrowRight } from "lucide-react";
import { api } from "../../lib/api";
import { StatusBadge } from "../../components/StatusBadge";
import { useAuth } from "../../lib/auth";

export default function CitizenDashboard() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  useEffect(() => { api.get("/complaints/mine").then(r=>setItems(r.data.complaints)).catch(()=>{}); }, []);
  const open = items.filter(c=>!["RESOLVED","REJECTED"].includes(c.status)).length;
  const done = items.filter(c=>c.status==="RESOLVED").length;

  return (
    <div className="max-w-6xl">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="text-3xl font-extrabold">Hello, {user?.name?.split(" ")[0]}</h1><p className="muted mt-1">Here is what is happening with your reports.</p></div>
        <Link to="/citizen/report" className="btn-primary"><FilePlus2 size={18}/>Report a streetlight</Link>
      </div>
      <div className="grid sm:grid-cols-3 gap-5 mt-8">
        <div className="card p-6"><div className="text-3xl font-extrabold">{items.length}</div><div className="text-sm muted mt-1">Total reports</div></div>
        <div className="card p-6"><div className="text-3xl font-extrabold text-blue">{open}</div><div className="text-sm muted mt-1">Open reports</div></div>
        <div className="card p-6"><div className="text-3xl font-extrabold text-success">{done}</div><div className="text-sm muted mt-1">Resolved</div></div>
      </div>
      <div className="mt-8 grid lg:grid-cols-3 gap-6">
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4"><h2 className="font-bold">Recent reports</h2><Link to="/citizen/complaints" className="text-sm text-blue font-semibold hover:underline">View all</Link></div>
          {items.length===0 ? <div className="text-center py-10 muted"><Lightbulb className="mx-auto mb-3 text-lime-700" size={32}/><p className="text-sm">No reports yet. Notice a faulty streetlight?</p><Link to="/citizen/report" className="btn-primary mt-4 inline-flex">Report now <ArrowRight size={16}/></Link></div> : (
            <div className="divide-y divide-navy/5">
              {items.slice(0,5).map(c=>(
                <Link key={c.id} to={`/citizen/complaints/${c.id}`} className="flex items-center gap-4 py-3 hover:bg-bg/60 rounded-lg px-2 -mx-2 transition">
                  <div className="flex-1 min-w-0"><div className="font-medium truncate text-sm">{c.title}</div><div className="text-xs muted mt-0.5">{c.address}</div></div>
                  <StatusBadge status={c.status}/>
                </Link>
              ))}
            </div>
          )}
        </div>
        <div className="card p-6">
          <h2 className="font-bold flex items-center gap-2"><ListChecks size={18}/>Quick tip</h2>
          <p className="muted text-sm mt-3 leading-relaxed">Include a clear photo and an accurate location when you report. It helps administrators verify and assign the right worker faster.</p>
          <Link to="/how-it-works" className="text-sm text-blue font-semibold hover:underline inline-block mt-4">Learn how it works</Link>
        </div>
      </div>
    </div>
  );
}
