import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, MapPin, Navigation, Camera } from "lucide-react";
import { api, errMsg } from "../../lib/api";
import { useToast } from "../../components/Toast";
import { StatusBadge } from "../../components/StatusBadge";
import { LeafletMap } from "../../components/Map";

const fmt = (d) => d ? new Date(d).toLocaleString() : "—";

export default function WorkerTaskDetail() {
  const { id } = useParams();
  const toast = useToast();
  const [t, setT] = useState(null);
  const [note, setNote] = useState("");
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const load = () => api.get(`/worker/tasks/${id}`).then(r=>setT(r.data.task)).catch(e=>toast.error(errMsg(e)));
  useEffect(()=>{ load(); }, [id]);
  const update = async (status) => {
    setBusy(true);
    const fd = new FormData();
    fd.append("status", status); fd.append("note", note);
    if (photo) fd.append("photo", photo);
    try { await api.patch(`/worker/tasks/${id}`, fd, { headers: { "Content-Type":"multipart/form-data" } }); toast.success(`Task marked ${status}.`); setNote(""); setPhoto(null); load(); }
    catch(e){ toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  const nav = () => {
    if (t?.latitude != null && t?.longitude != null) window.open(`https://www.openstreetmap.org/?mlat=${t.latitude}&mlon=${t.longitude}#map=18/${t.latitude}/${t.longitude}`, "_blank");
    else toast.error("No coordinates captured for this report.");
  };
  if (!t) return <div className="card p-8 text-center muted">Loading...</div>;
  const closed = ["RESOLVED","REJECTED"].includes(t.status);
  return (
    <div className="max-w-5xl">
      <Link to="/worker/tasks" className="text-sm text-blue font-semibold hover:underline inline-flex items-center gap-2 mb-5"><ArrowLeft size={16}/>All tasks</Link>
      <div className="flex flex-wrap items-start justify-between gap-4"><div><div className="text-xs text-tgrey">TRACKING CODE <span className="font-mono font-bold text-navy ml-2">{t.trackingCode}</span></div><h1 className="text-3xl font-extrabold mt-2">{t.title}</h1></div><StatusBadge status={t.status}/></div>
      <div className="grid lg:grid-cols-3 gap-6 mt-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6"><h2 className="font-bold text-sm text-tgrey uppercase tracking-wide">Issue</h2><p className="mt-2 text-sm leading-relaxed">{t.description}</p>
            <div className="grid sm:grid-cols-2 gap-4 mt-5 text-sm"><div><div className="text-xs text-tgrey">Location</div><p className="flex items-center gap-2 mt-1 font-medium"><MapPin size={16}/>{t.address}</p>{t.landmark && <p className="text-xs muted mt-1">Near: {t.landmark}</p>}</div><div><div className="text-xs text-tgrey">Reported by</div><p className="mt-1 font-medium">{t.citizen?.name||"—"}</p><p className="text-xs muted">{t.citizen?.phone||""}</p></div></div>
            {t.photoUrl && <div className="mt-5"><div className="text-xs text-tgrey mb-2">Report photo</div><img src={t.photoUrl} alt="Reported streetlight" className="max-h-72 rounded-xl border border-navy/10"/></div>}
            {t.latitude != null && t.longitude != null && <div className="mt-5"><LeafletMap lat={t.latitude} lng={t.longitude} onPick={()=>{}}/></div>}
          </div>
          <div className="card p-6"><h2 className="font-bold mb-5">History</h2><ol className="space-y-5 border-l-2 border-navy/10 pl-6 ml-1">{t.logs.map((l,i)=>(<li key={i} className="relative"><span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full bg-lime ring-4 ring-white"/><div className="flex flex-wrap items-center gap-2"><StatusBadge status={l.toStatus}/><span className="text-xs text-tgrey">{fmt(l.createdAt)}</span></div>{l.note && <p className="text-sm muted mt-1">{l.note}</p>}</li>))}</ol></div>
        </div>
        <div className="card p-6 h-fit">
          <h2 className="font-bold">Update progress</h2>
          {closed ? <p className="muted text-sm mt-3">This task is already closed.</p> : (
            <>
              <button onClick={nav} className="btn-outline w-full mt-4"><Navigation size={16}/>Open in maps</button>
              <textarea className="input min-h-24 mt-4" placeholder="Work note..." value={note} onChange={e=>setNote(e.target.value)}/>
              <div className="mt-4"><label className="label">Repair photo <span className="text-tgrey">(optional)</span></label><input type="file" accept="image/jpeg,image/png,image/webp" className="input text-xs" onChange={e=>setPhoto(e.target.files?.[0]||null)}/></div>
              <div className="mt-5 grid gap-2"><button onClick={()=>update("IN_PROGRESS")} className="btn-secondary w-full" disabled={busy}>Start / mark in progress</button><button onClick={()=>update("RESOLVED")} className="btn-primary w-full" disabled={busy}><Camera size={16}/>Mark resolved</button></div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
