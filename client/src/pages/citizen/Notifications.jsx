import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";
import { NotificationList } from "../../components/NotificationList";
import { useAuth } from "../../lib/auth";

export default function CitizenNotifications() {
  const { user } = useAuth();
  return <div className="max-w-4xl"><h1 className="text-3xl font-extrabold">Notifications</h1><p className="muted mt-1">Updates for {user?.name}.</p><div className="mt-6"><NotificationList base="/citizen" /></div></div>;
}
