import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Camera, MapPin, LocateFixed, UploadCloud, X } from "lucide-react";
import { api, errMsg } from "../../lib/api";
import { useToast } from "../../components/Toast";
import { LeafletMap } from "../../components/Map";

export default function ReportIssue() {
  const nav = useNavigate();
  const toast = useToast();
  const [form, setForm] = useState({ title:"", description:"", address:"", landmark:"", latitude:"", longitude:"" });
  const [photo, setPhoto] = useState(null);
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({...form, [k]:e.target.value});
  const pick = (lat,lng) => setForm(f=>({...f, latitude:String(lat.toFixed(6)), longitude:String(lng.toFixed(6))}));
  const geo = () => {
    if (!navigator.geolocation) { toast.error("Geolocation is not available in this browser."); return; }
    navigator.geolocation.getCurrentPosition(
      (p) => pick(p.coords.latitude, p.coords.longitude),
      () => toast.error("Could not get your location. You can click the map instead.")
    );
  };
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k,v])=>fd.append(k,v));
    if (photo) fd.append("photo", photo);
    try {
      const { data } = await api.post("/complaints", fd, { headers: { "Content-Type":"multipart/form-data" } });
      toast.success(`Report submitted. Tracking code: ${data.complaint.trackingCode}`);
      nav(`/citizen/complaints/${data.complaint.id}`);
    } catch (e) { toast.error(errMsg(e)); }
    finally { setBusy(false); }
  };
  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-extrabold">Report a streetlight issue</h1>
      <p className="muted mt-1">Give as much detail as you can so the issue can be verified and assigned quickly.</p>
      <form onSubmit={submit} className="card p-6 sm:p-8 mt-6 grid gap-6">
        <div><label className="label">Issue title</label><input className="input" placeholder="e.g. Streetlight not working near school gate" value={form.title} onChange={set("title")} required minLength={5} maxLength={120}/></div>
        <div><label className="label">Description</label><textarea className="input min-h-28" placeholder="Describe what is wrong (flickering, dark, broken pole, exposed wire...)" value={form.description} onChange={set("description")} required minLength={10}/></div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div><label className="label">Address / area</label><input className="input" value={form.address} onChange={set("address")} required minLength={5}/></div>
          <div><label className="label">Landmark <span className="text-tgrey">(optional)</span></label><input className="input" value={form.landmark} onChange={set("landmark")}/></div>
        </div>
        <div>
          <div className="flex items-center justify-between"><label className="label mb-0">Location on map</label><button type="button" onClick={geo} className="btn-outline text-xs px-3 py-1.5"><LocateFixed size={15}/>Use my location</button></div>
          <p className="text-xs muted mt-1 mb-3">Click the map to place a pin, or use your device location.</p>
          <LeafletMap lat={form.latitude} lng={form.longitude} onPick={pick}/>
          <div className="grid grid-cols-2 gap-3 mt-3">
            <input className="input text-xs" placeholder="Latitude" value={form.latitude} onChange={set("latitude")}/>
            <input className="input text-xs" placeholder="Longitude" value={form.longitude} onChange={set("longitude")}/>
          </div>
        </div>
        <div>
          <label className="label">Photo <span className="text-tgrey">(optional)</span></label>
          {photo ? (
            <div className="flex items-center gap-3 rounded-lg border border-navy/10 p-3">
              <img src={URL.createObjectURL(photo)} alt="Preview" className="h-16 w-16 object-cover rounded-lg"/>
              <span className="text-sm muted flex-1 truncate">{photo.name}</span>
              <button type="button" onClick={()=>setPhoto(null)} className="text-danger" aria-label="Remove photo"><X size={18}/></button>
            </div>
          ) : (
            <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-navy/15 rounded-xl py-8 cursor-pointer hover:bg-bg/60 transition">
              <UploadCloud className="text-blue" size={26}/>
              <span className="text-sm font-medium">Click to upload a photo</span>
              <span className="text-xs muted">JPG, PNG or WEBP · max 5 MB</span>
              <input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(e)=>setPhoto(e.target.files?.[0]||null)}/>
            </label>
          )}
        </div>
        <button className="btn-primary w-full sm:w-auto justify-self-start" disabled={busy}><Camera size={18}/>{busy?"Submitting...":"Submit report"}</button>
      </form>
    </div>
  );
}
