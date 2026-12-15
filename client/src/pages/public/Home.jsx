import { Link } from "react-router-dom";
import { Lightbulb, MapPin, Camera, ClipboardList, ShieldCheck, ArrowRight, CheckCircle2 } from "lucide-react";
import { Reveal } from "../../components/Reveal";
import { CountUp } from "../../components/CountUp";
import { api } from "../../lib/api";
import { useEffect, useState } from "react";

export default function Home() {
  const [stats, setStats] = useState(null);
  const [mouse, setMouse] = useState({ x: 0, y: 0 });
  useEffect(() => { api.get("/public/stats").then((r) => setStats(r.data.stats)).catch(() => {}); }, []);
  const onMove = (e) => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(pointer: fine)").matches) return;
    const r = e.currentTarget.getBoundingClientRect();
    setMouse({ x: (e.clientX - r.left - r.width / 2) / 40, y: (e.clientY - r.top - r.height / 2) / 40 });
  };
  const onLeave = () => setMouse({ x: 0, y: 0 });

  const heroWords = "Report. Track. Illuminate.".split(" ");
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-navy text-white" onMouseMove={onMove} onMouseLeave={onLeave}>
        <div className="absolute inset-0 hero-sheen" aria-hidden="true" />
        <div className="absolute inset-0 hero-particles opacity-60" aria-hidden="true" />
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-blue/40 blur-3xl float-slow" aria-hidden="true" />
        <div className="absolute -left-20 bottom-0 h-72 w-72 rounded-full bg-lime/10 blur-3xl float-slow" style={{animationDelay:"-2s"}} aria-hidden="true" />
        <div className="container-page relative py-20 lg:py-28 grid lg:grid-cols-2 gap-14 items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/[0.08] backdrop-blur-md px-3 py-1.5 text-xs font-semibold tracking-wide text-lime shadow-[0_0_0_1px_rgba(255,255,255,0.04)] animate-fade-in">
              <Lightbulb size={14} className="drop-shadow-[0_0_8px_rgba(199,243,107,0.7)]" /> SMART CIVIC TECHNOLOGY
            </span>
            <h1 className="mt-6 text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight">
              {heroWords.map((w, i) => (
                <span key={i} className={`inline-block mr-[0.28em] animate-rise ${w === "Illuminate." ? "text-lime drop-shadow-[0_0_24px_rgba(199,243,107,0.35)]" : ""}`} style={{animationDelay:`${i * 120}ms`}}>{w}</span>
              ))}
            </h1>
            <p className="mt-5 text-lg text-white/75 leading-relaxed max-w-xl animate-rise" style={{animationDelay:"380ms"}}>
              RITVYA connects citizens, administrators, and maintenance teams in one transparent workflow for faulty streetlights — from first report to verified repair.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 animate-rise" style={{animationDelay:"500ms"}}>
              <Link to="/register" className="btn-primary text-base px-6 py-3">Report a Streetlight <ArrowRight size={18}/></Link>
              <Link to="/track" className="btn text-base px-6 py-3 border border-white/25 text-white hover:bg-white/10 backdrop-blur-sm">Track a Complaint</Link>
            </div>
            <p className="mt-6 text-xs text-white/50 animate-rise" style={{animationDelay:"620ms"}}>Operational availability depends on the organization using RITVYA. No automatic government dispatch is implied.</p>
          </div>

          <div className="relative animate-rise" style={{animationDelay:"180ms"}}>
            <div className="absolute -top-4 -left-2 sm:-left-6 z-20 rounded-2xl bg-white/80 backdrop-blur-xl border border-white/60 shadow-[0_12px_30px_rgba(16,29,53,0.18)] px-4 py-3 float-slow">
              <div className="text-[10px] uppercase tracking-wide text-tgrey font-bold">Complaint status</div>
              <div className="mt-1 flex items-center gap-2 text-sm font-semibold text-navy"><span className="h-2 w-2 rounded-full bg-amber-400 animate-pulse" />In progress</div>
            </div>
            <div className="absolute -bottom-3 -right-2 sm:right-0 z-20 rounded-2xl bg-white/80 backdrop-blur-xl border border-white/60 shadow-[0_12px_30px_rgba(16,29,53,0.18)] px-4 py-3 float-slow" style={{animationDelay:"-1.5s"}}>
              <div className="text-[10px] uppercase tracking-wide text-tgrey font-bold">Resolution</div>
              <div className="mt-1 flex items-center gap-2 text-sm font-semibold text-navy"><span className="h-2 w-2 rounded-full bg-success" />Verified &amp; fixed</div>
            </div>

            <div className="rounded-3xl bg-white/[0.08] border border-white/15 backdrop-blur-xl p-6 shadow-2xl transition-transform duration-300 ease-out" style={{transform:`perspective(1000px) rotateY(${mouse.x}deg) rotateX(${-mouse.y}deg)`}}>
              <div className="aspect-[4/3] rounded-2xl bg-gradient-to-br from-blue to-navy relative overflow-hidden">
                <div className="absolute inset-0 opacity-45" style={{ backgroundImage: "radial-gradient(circle at 30% 30%, #C7F36B 0, transparent 38%), radial-gradient(circle at 75% 65%, #C7F36B 0, transparent 32%)" }} />
                <div className="absolute top-8 left-8 h-14 w-14 rounded-full bg-lime/20 blur-xl glow-pulse" aria-hidden="true" />
                <div className="absolute top-12 right-16 h-10 w-10 rounded-full bg-lime/20 blur-lg glow-pulse" style={{animationDelay:"1s"}} aria-hidden="true" />
                <div className="absolute bottom-16 left-1/2 h-20 w-20 -translate-x-1/2 rounded-full bg-lime/10 blur-2xl glow-pulse" style={{animationDelay:".5s"}} aria-hidden="true" />
                <span className="absolute top-[28%] left-[28%] marker-pulse inline-flex h-5 w-5 items-center justify-center rounded-full bg-lime/90 shadow-[0_0_18px_rgba(199,243,107,0.9)]" aria-hidden="true"><span className="h-2 w-2 rounded-full bg-navy" /></span>
                <span className="absolute top-[58%] right-[26%] marker-pulse inline-flex h-4 w-4 items-center justify-center rounded-full bg-lime/80 shadow-[0_0_14px_rgba(199,243,107,0.8)]" style={{animationDelay:".8s"}} aria-hidden="true"><span className="h-1.5 w-1.5 rounded-full bg-navy" /></span>
                <div className="absolute bottom-5 left-5 right-5 rounded-2xl bg-navy/70 backdrop-blur-xl border border-white/10 p-4 flex items-center gap-3 shadow-lg">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-lime/15 text-lime"><MapPin size={18} /></span>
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
          <Reveal><div className="card glass grid grid-cols-3 divide-x divide-navy/10 text-center py-6 shadow-[0_12px_40px_rgba(16,29,53,0.10)]">
            <div><div className="text-3xl font-extrabold text-navy"><CountUp value={stats.total} /></div><div className="text-xs text-tgrey mt-1">Reports on platform</div></div>
            <div><div className="text-3xl font-extrabold text-success"><CountUp value={stats.resolved} /></div><div className="text-xs text-tgrey mt-1">Marked resolved</div></div>
            <div><div className="text-3xl font-extrabold text-blue"><CountUp value={stats.inProgress} /></div><div className="text-xs text-tgrey mt-1">In progress</div></div>
          </div></Reveal>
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
            <Reveal key={s.n} delay={i * 90}><div className="card p-7 h-full hover-lift group">
              <div className="flex items-center justify-between"><span className="text-4xl font-extrabold text-navy/10">{s.n}</span><span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-navy/[0.04] text-blue transition-transform duration-200 group-hover:scale-110 group-hover:-translate-y-0.5"><s.icon size={22}/></span></div>
              <h3 className="mt-4 text-lg font-bold">{s.title}</h3>
              <p className="muted text-sm mt-2 leading-relaxed">{s.text}</p>
            </div></Reveal>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="bg-white/70 backdrop-blur-sm border-y border-navy/5 py-20">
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
          <Reveal delay={100}><div className="card p-6 hover-lift">
            <div className="rounded-2xl bg-bg h-64 flex items-center justify-center relative overflow-hidden border border-navy/5">
              <div className="absolute inset-0 opacity-40" style={{ backgroundImage: "linear-gradient(#101D3511 1px, transparent 1px), linear-gradient(90deg, #101D3511 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
              <div className="absolute inset-0 bg-gradient-to-br from-lime/5 via-transparent to-blue/5" />
              <div className="relative flex flex-col items-center gap-2">
                <span className="marker-pulse inline-flex h-12 w-12 items-center justify-center rounded-full bg-lime text-navy shadow-[0_8px_24px_rgba(199,243,107,0.45)]"><MapPin/></span>
                <span className="text-xs font-semibold text-navy bg-white/90 backdrop-blur rounded-full px-3 py-1 shadow border border-navy/5">Reported location</span>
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
