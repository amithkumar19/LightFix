import { Link, NavLink, useNavigate } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { Lightbulb, Menu, X, LogOut, ChevronDown, LayoutDashboard } from "lucide-react";
import { useAuth } from "../lib/auth";
import { roleHome } from "../components/Protected";

const nav = [
  { to: "/", label: "Home" },
  { to: "/how-it-works", label: "How it works" },
  { to: "/track", label: "Track" },
  { to: "/about", label: "About" },
  { to: "/contact", label: "Contact" },
];

export function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [acct, setAcct] = useState(false);
  const acctRef = useRef(null);
  const navigate = useNavigate();
  const onLogout = async () => { setAcct(false); setOpen(false); await logout(); navigate("/"); };

  useEffect(() => {
    const onDoc = (e) => { if (acctRef.current && !acctRef.current.contains(e.target)) setAcct(false); };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-white/40 bg-white/55 backdrop-blur-2xl backdrop-saturate-150 shadow-[0_1px_0_rgba(255,255,255,0.6),0_8px_30px_rgba(16,29,53,0.06)]">
      <div className="container-page flex h-[68px] items-center justify-between gap-4">
        <Link to={user ? roleHome(user.role) : "/"} className="flex items-center gap-2.5 font-extrabold text-navy tracking-tight text-lg group">
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-navy text-lime shadow-[0_6px_18px_rgba(16,29,53,0.22)] ring-1 ring-white/10 transition-all duration-300 group-hover:scale-105 group-hover:-translate-y-0.5 group-active:scale-95">
            <Lightbulb size={18} className="drop-shadow-[0_0_8px_rgba(199,243,107,0.55)]" />
          </span>
          <span className="tracking-[0.01em]">RITVYA</span>
        </Link>

        <nav className="hidden md:flex items-center gap-1 rounded-2xl bg-white/40 px-1.5 py-1.5 border border-navy/[0.06] shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]">
          {nav.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.to==="/"} className={({isActive}) => `relative rounded-xl px-3.5 py-2 text-sm font-medium transition-all duration-200 ${isActive ? "text-navy bg-white shadow-[0_2px_8px_rgba(16,29,53,0.08)]" : "text-tgrey hover:text-navy hover:bg-white/70"}`}>
              {({isActive}) => <>{n.label}{isActive && <span className="absolute left-4 right-4 -bottom-[2px] h-0.5 rounded-full bg-lime nav-indicator" />}</>}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="relative" ref={acctRef}>
              <button onClick={() => setAcct(v=>!v)} className="inline-flex items-center gap-2.5 rounded-2xl border border-navy/10 bg-white/70 px-2.5 py-1.5 pr-3 text-sm font-medium text-navy shadow-[0_2px_10px_rgba(16,29,53,0.05)] hover:bg-white hover:shadow-[0_6px_18px_rgba(16,29,53,0.08)] transition-all duration-200" aria-haspopup="menu" aria-expanded={acct}>
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-navy text-lime text-xs font-bold">{user.name?.charAt(0)?.toUpperCase() || "U"}</span>
                <span className="max-w-[120px] truncate">{user.name?.split(" ")[0]}</span>
                <ChevronDown size={15} className={`text-tgrey transition-transform duration-200 ${acct ? "rotate-180" : ""}`} />
              </button>
              {acct && (
                <div className="absolute right-0 mt-2 w-56 rounded-2xl border border-navy/10 bg-white/85 backdrop-blur-2xl p-2 shadow-[0_16px_40px_rgba(16,29,53,0.14)] animate-fade-in" role="menu">
                  <div className="px-3 py-2 mb-1"><div className="text-sm font-semibold text-navy truncate">{user.name}</div><div className="text-xs text-tgrey truncate">{user.role?.toLowerCase()} portal</div></div>
                  <Link to={roleHome(user.role)} onClick={()=>setAcct(false)} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-navy hover:bg-navy/[0.05] transition" role="menuitem"><LayoutDashboard size={16} className="text-blue"/>Dashboard</Link>
                  <button onClick={onLogout} className="w-full flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm text-navy hover:bg-navy/[0.05] transition" role="menuitem"><LogOut size={16} className="text-tgrey"/>Log out</button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-tgrey hover:text-navy px-2 transition">Log in</Link>
              <Link to="/register" className="btn-primary">Report a streetlight</Link>
            </>
          )}
        </div>

        <button className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-xl border border-navy/10 bg-white/70 text-navy hover:bg-white transition" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X size={20}/> : <Menu size={20}/>}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-navy/10 bg-white/80 backdrop-blur-2xl px-4 py-4 space-y-2 animate-fade-in">
          {nav.map((n) => <NavLink key={n.to} to={n.to} className={({isActive}) => `block rounded-xl px-3 py-2.5 text-sm font-medium transition ${isActive ? "bg-navy/[0.05] text-navy shadow-[inset_0_0_0_1px_rgba(16,29,53,0.04)]" : "text-tgrey hover:text-navy hover:bg-navy/[0.03]"}`} onClick={() => setOpen(false)} end={n.to==="/"}>{n.label}</NavLink>)}
          <div className="pt-2 flex flex-col gap-2">
            {user ? (<>
              <Link to={roleHome(user.role)} className="btn-outline w-full" onClick={()=>setOpen(false)}><LayoutDashboard size={16}/>Dashboard</Link>
              <button onClick={onLogout} className="btn-outline w-full"><LogOut size={16}/>Logout</button>
            </>) : (<>
              <Link to="/login" className="btn-outline w-full" onClick={()=>setOpen(false)}>Log in</Link>
              <Link to="/register" className="btn-primary w-full" onClick={()=>setOpen(false)}>Report a streetlight</Link>
            </>)}
          </div>
        </div>
      )}
    </header>
  );
}
