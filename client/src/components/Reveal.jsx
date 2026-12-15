import { useEffect, useRef, useState } from "react";

export function useReveal(delay = 0) {
  const ref = useRef(null);
  const [show, setShow] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setShow(true); return; }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setShow(true); io.disconnect(); } }, { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return { ref, className: `reveal ${show ? "show" : ""}`, style: delay ? { transitionDelay: `${delay}ms` } : undefined };
}

export function Reveal({ children, className = "", delay = 0 }) {
  const r = useReveal(delay);
  return <div ref={r.ref} className={`${r.className} ${className}`} style={r.style}>{children}</div>;
}
