import { NotificationList } from "../../components/NotificationList";
export default function WorkerNotifications() {
  return <div className="max-w-4xl"><p className="text-xs font-bold uppercase tracking-wide text-lime-700 mb-3">Maintenance Portal</p><h1 className="text-3xl font-extrabold">Notifications</h1><p className="muted mt-1">Task updates and assignments.</p><div className="mt-6"><NotificationList base="/worker" /></div></div>;
}
