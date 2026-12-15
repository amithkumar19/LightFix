import { Link } from "react-router-dom";
import { Lightbulb } from "lucide-react";
import { useAuth } from "../lib/auth";
import { roleHome } from "./Protected";

export function Footer() {
  const { user } = useAuth();
  return (
    <footer className="bg-navy text-white mt-16">
      <div className="container-page py-12 grid gap-10 md:grid-cols-4">
        <div>
          <Link to={user ? roleHome(user.role) : "/"} className="inline-flex items-center gap-2 font-extrabold text-lg group">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-lime text-navy transition-transform duration-200 group-hover:scale-105 group-active:scale-95"><Lightbulb size={18} /></span>
            RITVYA
          </Link>
          <p className="mt-3 text-sm text-white/70 leading-relaxed">Report. Track. Illuminate. A civic platform for organized streetlight issue reporting and resolution.</p>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Platform</h4>
          <ul className="space-y-2 text-sm text-white/70">
            <li><Link to="/how-it-works" className="hover:text-white">How it works</Link></li>
            <li><Link to="/track" className="hover:text-white">Track a complaint</Link></li>
            <li><Link to="/about" className="hover:text-white">About</Link></li>
            <li><Link to="/contact" className="hover:text-white">Contact</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">Resources</h4>
          <ul className="space-y-2 text-sm text-white/70">
            <li><Link to="/faq" className="hover:text-white">FAQ</Link></li>
            <li><Link to="/privacy" className="hover:text-white">Privacy policy</Link></li>
            <li><Link to="/terms" className="hover:text-white">Terms of use</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="font-semibold mb-3">For authorities & teams</h4>
          <p className="text-sm text-white/70 leading-relaxed">RITVYA is designed to support maintenance workflows. Official adoption or response depends on the operating organization using the platform.</p>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-page py-5 text-xs text-white/60 flex flex-col sm:flex-row gap-2 justify-between">
          <span>© {new Date().getFullYear()} RITVYA. All rights reserved.</span>
          <span>Built for safer, well-lit communities.</span>
        </div>
      </div>
    </footer>
  );
}
