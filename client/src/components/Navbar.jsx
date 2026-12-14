import { Link, NavLink, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Lightbulb, Menu, X, LogOut } from "lucide-react";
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
  const navigate = useNavigate();
  const onLogout = async () => { await logout(); navigate("/"); };

  const linkCls = ({ isActive }) => `text-sm font-medium transition ${isActive ? "text-navy" : "text-tgrey hover:text-navy"}`;
  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur border-b border-navy/5">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2 font-extrabold text-navy tracking-tight text-lg">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-navy text-lime"><Lightbulb size={18} /></span>
          RITVYA
        </Link>
        <nav className="hidden md:flex items-center gap-6">
          {nav.map((n) => <NavLink key={n.to} to={n.to} className={linkCls} end={n.to==="/"}>{n.label}</NavLink>)}
        </nav>
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <>
              <Link to={roleHome(user.role)} className="btn-outline">Dashboard</Link>
              <button onClick={onLogout} className="btn-ghost text-tgrey hover:text-navy text-sm font-medium inline-flex items-center gap-2"><LogOut size={16}/>Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-tgrey hover:text-navy">Log in</Link>
              <Link to="/register" className="btn-primary">Report a streetlight</Link>
            </>
          )}
        </div>
        <button className="md:hidden p-2 text-navy" onClick={() => setOpen(!open)} aria-label="Toggle menu" aria-expanded={open}>
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t border-navy/5 bg-white px-4 py-4 space-y-3">
          {nav.map((n) => <NavLink key={n.to} to={n.to} className="block text-sm font-medium text-tgrey hover:text-navy" onClick={() => setOpen(false)} end={n.to==="/"}>{n.label}</NavLink>)}
          <div className="pt-2 flex flex-col gap-2">
            {user ? (<>
              <Link to={roleHome(user.role)} className="btn-outline w-full" onClick={()=>setOpen(false)}>Dashboard</Link>
              <button onClick={()=>{setOpen(false); onLogout();}} className="btn-outline w-full">Logout</button>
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
