import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, ChevronLeft, ChevronRight, Camera, MapPin, LocateFixed, UploadCloud, X } from "lucide-react";
import { api, errMsg } from "../../lib/api";
import { useToast } from "../../components/Toast";
import { LeafletMap } from "../../components/Map";

const faults = [
  ["NOT_WORKING","Streetlight not working"],["FLICKERING","Flickering"],["INTERMITTENT","Intermittent"],
  ["DAMAGED_POLE","Damaged pole"],["DAMAGED_FIXTURE","Damaged fixture"],["OTHER","Other"],
];
const steps = ["Fault information","Evidence","Location","Review"];
const empty = { faultType:"", title:"", description:"", address:"", landmark:"", latitude:"", longitude:"" };

export default function ReportIssue() {
  const nav = useNavigate();
  const toast = useToast();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(empty);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);
  const [errors, setErrors] = useState({});
  const set = (k) => (e) => { setForm(f=>({...f,[k]:e.target.value})); setErrors(x=>({...x,[k]:""})); };
  const pick = (lat,lng) => setForm(f=>({...f,latitude:String(lat.toFixed(6)),longitude:String(lng.toFixed(6))}));
  const geo = () => navigator.geolocation
    ? navigator.geolocation.getCurrentPosition(p=>pick(p.coords.latitude,p.coords.longitude), ()=>toast.error("Could not get your location. You can click the map instead."))
    : toast.error("Geolocation is not available in this browser.");
  const choosePhoto = (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) { toast.error("Only JPG, PNG or WEBP images are allowed."); return; }
    if (f.size > 5*1024*1024) { toast.error("Image must be 5 MB or smaller."); return; }
    setPhoto(f); setPreview(URL.createObjectURL(f));
  };
  const validateStep = () => {
    const e = {};
    if (step === 0) {
      if (!form.faultType) e.faultType = "Select the fault type.";
      if (form.title.trim().length < 5) e.title = "Enter a title of at least 5 characters.";
      if (form.description.trim().length < 10) e.description = "Describe the issue in at least 10 characters.";
    }
    if (step === 2 && form.address.trim().length < 5) e.address = "Enter the address or area.";
    setErrors(e);
    return Object.keys(e).length === 0;
  };
  const next = () => { if (validateStep()) setStep(s=>Math.min(3,s+1)); };
  const submit = async () => {
    setBusy(true);
    const fd = new FormData();
    Object.entries(form).forEach(([k,v])=>fd.append(k,v));
    if (photo) fd.append("photo", photo);
    try { const { data } = await api.post("/complaints", fd, { headers: { "Content-Type":"multipart/form-data" } }); setDone(data.complaint); toast.success("Report submitted successfully."); }
    catch(e){ toast.error(errMsg(e)); } finally { setBusy(false); }
  };
  if (done) return (
    <div className="max-w-2xl mx-auto text-center py-10 animate-fade-in">
      <span className="inline-flex h-20 w-20 items-center justify-center rounded-full bg-success/10 text-success mx-auto animate-pop"><CheckCircle2 size={44}/></span>
      <h1 className="text-3xl font-extrabold mt-4">Report submitted</h1>
      <p className="muted mt-2">Your complaint has been saved. Use the tracking code below to follow its progress.</p>
      <div className="card p-8 mt-6 animate-rise"><div className="text-xs muted tracking-wide">TRACKING CODE</div><div className="font-mono text-2xl font-extrabold mt-2 text-navy">{done.trackingCode}</div></div>
      <div className="flex flex-wrap justify-center gap-3 mt-6"><Link to={`/citizen/complaints/${done.id}`} className="btn-primary">View complaint</Link><Link to="/citizen/complaints" className="btn-outline">My complaints</Link><Link to="/citizen/report" className="btn-outline" onClick={()=>{setForm(empty);setPhoto(null);setPreview("");setStep(0);setDone(null);}}>Report another</Link></div>
    </div>
  );
  return (
    <div className="max-w-4xl">
      <h1 className="text-3xl font-extrabold">Report a streetlight issue</h1>
      <p className="muted mt-1">Four quick steps. Your report is saved to the platform database when you submit.</p>
      <div className="flex gap-2 mt-6 overflow-x-auto pb-1">
        {steps.map((s,i)=>(<button key={s} onClick={()=>i<step&&setStep(i)} className={`flex-1 min-w-[130px] rounded-xl px-3 py-2.5 text-xs font-semibold text-left transition-all duration-200 ${i===step?"bg-navy text-white shadow-soft scale-[1.01]":i<step?"bg-lime/90 text-navy":"bg-white/80 text-tgrey border border-navy/10 hover:bg-white"}`}><span className="mr-2">{i+1}.</span>{s}</button>))}
      </div>
      <div className="card p-6 sm:p-8 mt-5 grid gap-5">
        <div key={step} className="grid gap-5 animate-fade-in">
        {step === 0 && <>
          <div><label className="label">Fault type</label><div className="grid sm:grid-cols-2 gap-2">{faults.map(([v,l])=><button type="button" key={v} onClick={()=>set("faultType")({target:{value:v}})} className={`text-left rounded-xl border px-3 py-2.5 text-sm transition-all duration-200 ${form.faultType===v?"border-lime bg-lime/20 text-navy font-semibold shadow-[0_0_0_1px_rgba(199,243,107,0.5)]":"border-navy/10 hover:bg-bg/60 hover:-translate-y-0.5"}`}>{l}</button>)}</div>{errors.faultType&&<p className="text-danger text-xs mt-1">{errors.faultType}</p>}</div>
          <div><label className="label">Short title</label><input className="input" value={form.title} onChange={set("title")} placeholder="e.g. Dark streetlight near school gate" maxLength={120}/>{errors.title&&<p className="text-danger text-xs mt-1">{errors.title}</p>}</div>
          <div><label className="label">Description</label><textarea className="input min-h-28" value={form.description} onChange={set("description")} placeholder="Describe what you observed..." maxLength={2000}/>{errors.description&&<p className="text-danger text-xs mt-1">{errors.description}</p>}</div>
        </>}
        {step === 1 && <div>
          <label className="label">Photograph <span className="text-tgrey">(optional)</span></label>
          {photo ? <div className="flex items-center gap-4 rounded-2xl border border-navy/10 p-4 animate-fade-in bg-bg/40"><img src={preview} alt="Preview" className="h-24 w-24 object-cover rounded-xl shadow-soft"/><div className="flex-1"><div className="text-sm font-medium truncate">{photo.name}</div><div className="text-xs muted mt-1">{(photo.size/1024).toFixed(0)} KB · Ready to upload</div></div><button type="button" onClick={()=>{setPhoto(null);setPreview("");}} className="text-danger hover:bg-danger/5 p-2 rounded-lg transition" aria-label="Remove image"><X size={20}/></button></div> : (
            <div className="grid sm:grid-cols-2 gap-3">
              <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-navy/15 rounded-2xl py-10 cursor-pointer hover:bg-bg/60 hover:border-navy/25 transition-all duration-200 hover:-translate-y-0.5"><UploadCloud className="text-blue" size={26}/><span className="text-sm font-medium">Upload a photo</span><span className="text-xs muted">JPG/PNG/WEBP · max 5 MB</span><input type="file" accept="image/jpeg,image/png,image/webp" className="hidden" onChange={choosePhoto}/></label>
              <label className="flex flex-col items-center justify-center gap-2 border-2 border-dashed border-navy/15 rounded-2xl py-10 cursor-pointer hover:bg-bg/60 hover:border-navy/25 transition-all duration-200 hover:-translate-y-0.5"><Camera className="text-blue" size={26}/><span className="text-sm font-medium">Take a photo</span><span className="text-xs muted">On supported devices</span><input type="file" accept="image/*" capture="environment" className="hidden" onChange={choosePhoto}/></label>
            </div>
          )}
        </div>}
        {step === 2 && <>
          <div className="flex items-center justify-between gap-3"><label className="label mb-0">GPS / map location</label><button type="button" onClick={geo} className="btn-outline text-xs"><LocateFixed size={15}/>Use my location</button></div>
          <LeafletMap lat={form.latitude} lng={form.longitude} onPick={pick}/>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3"><input className="input text-xs" placeholder="Latitude" value={form.latitude} onChange={set("latitude")}/><input className="input text-xs" placeholder="Longitude" value={form.longitude} onChange={set("longitude")}/><input className="input col-span-2" placeholder="Address / area *" value={form.address} onChange={set("address")}/><input className="input col-span-2" placeholder="Landmark (optional)" value={form.landmark} onChange={set("landmark")}/></div>
          {errors.address&&<p className="text-danger text-xs">{errors.address}</p>}
        </>}
        {step === 3 && <div className="grid gap-4">
          <h2 className="font-bold">Review your report</h2>
          <div className="rounded-2xl bg-bg/70 border border-navy/5 p-4 grid gap-3 text-sm"><div><span className="text-tgrey">Fault:</span> {faults.find(f=>f[0]===form.faultType)?.[1]}</div><div><span className="text-tgrey">Title:</span> {form.title}</div><div><span className="text-tgrey">Description:</span> {form.description}</div><div><span className="text-tgrey">Address:</span> {form.address} {form.landmark?`· ${form.landmark}`:""}</div><div><span className="text-tgrey">Location:</span> {form.latitude&&form.longitude?`${form.latitude}, ${form.longitude}`:"Not provided"}</div><div><span className="text-tgrey">Photo:</span> {photo?photo.name:"None"}</div></div>
          <p className="text-xs muted">By submitting you confirm the information is accurate to the best of your knowledge.</p>
        </div>}
        </div>
        <div className="flex justify-between gap-3 border-t border-navy/5 pt-5">
          <button type="button" className="btn-outline" onClick={()=>setStep(s=>Math.max(0,s-1))} disabled={step===0}><ChevronLeft size={16}/>Back</button>
          {step<3 ? <button type="button" className="btn-primary" onClick={next}>Next<ChevronRight size={16}/></button> : <button type="button" className="btn-primary" onClick={submit} disabled={busy}>{busy?"Submitting...":"Submit report"}</button>}
        </div>
      </div>
    </div>
  );
}
