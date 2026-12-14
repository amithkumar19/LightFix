import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, MapPin, Camera } from "lucide-react";
import { api, errMsg } from "../../lib/api";
import { StatusBadge } from "../../components/StatusBadge";
import { LeafletMap } from "../../components/Map";

const fmt = (d) => d ? new Date(d).toLocaleString() : "—";

export default function ComplaintDetail() {
  const { id } = useParams();
  const [c, setC] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => { api.get(`/complaints/mine/${id}`).then(r=>setC(r.data.complaint)).catch(e=>setError(errMsg(e))); }, [id]);
  if (error) return <div className="card p-6 text-danger">{error} <Link to="/citizen/complaints" className="underline ml-2">Back</Link></div>;
  if (!c) return <div className="card p-8 text-center muted">Loading...</div>;
  return (
    <div className="max-w-4xl">
      <Link to="/citizen/complaints" className="text-sm text-blue font-semibold hover:underline inline-flex items-center gap-2 mb-5"><ArrowLeft size={16}/>All complaints</Link>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><div className="text-xs text-tgrey">TRACKING CODE <span className="font-mono font-bold text-navy ml-2">{c.trackingCode}</span></div><h1 className="text-3xl font-extrabold mt-2">{c.title}</h1></div>
        <StatusBadge status={c.status}/>
      </div>
      <div className="card p-6 mt-6 grid gap-6">
        <div><h2 className="font-bold text-sm text-tgrey uppercase tracking-wide">Description</h2><p className="mt-2 text-sm leading-relaxed">{c.description}</p></div>
        <div className="grid sm:grid-cols-2 gap-4 text-sm">
          <div><h3 className="text-xs text-tgrey">Address</h3><p className="flex items-center gap-2 mt-1 font-medium"><MapPin size={16}/>{c.address}</p>{c.landmark && <p className="text-xs muted mt-1">Near: {c.landmark}</p>}</div>
          <div><h3 className="text-xs text-tgrey">Submitted</h3><p className="mt-1 font-medium">{fmt(c.createdAt)}</p></div>
        </div>
        {c.photoUrl && <div><h3 className="text-xs text-tgrey mb-2">Report photo</h3><img src={c.photoUrl} alt="Reported streetlight" className="max-h-72 rounded-xl border border-navy/10"/></div>}
        {c.latitude != null && c.longitude != null && <LeafletMap lat={c.latitude} lng={c.longitude} onPick={()=>{}}/>}
      </div>
      {c.resolutionNote && <div className="card p-6 mt-6 border-l-4 border-l-success"><h2 className="font-bold flex items-center gap-2"><Camera size={18}/>Resolution note</h2><p className="muted text-sm mt-2">{c.resolutionNote}</p>{c.resolutionPhotoUrl && <img src={c.resolutionPhotoUrl} alt="Repair evidence" className="max-h-72 rounded-xl border border-navy/10 mt-4"/>}</div>}
      <div className="card p-6 mt-6">
        <h2 className="font-bold mb-5">Status history</h2>
        <ol className="space-y-5 border-l-2 border-navy/10 pl-6 ml-1">
          {c.logs.map((l,i)=>(
            <li key={i} className="relative">
              <span className="absolute -left-[31px] top-1 h-3 w-3 rounded-full bg-lime ring-4 ring-white"/>
              <div className="flex flex-wrap items-center gap-2"><StatusBadge status={l.toStatus}/><span className="text-xs text-tgrey">{fmt(l.createdAt)}</span>{l.byUser && <span className="text-xs text-tgrey">by {l.byUser.name} ({l.byUser.role.toLowerCase()})</span>}</div>
              {l.note && <p className="text-sm muted mt-1">{l.note}</p>}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
