import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { MapPin, Navigation } from "lucide-react";
import { api } from "../../lib/api";
import { StatusBadge } from "../../components/StatusBadge";
import { LeafletMap } from "../../components/Map";

export default function WorkerNavigation() {
  const [tasks, setTasks] = useState([]);
  const [selected, setSelected] = useState(null);
  useEffect(()=>{ api.get("/worker/tasks").then(r=>setTasks(r.data.tasks.filter(t=>t.latitude!=null&&t.longitude!=null))).catch(()=>{}); },[]);
  return (
    <div className="max-w-6xl"><p className="text-xs font-bold uppercase tracking-wide text-lime-700">Maintenance Portal</p><h1 className="text-3xl font-extrabold">Navigation</h1><p className="muted mt-1">Open a task in OpenStreetMap for directions.</p>
      <div className="grid lg:grid-cols-3 gap-6 mt-6"><div className="card p-6"><h2 className="font-bold mb-3">Tasks with locations</h2><div className="space-y-2 max-h-[480px] overflow-y-auto">{tasks.length===0?<p className="text-sm muted">No located tasks.</p>:tasks.map(t=><button key={t.id} onClick={()=>setSelected(t)} className={`w-full text-left rounded-lg border px-3 py-2 text-sm ${selected?.id===t.id?"border-lime bg-lime/10":"border-navy/10 hover:bg-bg/60"}`}><div className="font-mono text-xs">{t.trackingCode}</div><div className="truncate text-xs muted">{t.title}</div><StatusBadge status={t.status}/></button>)}</div></div><div className="lg:col-span-2 card p-6">{selected?<><LeafletMap lat={Number(selected.latitude)} lng={Number(selected.longitude)} onPick={()=>{}}/><div className="mt-4 flex items-center gap-3"><MapPin className="text-blue" size={18}/><div className="text-sm flex-1"><div className="font-semibold">{selected.title}</div><div className="text-xs muted">{selected.address}</div></div><button onClick={()=>window.open(`https://www.openstreetmap.org/?mlat=${selected.latitude}&mlon=${selected.longitude}#map=18/${selected.latitude}/${selected.longitude}`,"_blank")} className="btn-outline text-xs"><Navigation size={15}/>Directions</button><Link to={`/worker/tasks/${selected.id}`} className="btn-primary text-xs">Open task</Link></div></>:<div className="h-64 flex items-center justify-center muted text-sm">Select a task to view its location.</div>}</div></div>
    </div>
  );
}
