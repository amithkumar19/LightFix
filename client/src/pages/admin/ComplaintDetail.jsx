import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, MapPin, Camera, Wrench } from "lucide-react";
import { api, errMsg } from "../../lib/api";
import { useToast } from "../../components/Toast";
import { StatusBadge } from "../../components/StatusBadge";
import { LeafletMap } from "../../components/Map";
import { Confirm } from "../../components/Confirm";

const fmt = d => d ? new Date(d).toLocaleString() : "—";
const transitions = {
  REPORTED: ["VERIFIED","REJECTED"], VERIFIED: ["ASSIGNED","REJECTED"], ASSIGNED: ["IN_PROGRESS","REJECTED"],
  IN_PROGRESS: ["RESOLUTION_SUBMITTED","REJECTED"], RESOLUTION_SUBMITTED: ["RESOLVED","IN_PROGRESS","REJECTED"],
  RESOLVED: ["IN_PROGRESS"], REJECTED: ["VERIFIED"],
};
const pretty = s => s.replaceAll("_"," ");

export default function AdminComplaintDetail() {
  const { id } = useParams();
  const toast = useToast();
  const [c, setC] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [workerId, setWorkerId] = useState("");
  const [note, setNote] = useState("");
  const [priority, setPriority] = useState("");
  const [busy, setBusy] = useState(false);
  const load = () => Promise.all([api.get(`/admin/complaints/${id}`).then(r=>setC(r.data.complaint)), api.get("/admin/workers").then(r=>setWorkers(r.data.workers.filter(w=>w.isActive)))]).catch(e=>toast.error(errMsg(e)));
  useEffect(()=>{ load(); },[id]);
  useEffect(()=>{ if(c){ setPriority(c.priority); setWorkerId(c.workerId||""); } },[c?.id]);
  const change = async (status, reason) => {
    setBusy(true);
    try { await api.patch(`/admin/complaints/${id}/status`, { status, note: reason || note }); toast.success(`Status updated to ${pretty(status)}.`); setNote(""); load(); }
    catch(e){ toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  const changePriority = async () => { setBusy(true); try { await api.patch(`/admin/complaints/${id}/priority`,{priority}); toast.success("Priority updated."); load(); } catch(e){toast.error(errMsg(e));} finally {setBusy(false);} };
  const assign = async () => { if(!workerId) return toast.error("Select a worker."); setBusy(true); try { await api.patch(`/admin/complaints/${id}/assign`,{workerId}); toast.success("Task assigned."); load(); } catch(e){toast.error(errMsg(e));} finally {setBusy(false);} };
  if(!c) return <div className="card p-8 text-center muted">Loading...</div>;
  return (
    <div className="max-w-5xl">
      <p className="text-xs font-bold uppercase tracking-wide text-lime-700 mb-3">Admin Portal</p>
      <Link to="/admin/complaints" className="text-sm text-blue font-semibold hover:underline inline-flex items-center gap-2 mb-5"><ArrowLeft size={16}/>All complaints</Link>
      <div className="flex flex-wrap items-start justify-between gap-4"><div><div className="text-xs text-tgrey">TRACKING CODE <span className="font-mono font-bold text-navy ml-2">{c.trackingCode}</span></div><h1 className="text-3xl font-extrabold mt-2">{c.title}</h1><p className="muted text-sm mt-1">Reported by {c.citizen?.name} · {c.citizen?.email}</p></div><StatusBadge status={c.status}/></div>
      <div className="grid lg:grid-cols-3 gap-6 mt-6">
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6"><h2 className="text-xs font-bold text-tgrey uppercase tracking-wide">Report</h2><p className="mt-2 text-sm leading-relaxed">{c.description}</p><div className="grid sm:grid-cols-2 gap-4 mt-5 text-sm"><div><div className="text-xs text-tgrey">Address</div><p className="flex items-center gap-2 mt-1 font-medium"><MapPin size={16}/>{c.address}</p>{c.landmark&&<p className="text-xs muted mt-1">Near: {c.landmark}</p>}</div><div><div className="text-xs text-tgrey">Fault / submitted</div><p className="mt-1 font-medium">{pretty(c.faultType||"NOT SPECIFIED")}</p><p className="text-xs muted">{fmt(c.createdAt)}</p></div></div>{c.photoUrl&&<div className="mt-5"><div className="text-xs text-tgrey mb-2">Photograph</div><img src={c.photoUrl} alt="Reported streetlight" className="max-h-72 rounded-xl border border-navy/10"/></div>}{c.latitude!=null&&c.longitude!=null&&<div className="mt-5"><LeafletMap lat={c.latitude} lng={c.longitude} onPick={()=>{}}/></div>}</div>
          <div className="card p-6"><h2 className="font-bold mb-5">Status history</h2><ol className="space-y-5 border-l-2 border-navy/10 pl-6 ml-1">{c.logs.map((l,i)=><li key={i} className="relative"><span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full bg-lime ring-4 ring-white"/><div className="flex flex-wrap items-center gap-2"><StatusBadge status={l.toStatus}/><span className="text-xs text-tgrey">{fmt(l.createdAt)}</span>{l.byUser&&<span className="text-xs text-tgrey">by {l.byUser.name} ({l.byUser.role.toLowerCase()})</span>}</div>{l.note&&<p className="text-sm muted mt-1">{l.note}</p>}</li>)}</ol></div>
        </div>
        <div className="space-y-6">
          <div className="card p-6"><h2 className="font-bold">Assignment</h2><p className="text-xs muted mt-1 mb-3">Current: {c.worker?.name||"Unassigned"}</p><select className="input" value={workerId} onChange={e=>setWorkerId(e.target.value)}><option value="">Select maintenance worker...</option>{workers.map(w=><option key={w.id} value={w.id}>{w.name} ({w._count?.assignments||0} tasks)</option>)}</select><button onClick={assign} className="btn-secondary w-full mt-3" disabled={busy}>Assign / reassign</button></div>
          <div className="card p-6"><h2 className="font-bold">Priority</h2><div className="flex gap-2 mt-3">{["LOW","NORMAL","HIGH"].map(p=><button key={p} onClick={()=>setPriority(p)} className={`flex-1 text-xs font-semibold rounded-lg py-2 border ${priority===p?"bg-lime text-navy border-lime":"border-navy/10 text-tgrey"}`}>{p}</button>)}</div><button onClick={changePriority} className="btn-outline w-full mt-3" disabled={busy}>Save priority</button></div>
          <div className="card p-6"><h2 className="font-bold">Status controls</h2><p className="text-xs muted mt-1">Only valid workflow transitions are available.</p><textarea className="input min-h-20 mt-3" placeholder="Reason or note..." value={note} onChange={e=>setNote(e.target.value)}/><div className="grid grid-cols-2 gap-2 mt-3">{(transitions[c.status]||[]).map(s=>(s==="REJECTED"||(c.status==="RESOLVED"&&s==="IN_PROGRESS") ? <Confirm key={s} message={`Provide a reason and confirm ${pretty(s)}?`} className="text-xs font-semibold rounded-lg px-2 py-2 border border-navy/10 text-danger hover:bg-red-50" onConfirm={()=>change(s)}>{pretty(s)}</Confirm> : <button key={s} onClick={()=>change(s)} disabled={busy} className="text-xs font-semibold rounded-lg px-2 py-2 border border-navy/10 text-tgrey hover:text-navy hover:bg-bg/60">{pretty(s)}</button>))}</div>{(c.status==="RESOLUTION_SUBMITTED")&&<Confirm message="Verify the repair as completed?" className="btn-primary w-full mt-3" onConfirm={()=>change("RESOLVED","Repair verified by administrator.")}><Wrench size={16}/>Verify repair</Confirm>}</div>
          {(c.resolutionNote||c.resolutionPhotoUrl)&&<div className="card p-6 border-l-4 border-l-success"><h2 className="font-bold flex items-center gap-2"><Camera size={18}/>Repair evidence</h2><p className="muted text-sm mt-2">{c.resolutionNote||"Photo uploaded by maintenance worker."}</p>{c.resolutionPhotoUrl&&<img src={c.resolutionPhotoUrl} alt="Repair evidence" className="max-h-56 rounded-xl border border-navy/10 mt-3"/>}</div>}
        </div>
      </div>
    </div>
  );
}
