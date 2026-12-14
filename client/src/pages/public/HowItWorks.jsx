import { Link } from "react-router-dom";
import { FileText, Search, Wrench, CircleCheck } from "lucide-react";
import { Reveal } from "../../components/Reveal";

const steps = [
  { icon: FileText, title: "Submit a report", desc: "Log in or register, then describe the faulty streetlight, attach a photo, and capture its location." },
  { icon: Search, title: "Admin review", desc: "An administrator verifies the report and decides whether to assign a maintenance worker." },
  { icon: Wrench, title: "Repair work", desc: "The assigned worker updates progress and uploads proof of the completed repair." },
  { icon: CircleCheck, title: "Resolution", desc: "Status is marked resolved and the full history stays visible to the reporter." },
];

export default function HowItWorks() {
  return (
    <div className="container-page py-16">
      <div className="max-w-2xl mx-auto text-center">
        <h1 className="text-4xl font-extrabold">How RITVYA works</h1>
        <p className="muted mt-3">A transparent complaint-to-resolution workflow for everyone involved.</p>
      </div>
      <div className="mt-14 grid md:grid-cols-2 gap-6">
        {steps.map((s,i)=>(
          <Reveal key={s.title}><div className="card p-7 h-full">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-lime text-navy"><s.icon size={20}/></span>
            <div className="text-xs font-bold text-lime-700 mt-4">STEP {i+1}</div>
            <h2 className="text-lg font-bold mt-1">{s.title}</h2>
            <p className="muted text-sm mt-2">{s.desc}</p>
          </div></Reveal>
        ))}
      </div>
      <div className="mt-12 text-center"><Link to="/register" className="btn-primary">Get started</Link></div>
    </div>
  );
}
