import { useEffect, useState } from "react";
import { Confirm } from "../../components/Confirm";
import { api, errMsg } from "../../lib/api";
import { useToast } from "../../components/Toast";

export default function AdminUsers() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const load = () => api.get("/admin/users").then(r=>setUsers(r.data.users)).catch(()=>{});
  useEffect(()=>{ load(); },[]);
  const toggle = async (u) => { try { await api.patch(`/admin/users/${u.id}/active`,{isActive:!u.isActive}); toast.success("Client updated."); load(); } catch(e){ toast.error(errMsg(e)); } };
  return (
    <div className="max-w-6xl"><p className="text-xs font-bold uppercase tracking-wide text-lime-700">Admin Portal</p><h1 className="text-3xl font-extrabold">Client accounts</h1><p className="muted mt-1">Manage client accounts. Passwords are never exposed.</p>
      <div className="card mt-6 overflow-hidden">{users.length===0?<div className="p-12 text-center muted">No clients yet.</div>:<div className="overflow-x-auto"><table className="w-full text-sm"><thead className="bg-bg/70 text-tgrey text-xs uppercase"><tr><th className="text-left px-5 py-3">Name</th><th className="text-left px-5 py-3">Email</th><th className="text-left px-5 py-3">Phone</th><th className="text-left px-5 py-3">Complaints</th><th className="text-left px-5 py-3">Status</th><th className="px-5 py-3"></th></tr></thead><tbody className="divide-y divide-navy/5">{users.map(u=><tr key={u.id} className="table-row-hover"><td className="px-5 py-4 font-medium">{u.name}</td><td className="px-5 py-4 muted">{u.email}</td><td className="px-5 py-4 muted">{u.phone||"-"}</td><td className="px-5 py-4">{u._count?.complaints||0}</td><td className="px-5 py-4"><span className={`text-xs font-semibold ${u.isActive?"text-success":"text-danger"}`}>{u.isActive?"Active":"Inactive"}</span></td><td className="px-5 py-4"><Confirm message={u.isActive?"Deactivate this client?":"Activate this client?"} className="btn-outline text-xs" onConfirm={()=>toggle(u)}>{u.isActive?"Deactivate":"Activate"}</Confirm></td></tr>)}</tbody></table></div>}</div>
    </div>
  );
}
