import { Link } from "react-router-dom";
import { Lightbulb, MapPin, Camera, ClipboardList, ShieldCheck, ArrowRight, CheckCircle2 } from "lucide-react";
import { Reveal } from "../../components/Reveal";
import { api } from "../../lib/api";
import { useEffect, useState } from "react";

export default function Home() {
  const [stats, setStats] = useState(null);
  useEffect(() => { api.get("/public/stats").then((r) => setStats(r.data.stats)).catch(() => {}); }, []);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-blue/40 blur-3xl" aria-hidden="true" />
        <div className="absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-lime/10 blur-3xl" aria-hidden="true" />
        <div className="container-page relative py-20 lg:py-28 grid lg:grid-cols-2 gap-14 items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold tracking-wide text-lime">
              <Lightbulb size={14} /> SMART CIVIC TECHNOLOGY
            </span>
            <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight">
              Report. Track. <span className="text-lime">Illuminate.</span>
            </h1>
            <p className="mt-5 text-lg text-white/75 leading-relaxed max-w-xl">
              RITVYA connects citizens, administrators, and maintenance teams in one transparent workflow for faulty streetlights — from first report to verified repair.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary text-base px-6 py-3">Report a Streetlight <ArrowRight size={18}/></Link>
              <Link to="/track" className="btn text-base px-6 py-3 border border-white/25 text-white hover:bg-white/10">Track a Complaint</Link>
            </div>
            <p className="mt-6 text-xs text-white/50">Operational availability depends on the organization using RITVYA. No automatic government dispatch is implied.</p>
          </div>
          <div className="relative">
            <div className="rounded-3xl bg-white/10 border border-white/15 backdrop-blur p-6 rotate-1 shadow-2xl">
              <div className="aspect-[4/3] rounded-2xl bg-gradient-to-br from-blue to-navy relative overflow-hidden">
                <div className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 30% 30%, #C7F36B 0, transparent 40%), radial-gradient(circle at 75% 65%, #C7F36B 0, transparent 35%)" }} />
                <div className="absolute bottom-5 left-5 right-5 rounded-xl bg-navy/80 backdrop-blur p-4 flex items-center gap-3">
                  <MapPin className="text-lime" />
                  <div className="text-sm"><div className="font-semibold">Streetlight issue reported</div><div className="text-white/60">Location captured · photo attached</div></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Real stats only */}
      {stats && stats.total > 0 && (
        <section className="container-page -mt-8 relative z-10">
          <div className="card grid grid-cols-3 divide-x divide-navy/10 text-center py-6">
            <div><div className="text-3xl font-extrabold text-navy">{stats.total}</div><div className="text-xs text-tgrey mt-1">Reports on platform</div></div>
            <div><div className="text-3xl font-extrabold text-success">{stats.resolved}</div><div className="text-xs text-tgrey mt-1">Marked resolved</div></div>
            <div><div className="text-3xl font-extrabold text-blue">{stats.inProgress}</div><div className="text-xs text-tgrey mt-1">In progress</div></div>
          </div>
        </section>
      )}

      {/* How it works */}
      <section className="container-page py-20">
        <Reveal><div className="text-center max-w-2xl mx-auto">
          <h2 className="text-3xl font-extrabold">A clear path from report to repair</h2>
          <p className="muted mt-3">Three simple steps for citizens, with a full tracking and assignment workflow behind the scenes.</p>
        </div></Reveal>
        <div className="mt-12 grid md:grid-cols-3 gap-6">
          {[
            { n: "01", icon: Camera, title: "Report the issue", text: "Describe the fault, capture the location, and attach a photo." },
            { n: "02", icon: ClipboardList, title: "Track the status", text: "Use your tracking code to see real progress updates as they happen." },
            { n: "03", icon: ShieldCheck, title: "Verify resolution", text: "Admins review, assign workers, and repair evidence is recorded." },
          ].map((s, i) => (
            <Reveal key={s.n}><div className="card p-7 h-full hover:-translate-y-1 transition-transform duration-300">
              <div className="flex items-center justify-between"><span className="text-4xl font-extrabold text-navy/10">{s.n}</span><s.icon className="text-blue" size={26}/></div>
              <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
              <p className="muted text-sm mt-2 leading-relaxed">{s.text}</p>
            </div></Reveal>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-white border-y border-navy/5 py-20">
        <div className="container-page grid lg:grid-cols-2 gap-12 items-center">
          <Reveal>
            <h2 className="text-3xl font-extrabold">Built for accountability</h2>
            <p className="muted mt-3 leading-relaxed">RITVYA keeps every step visible: who reported, who verified, who was assigned, and when the repair was completed.</p>
            <ul className="mt-6 space-y-3">
              {["Role-based portals for citizens, admins, and workers", "Photo evidence for reports and completed repairs", "Map-based location capture with browser geolocation", "Status history on every complaint"].map((x) => (
                <li key={x} className="flex gap-3 text-sm"><CheckCircle2 className="text-success shrink-0" size={18}/><span>{x}</span></li>
              ))}
            </ul>
          </Reveal>
          <Reveal><div className="card p-6">
            <div className="rounded-xl bg-bg h-64 flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 opacity-40" style={{ backgroundImage: "linear-gradient(#101D3511 1px, transparent 1px), linear-gradient(90deg, #101D3511 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
              <div className="relative flex flex-col items-center gap-2">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-lime text-navy shadow-lg"><MapPin/></span>
                <span className="text-xs font-semibold text-navy bg-white rounded-full px-3 py-1 shadow">Reported location</span>
              </div>
            </div>
          </div></Reveal>
        </div>
      </section>

      {/* CTA */}
      <section className="container-page py-20 text-center">
        <Reveal>
          <h2 className="text-3xl font-extrabold">Notice a streetlight that needs attention?</h2>
          <p className="muted mt-3">Create a report in minutes and follow it through to resolution.</p>
          <Link to="/register" className="btn-primary mt-6 inline-flex">Report a Streetlight <ArrowRight size={18}/></Link>
        </Reveal>
      </section>
    </div>
  );
}
