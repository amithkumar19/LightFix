import { Link, NavLink, Outlet, useNavigate, useLocation } from "react-router-dom";
import { useState } from "react";
import { Lightbulb, LayoutDashboard, FilePlus2, ListChecks, Users, Wrench, LogOut, Menu, X, Map, UserRound, Bell, ClipboardList, MapPinned, Settings, BarChart3, Building2, Inbox } from "lucide-react";
import { useAuth } from "../lib/auth";
import { roleHome } from "../components/Protected";

const menus = {
  CITIZEN: { name: "Client Portal", items: [
    { to: "/citizen/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/citizen/report", label: "Report a streetlight", icon: FilePlus2 },
    { to: "/citizen/complaints", label: "My complaints", icon: ListChecks },
    { to: "/citizen/notifications", label: "Notifications", icon: Bell },
    { to: "/citizen/profile", label: "Profile", icon: UserRound },
  ]},
  ADMIN: { name: "Admin Portal", items: [
    { to: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/admin/complaints", label: "Complaints", icon: ListChecks },
    { to: "/admin/map", label: "Map overview", icon: Map },
    { to: "/admin/workers", label: "Maintenance accounts", icon: Users },
    { to: "/admin/assignments", label: "Assignments", icon: ClipboardList },
    { to: "/admin/users", label: "Clients", icon: UserRound },
    { to: "/admin/analytics", label: "Analytics", icon: BarChart3 },
    { to: "/admin/departments", label: "Departments", icon: Building2 },
    { to: "/admin/notifications", label: "Notifications", icon: Bell },
    { to: "/admin/messages", label: "Contact messages", icon: Inbox },
    { to: "/admin/settings", label: "Settings", icon: Settings },
  ]},
  WORKER: { name: "Maintenance Portal", items: [
    { to: "/worker/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { to: "/worker/tasks", label: "My tasks", icon: Wrench },
    { to: "/worker/navigation", label: "Navigation", icon: MapPinned },
    { to: "/worker/completed", label: "Completed", icon: ListChecks },
    { to: "/worker/notifications", label: "Notifications", icon: Bell },
    { to: "/worker/profile", label: "Profile", icon: UserRound },
  ]},
};

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const portal = menus[user?.role] || menus.CITIZEN;
  const onLogout = async () => { await logout(); navigate("/"); };
  const Side = () => (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-white/10">
        <Link to={roleHome(user?.role)} onClick={()=>setOpen(false)} className="inline-flex items-center gap-2 font-extrabold text-white text-lg group">
          <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-lime text-navy shadow-[0_0_20px_rgba(199,243,107,0.25)] transition-transform duration-200 group-hover:scale-105 group-active:scale-95"><Lightbulb size={18} /></span>
          RITVYA
        </Link>
        <p className="text-lime text-xs font-bold mt-2 tracking-wide uppercase">{portal.name}</p>
      </div>
      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {portal.items.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} onClick={()=>setOpen(false)} className={({isActive}) => `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${isActive ? "bg-lime text-navy shadow-[0_4px_14px_rgba(199,243,107,0.25)]" : "text-white/80 hover:bg-white/10 hover:text-white hover:translate-x-0.5"}`}>
            <Icon size={18} className="transition-transform duration-200 group-hover:scale-110" />{label}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-white/10"><div className="text-white text-sm font-medium truncate">{user?.name}</div><div className="text-white/60 text-xs truncate mb-3">{user?.email}</div><button onClick={onLogout} className="flex items-center gap-2 text-sm text-white/80 hover:text-white transition"><LogOut size={16}/>Log out</button></div>
    </div>
  );
  const location = useLocation();
  return (
    <div className="min-h-screen bg-bg flex">
      <aside className="hidden lg:block w-64 bg-navy/95 backdrop-blur-xl shrink-0 sticky top-0 h-screen border-r border-white/5"><Side /></aside>
      <div className="flex-1 min-w-0">
        <div className="lg:hidden bg-navy/95 backdrop-blur-xl text-white px-4 h-14 flex items-center justify-between sticky top-0 z-40 border-b border-white/10">
          <Link to={roleHome(user?.role)} className="flex items-center gap-2 font-bold"><span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-lime text-navy"><Lightbulb size={16} /></span>{portal.name}</Link>
          <button onClick={()=>setOpen(!open)} aria-label="Menu" className="p-2 rounded-lg hover:bg-white/10 transition">{open ? <X/> : <Menu/>}</button>
        </div>
        {open && <div className="lg:hidden bg-navy/95 backdrop-blur-xl border-t border-white/10 animate-fade-in"><Side /></div>}
        <main key={location.pathname} className="p-4 sm:p-6 lg:p-8 page-enter"><Outlet /></main>
      </div>
    </div>
  );
}