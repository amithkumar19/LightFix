import { NotificationList } from "../../components/NotificationList";
export default function AdminNotifications() {
  return <div className="max-w-4xl"><p className="text-xs font-bold uppercase tracking-wide text-lime-700 mb-3">Admin Portal</p><h1 className="text-3xl font-extrabold">Notifications</h1><p className="muted mt-1">Administrative updates and task activity.</p><div className="mt-6"><NotificationList base="/admin" /></div></div>;
}
