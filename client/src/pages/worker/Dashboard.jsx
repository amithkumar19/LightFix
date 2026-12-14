import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Wrench, CircleCheck, Clock3 } from "lucide-react";
import { api } from "../../lib/api";
import { StatusBadge } from "../../components/StatusBadge";
import { useAuth } from "../../lib/auth";

export default function WorkerDashboard() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  useEffect(()=>{ api.get("/worker/tasks").then(r=>setTasks(r.data.tasks)).catch(()=>{}); }, []);
  const active = tasks.filter(t=>!["RESOLVED","REJECTED"].includes(t.status)).length;
  const done = tasks.filter(t=>t.status==="RESOLVED").length;
  return (
    <div className="max-w-6xl">
      <h1 className="text-3xl font-extrabold">Hello, {user?.name?.split(" ")[0]}</h1>
      <p className="muted mt-1">Your assigned maintenance tasks.</p>
      <div className="grid sm:grid-cols-3 gap-5 mt-8">
        <div className="card p-6"><div className="text-3xl font-extrabold">{tasks.length}</div><div className="text-sm muted mt-1">Total assigned</div></div>
        <div className="card p-6"><div className="text-3xl font-extrabold text-amber-600">{active}</div><div className="text-sm muted mt-1">Active tasks</div></div>
        <div className="card p-6"><div className="text-3xl font-extrabold text-success">{done}</div><div className="text-sm muted mt-1">Completed</div></div>
      </div>
      <div className="card p-6 mt-6">
        <div className="flex items-center justify-between mb-4"><h2 className="font-bold">Recent tasks</h2><Link to="/worker/tasks" className="text-sm text-blue font-semibold hover:underline">View all</Link></div>
        {tasks.length===0 ? <div className="text-center py-10 muted"><Wrench className="mx-auto mb-3" size={32}/><p className="text-sm">No tasks assigned yet.</p></div> : (
          <div className="divide-y divide-navy/5">{tasks.slice(0,5).map(t=>(<Link key={t.id} to={`/worker/tasks/${t.id}`} className="flex items-center gap-4 py-3 px-2 -mx-2 hover:bg-bg/60 rounded-lg"><div className="flex-1 min-w-0"><div className="font-medium text-sm truncate">{t.title}</div><div className="text-xs muted mt-0.5">{t.address}</div></div><StatusBadge status={t.status}/></Link>))}</div>
        )}
      </div>
    </div>
  );
}
