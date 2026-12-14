import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, MapPin, Camera } from "lucide-react";
import { api, errMsg } from "../../lib/api";
import { StatusBadge } from "../../components/StatusBadge";
import { LeafletMap } from "../../components/Map";

const fmt = (d) => d ? new Date(d).toLocaleString() : "—";

export default function Track() {
  const [code, setCode] = useState("");
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setError(""); setData(null); setLoading(true);
    try { const { data } = await api.get(`/complaints/track/${encodeURIComponent(code.trim())}`); setData(data.complaint); }
    catch (e) { setError(errMsg(e, "Could not track this complaint.")); }
    finally { setLoading(false); }
  };

  return (
    <div className="container-page py-16 max-w-4xl">
      <div className="text-center">
        <h1 className="text-4xl font-extrabold">Track a complaint</h1>
        <p className="muted mt-3">Enter the tracking code you received when the report was submitted.</p>
      </div>
      <form onSubmit={submit} className="card p-5 mt-8 flex flex-col sm:flex-row gap-3">
        <input className="input flex-1 uppercase tracking-wider" placeholder="e.g. RTV-251201-AB12CD" value={code} onChange={(e)=>setCode(e.target.value)} required aria-label="Tracking code" />
        <button className="btn-primary" disabled={loading}><Search size={18}/>{loading ? "Searching..." : "Track"}</button>
      </form>
      {error && <div className="mt-4 rounded-lg bg-red-50 border border-red-200 text-danger text-sm p-4">{error}</div>}

      {data && (
        <div className="card mt-6 p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2"><span className="text-xs font-semibold text-tgrey">TRACKING CODE</span><span className="font-mono font-bold text-navy">{data.trackingCode}</span></div>
              <h2 className="text-2xl font-extrabold mt-2">{data.title}</h2>
              <p className="muted text-sm mt-1 flex items-center gap-2"><MapPin size={15}/>{data.address}</p>
            </div>
            <StatusBadge status={data.status}/>
          </div>
          <div className="grid sm:grid-cols-3 gap-4 mt-6 border-t border-navy/5 pt-5 text-sm">
            <div><div className="text-tgrey text-xs">Reported</div><div className="font-medium">{fmt(data.createdAt)}</div></div>
            <div><div className="text-tgrey text-xs">Last updated</div><div className="font-medium">{fmt(data.updatedAt)}</div></div>
            <div><div className="text-tgrey text-xs">Resolved</div><div className="font-medium">{fmt(data.resolvedAt)}</div></div>
          </div>
          <div className="mt-8">
            <h3 className="font-bold mb-4">Status history</h3>
            <ol className="space-y-4 border-l-2 border-navy/10 pl-5 ml-1">
              {data.logs.map((l,i)=>(
                <li key={i} className="relative">
                  <span className="absolute -left-[27px] top-1 h-3 w-3 rounded-full bg-lime ring-4 ring-white"/>
                  <div className="flex flex-wrap items-center gap-2"><StatusBadge status={l.toStatus}/><span className="text-xs text-tgrey">{fmt(l.createdAt)}</span></div>
                  {l.note && <p className="text-sm muted mt-1">{l.note}</p>}
                </li>
              ))}
            </ol>
          </div>
          <p className="mt-8 text-xs text-tgrey border-t border-navy/5 pt-4">Tracking shows data recorded on this platform. It does not represent an official government status unless stated by the operating organization.</p>
        </div>
      )}
      <div className="mt-10 text-center text-sm muted">Have an account? <Link to="/login" className="text-blue font-semibold hover:underline">Log in</Link> to see your complaints and report new issues.</div>
    </div>
  );
}
