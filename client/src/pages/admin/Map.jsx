import { useEffect, useState } from "react";
import { MapPin } from "lucide-react";
import { api } from "../../lib/api";
import { LeafletMap } from "../../components/Map";
import { StatusBadge } from "../../components/StatusBadge";
import { Link } from "react-router-dom";

export default function AdminMap() {
  const [items, setItems] = useState([]);
  const [selected, setSelected] = useState(null);
  useEffect(()=>{ api.get("/admin/map").then(r=>setItems(r.data.complaints)).catch(()=>{}); },[]);
  const numeric = items.filter(c=>!isNaN(Number(c.latitude))&&!isNaN(Number(c.longitude))).map(c=>({...c,latitude:Number(c.latitude),longitude:Number(c.longitude)}));
  const center = numeric.length ? [numeric[0].latitude,numeric[0].longitude] : [20.5937,78.9629];
  return (
    <div className="max-w-6xl"><p className="text-xs font-bold uppercase tracking-wide text-lime-700">Admin Portal</p><h1 className="text-3xl font-extrabold">Map overview</h1><p className="muted mt-1">Reports with captured coordinates. {items.length} location(s).</p>
      <div className="grid lg:grid-cols-3 gap-6 mt-6">
        <div className="card p-6"><h2 className="font-bold mb-3">Located complaints</h2><div className="space-y-2 max-h-[480px] overflow-y-auto">{items.length===0?<p className="text-sm muted">No coordinates captured yet.</p>:items.map(c=><button key={c.id} onClick={()=>setSelected(c)} className={`w-full text-left rounded-lg border px-3 py-2 text-sm transition ${selected?.id===c.id?"border-lime bg-lime/10":"border-navy/10 hover:bg-bg/60"}`}><div className="font-mono text-xs font-semibold">{c.trackingCode}</div><div className="truncate text-xs muted">{c.title}</div><StatusBadge status={c.status}/></button>)}</div></div>
        <div className="lg:col-span-2 card p-6"><LeafletMap lat={selected?Number(selected.latitude):center[0]} lng={selected?Number(selected.longitude):center[1]} onPick={()=>{}}/>{selected&&<div className="mt-4 flex items-center gap-3"><MapPin className="text-blue" size={18}/><div className="text-sm flex-1"><div className="font-semibold">{selected.title}</div><div className="muted text-xs">{selected.address}</div></div><Link to={`/admin/complaints/${selected.id}`} className="btn-outline text-xs">Open</Link></div>}</div>
      </div>
    </div>
  );
}
