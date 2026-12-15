import { useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import { useToast } from "./Toast";

export function NotificationList({ base = "/citizen" }) {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = () => api.get(`${base}/notifications`).then(r => setItems(r.data.notifications)).catch(()=>{}).finally(()=>setLoading(false));
  useEffect(() => { load(); }, [base]);
  const markRead = async () => {
    try { await api.post(`${base}/notifications/read`); toast.success("Notifications marked as read."); load(); }
    catch { toast.error("Could not update notifications."); }
  };
  if (loading) return <div className="card p-8 text-center muted">Loading...</div>;
  if (!items.length) return <div className="card p-12 text-center muted"><Bell className="mx-auto mb-3" size={32}/>No notifications yet.</div>;
  return (
    <div className="card divide-y divide-navy/5 overflow-hidden">
      <div className="flex justify-end p-3 bg-bg/50"><button onClick={markRead} className="btn-outline text-xs"><CheckCheck size={15}/>Mark all read</button></div>
      {items.map((n, i) => (
        <Link key={n.id} to={n.href || "#"} className={`block px-5 py-4 hover:bg-navy/[0.03] transition-all duration-200 animate-fade-in ${n.isRead ? "" : "bg-blue/[0.03]"}`} style={{animationDelay:`${Math.min(i,8)*25}ms`}}>
          <div className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${n.isRead ? "bg-navy/20" : "bg-lime shadow-[0_0_0_3px_rgba(199,243,107,0.18)]"}`}/><span className="font-semibold text-sm">{n.title}</span><span className="text-xs muted ml-auto">{new Date(n.createdAt).toLocaleString()}</span></div>
          <p className="text-sm muted mt-1">{n.body}</p>
        </Link>
      ))}
    </div>
  );
}
