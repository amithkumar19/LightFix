import { useEffect, useState } from "react";
import { api } from "../../lib/api";
import { Building2 } from "lucide-react";

export default function AdminDepartments() {
  const [areas, setAreas] = useState([]);
  useEffect(()=>{ api.get("/admin/analytics").then(r=>setAreas(r.data.areas||[])).catch(()=>{}); },[]);
  return (
    <div className="max-w-4xl"><p className="text-xs font-bold uppercase tracking-wide text-lime-700">Admin Portal</p><h1 className="text-3xl font-extrabold">Departments & areas</h1><p className="muted mt-1">Complaint areas currently recorded in the database.</p>
      <div className="card mt-6 p-6">{areas.length===0?<div className="text-center py-10 muted"><Building2 className="mx-auto mb-3" size={32}/>No areas recorded yet.</div>:<ul className="divide-y divide-navy/5">{areas.map(a=><li key={a.label} className="flex justify-between py-3 text-sm"><span>{a.label}</span><span className="font-bold">{a.count} complaint(s)</span></li>)}</ul>}</div>
    </div>
  );
}
