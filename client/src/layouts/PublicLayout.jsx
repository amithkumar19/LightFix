import { Outlet, useLocation } from "react-router-dom";
import { useEffect, useRef, useState } from "react";
import { Navbar } from "../components/Navbar";
import { Footer } from "../components/Footer";

export function PublicLayout() {
  const location = useLocation();
  const [pos, setPos] = useState({ x: -200, y: -200, on: false });
  const raf = useRef(0);
  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    const onMove = (e) => {
      cancelAnimationFrame(raf.current);
      raf.current = requestAnimationFrame(() => setPos({ x: e.clientX, y: e.clientY, on: true }));
    };
    const onLeave = () => setPos((p) => ({ ...p, on: false }));
    window.addEventListener("mousemove", onMove);
    window.addEventListener("mouseleave", onLeave);
    return () => { window.removeEventListener("mousemove", onMove); window.removeEventListener("mouseleave", onLeave); cancelAnimationFrame(raf.current); };
  }, []);
  return (
    <div className="min-h-screen flex flex-col bg-bg relative">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5] transition-opacity duration-300" style={{ opacity: pos.on ? 1 : 0, background: `radial-gradient(420px circle at ${pos.x}px ${pos.y}px, rgba(199,243,107,0.10), transparent 60%)` }} />
      <Navbar />
      <main key={location.pathname} className="flex-1 page-enter"><Outlet /></main>
      <Footer />
    </div>
  );
}
