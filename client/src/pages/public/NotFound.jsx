import { Link } from "react-router-dom";
export default function NotFound() {
  return (
    <div className="container-page py-28 text-center">
      <div className="text-7xl font-extrabold text-navy/10">404</div>
      <h1 className="text-2xl font-extrabold mt-2">Page not found</h1>
      <p className="muted mt-2">The page you are looking for does not exist.</p>
      <Link to="/" className="btn-primary mt-6 inline-flex">Back to home</Link>
    </div>
  );
}
