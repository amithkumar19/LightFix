import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Search, Wrench, Navigation, MapPin, Camera } from "lucide-react";
import { api, errMsg } from "../../lib/api";
import { useToast } from "../../components/Toast";
import { StatusBadge } from "../../components/StatusBadge";
import { LeafletMap } from "../../components/Map";
import { Confirm } from "../../components/Confirm";

const fmt = d => d ? new Date(d).toLocaleString() : "—";
export default function WorkerTaskDetail() {
  const { id } = useParams();
  const toast = useToast();
  const [t, setT] = useState(null);
  const [note, setNote] = useState("");
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const load = () => api.get(`/worker/tasks/${id}`).then(r=>setT(r.data.task)).catch(e=>toast.error(errMsg(e)));
  useEffect(()=>{ load(); },[id]);
  const update = async (status) => { setBusy(true); const fd=new FormData(); fd.append("status",status); fd.append("note",note); if(photo) fd.append("photo",photo); try { await api.patch(`/worker/tasks/${id}`,fd,{headers:{"Content-Type":"multipart/form-data"}}); toast.success(`Task marked ${status.replaceAll("_"," ").toLowerCase()}.`); setNote(""); setPhoto(null); load(); } catch(e){ toast.error(errMsg(e)); } finally { setBusy(false); } };
  const openNav = () => t?.latitude!=null&&t?.longitude!=null ? window.open(`https://www.openstreetmap.org/?mlat=${t.latitude}&mlon=${t.longitude}#map=18/${t.latitude}/${t.longitude}`,"_blank") : toast.error("No coordinates captured.");
  if(!t) return <div className="card p-8 text-center muted">Loading...</div>;
  const closed = ["RESOLVED","REJECTED"].includes(t.status);
  return (
    <div className="max-w-5xl"><p className="text-xs font-bold uppercase tracking-wide text-lime-700 mb-3">Maintenance Portal</p><Link to="/worker/tasks" className="text-sm text-blue font-semibold hover:underline inline-flex items-center gap-2 mb-5">← All tasks</Link>
      <div className="flex flex-wrap items-start justify-between gap-4"><div><div className="text-xs text-tgrey">TASK <span className="font-mono font-bold text-navy ml-2">{t.trackingCode}</span></div><h1 className="text-3xl font-extrabold mt-2">{t.title}</h1><p className="muted text-sm mt-1">Priority: {t.priority}</p></div><StatusBadge status={t.status}/></div>
      <div className="grid lg:grid-cols-3 gap-6 mt-6"><div className="lg:col-span-2 space-y-6"><div className="card p-6"><h2 className="text-xs font-bold text-tgrey uppercase">Issue</h2><p className="mt-2 text-sm">{t.description}</p><div className="grid sm:grid-cols-2 gap-4 mt-5 text-sm"><div><div className="text-xs text-tgrey">Location</div><p className="flex gap-2 mt-1 font-medium"><MapPin size={16}/>{t.address}</p>{t.landmark&&<p className="text-xs muted">{t.landmark}</p>}</div><div><div className="text-xs text-tgrey">Reported by</div><p className="mt-1 font-medium">{t.citizen?.name}</p><p className="text-xs muted">{t.citizen?.phone||""}</p></div></div>{t.photoUrl&&<div className="mt-5"><div className="text-xs text-tgrey mb-2">Original photograph</div><img src={t.photoUrl} alt="Reported streetlight" className="max-h-72 rounded-xl border border-navy/10"/></div>}{t.latitude!=null&&t.longitude!=null&&<div className="mt-5"><LeafletMap lat={t.latitude} lng={t.longitude} onPick={()=>{}}/></div>}</div><div className="card p-6"><h2 className="font-bold mb-5">History</h2><ol className="space-y-5 border-l-2 border-navy/10 pl-6 ml-1">{t.logs.map((l,i)=><li key={i} className="relative"><span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full bg-lime ring-4 ring-white"/><div className="flex flex-wrap gap-2 items-center"><StatusBadge status={l.toStatus}/><span className="text-xs muted">{fmt(l.createdAt)}</span></div>{l.note&&<p className="text-sm muted mt-1">{l.note}</p>}</li>)}</ol></div></div>
        <div className="card p-6 h-fit"><h2 className="font-bold">Repair workflow</h2>{closed?<p className="muted text-sm mt-3">This task is closed.</p>:<><button onClick={openNav} className="btn-outline w-full mt-4"><Navigation size={16}/>Navigate to location</button><textarea className="input min-h-24 mt-4" placeholder="Maintenance notes..." value={note} onChange={e=>setNote(e.target.value)}/>{(t.status==="ASSIGNED"||t.status==="IN_PROGRESS")&&<div className="mt-4"><label className="label">Completion photograph</label><input type="file" accept="image/jpeg,image/png,image/webp" className="input text-xs" onChange={e=>setPhoto(e.target.files?.[0]||null)}/><p className="text-xs muted mt-1">Required when submitting a repair.</p></div>}<div className="mt-5 grid gap-2">{t.status==="ASSIGNED"&&<button onClick={()=>update("IN_PROGRESS")} className="btn-secondary w-full" disabled={busy}><Wrench size={16}/>Start repair</button>}{t.status==="IN_PROGRESS"&&<Confirm message="Submit this repair for admin verification?" className="btn-primary w-full" onConfirm={()=>update("RESOLUTION_SUBMITTED")}><Camera size={16}/>Submit repair completion</Confirm>}{t.status==="RESOLVED"&&<p className="text-sm text-success">Repair verified by admin.</p>}</div></>}</div>
      </div>
    </div>
  );
}
