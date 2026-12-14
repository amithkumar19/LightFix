import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
export default function Unauthorized() {
  return (
    <div className="container-page py-28 text-center max-w-lg">
      <ShieldAlert className="mx-auto text-danger" size={48}/>
      <h1 className="text-2xl font-extrabold mt-4">Access denied</h1>
      <p className="muted mt-2">You do not have permission to view this page.</p>
      <Link to="/" className="btn-primary mt-6 inline-flex">Back to home</Link>
    </div>
  );
}
