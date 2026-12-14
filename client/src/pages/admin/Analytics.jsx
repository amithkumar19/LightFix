import { useEffect, useState } from "react";
import { api } from "../../lib/api";

function Bars({ title, rows, color }) {
  const max = Math.max(1, ...rows.map(r=>r.count));
  return <div className="card p-6"><h2 className="font-bold">{title}</h2><div className="mt-5 space-y-3">{rows.length===0?<p className="text-sm muted">No data.</p>:rows.map(r=><div key={r.label||r.priority||r.faultType} className="flex items-center gap-3 text-xs"><span className="w-32 muted truncate">{r.label||r.priority||(r.faultType||"NONE").replaceAll("_"," ")}</span><div className="flex-1 h-2.5 rounded-full bg-navy/5 overflow-hidden"><div className={`h-full ${color} rounded-full`} style={{width:`${(r.count/max)*100}%`}}/></div><span className="font-bold w-6 text-right">{r.count}</span></div>)}</div></div>;
}

export default function AdminAnalytics() {
  const [d, setD] = useState(null);
  useEffect(()=>{ api.get("/admin/analytics").then(r=>setD(r.data)).catch(()=>{}); },[]);
  return (
    <div className="max-w-6xl"><p className="text-xs font-bold uppercase tracking-wide text-lime-700">Admin Portal</p><h1 className="text-3xl font-extrabold">Analytics</h1><p className="muted mt-1">Derived from stored complaints and status logs. No invented data.</p>
      <div className="grid md:grid-cols-2 gap-6 mt-6"><Bars title="Complaints by status" color="bg-blue" rows={Object.entries(d?.stats||{}).filter(([k])=>!["clients","workers","total"].includes(k)).map(([label,count])=>({label:label.replaceAll("_"," "),count}))}/><Bars title="Complaints by priority" color="bg-lime-700" rows={d?.priority||[]}/><Bars title="Fault types" color="bg-purple-600" rows={d?.fault||[]}/><Bars title="Areas" color="bg-success" rows={d?.areas||[]}/></div>
    </div>
  );
}
