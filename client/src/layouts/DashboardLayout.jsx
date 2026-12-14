import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Lightbulb, LayoutDashboard, FilePlus2, ListChecks, Users, Wrench, LogOut, Menu, X } from "lucide-react";
import { useState } from "react";
import { useAuth } from "../lib/auth";

const menus = {
  CITIZEN: [
    { to: "/citizen/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/citizen/report", label: "Report issue", icon: FilePlus2 },
    { to: "/citizen/complaints", label: "My complaints", icon: ListChecks },
  ],
  ADMIN: [
    { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/admin/complaints", label: "Complaints", icon: ListChecks },
    { to: "/admin/workers", label: "Workers", icon: Users },
  ],
  WORKER: [
    { to: "/worker/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/worker/tasks", label: "My tasks", icon: Wrench },
  ],
};

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const items = menus[user?.role] || [];
  const onLogout = async () => { await logout(); navigate("/"); };

  const Side = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-2 font-extrabold text-white text-lg">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-lime text-navy"><Lightbulb size={18} /></span>
          RITVYA
        </div>
        <p className="text-white/60 text-xs mt-2 capitalize">{user?.role?.toLowerCase()} portal</p>
      </div>
      <nav className="flex-1 p-3 space-y-1">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} onClick={()=>setOpen(false)} className={({isActive}) => `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${isActive ? "bg-lime text-navy" : "text-white/80 hover:bg-white/10 hover:text-white"}`}>
            <Icon size={18} /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-white/10">
        <div className="text-white text-sm font-medium truncate">{user?.name}</div>
        <div className="text-white/60 text-xs truncate mb-3">{user?.email}</div>
        <button onClick={onLogout} className="flex items-center gap-2 text-sm text-white/80 hover:text-white"><LogOut size={16}/>Log out</button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg flex">
      <aside className="hidden lg:block w-64 bg-navy shrink-0 sticky top-0 h-screen"><Side /></aside>
      <div className="flex-1 min-w-0">
        <div className="lg:hidden bg-navy text-white px-4 h-14 flex items-center justify-between sticky top-0 z-40">
          <div className="flex items-center gap-2 font-bold"><span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-lime text-navy"><Lightbulb size={16} /></span>RITVYA</div>
          <button onClick={()=>setOpen(!open)} aria-label="Menu">{open ? <X/> : <Menu/>}</button>
        </div>
        {open && <div className="lg:hidden bg-navy border-t border-white/10"><Side /></div>}
        <main className="p-4 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
    </div>
  );
}
