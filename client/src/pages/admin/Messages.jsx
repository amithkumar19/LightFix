import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Mail, CheckCheck } from "lucide-react";
import { api, errMsg } from "../../lib/api";
import { useToast } from "../../components/Toast";

export default function AdminMessages() {
  const toast = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const load = () => api.get("/admin/messages").then((r) => setItems(r.data.messages)).catch((e) => toast.error(errMsg(e))).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  const toggle = async (m) => {
    try { await api.patch(`/admin/messages/${m.id}/read`, { isRead: !m.isRead }); setItems((xs) => xs.map((x) => x.id === m.id ? { ...x, isRead: !m.isRead } : x)); }
    catch (e) { toast.error(errMsg(e)); }
  };
  if (loading) return <div className="card p-8 text-center muted">Loading...</div>;
  return (
    <div className="max-w-5xl">
      <p className="text-xs font-bold uppercase tracking-wide text-lime-700">Admin Portal</p>
      <h1 className="text-3xl font-extrabold">Contact messages</h1>
      <p className="muted mt-1">Messages submitted from the public contact form. Only administrators can access this inbox.</p>
      <div className="card mt-6 overflow-hidden">
        {!items.length ? <div className="p-10 text-center muted"><Mail className="mx-auto mb-3" size={30}/>No messages yet.</div> : (
          <div className="divide-y divide-navy/5">
            {items.map((m) => (
              <div key={m.id} className={`p-5 ${m.isRead ? "" : "bg-blue/[0.03]"}`}>
                <div className="flex flex-wrap gap-2 items-start">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2"><span className={`h-2 w-2 rounded-full ${m.isRead?"bg-navy/20":"bg-lime"}`}/><span className="font-semibold">{m.subject}</span></div>
                    <div className="text-sm muted mt-1">{m.name} &lt;{m.email}&gt; · {new Date(m.createdAt).toLocaleString()}</div>
                  </div>
                  <button onClick={() => toggle(m)} className="btn-outline text-xs"><CheckCheck size={14}/>{m.isRead ? "Mark unread" : "Mark read"}</button>
                </div>
                <p className="text-sm mt-3 whitespace-pre-wrap">{m.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
      <p className="text-xs muted mt-4"><Link to="/admin/settings" className="text-blue font-semibold hover:underline">Back to settings</Link></p>
    </div>
  );
}
