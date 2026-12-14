import { Link } from "react-router-dom";
const qa = [
  ["Do I need an account to report?", "Yes. Registering lets you track your reports, see their status, and upload supporting photos."],
  ["Can I register as an admin or worker?", "No. Public registration always creates a citizen account. Admin and worker roles are created by an administrator through a protected process."],
  ["How do I track my complaint?", "Use the tracking code shown after you submit a report on the Track page. You can also log in to see all your complaints."],
  ["Are repairs guaranteed?", "No. RITVYA records and coordinates reports; actual response depends on the organization operating the platform."],
  ["Is my location data public?", "Location details are used for the complaint workflow. Public tracking shows limited status information only."],
  ["What photo formats are supported?", "JPG, PNG, and WEBP images up to 5 MB."],
];
export default function Faq() {
  return (
    <div className="container-page py-16 max-w-3xl">
      <h1 className="text-4xl font-extrabold">Frequently asked questions</h1>
      <div className="mt-8 space-y-4">
        {qa.map(([q,a])=>(
          <details key={q} className="card p-5 group">
            <summary className="font-semibold cursor-pointer list-none flex justify-between items-center">{q}<span className="text-lime-700 group-open:rotate-45 transition-transform">+</span></summary>
            <p className="muted text-sm mt-3 leading-relaxed">{a}</p>
          </details>
        ))}
      </div>
      <p className="mt-8 text-sm muted">Still have a question? <Link to="/contact" className="text-blue font-semibold hover:underline">Contact us</Link>.</p>
    </div>
  );
}
