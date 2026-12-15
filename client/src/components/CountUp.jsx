import { useEffect, useState } from "react";
export function CountUp({ value = 0, duration = 700 }) {
  const n = Number(value) || 0;
  const [v, setV] = useState(0);
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { setV(n); return; }
    let raf = 0, start;
    const step = (t) => { if (!start) start = t; const p = Math.min((t - start) / duration, 1); setV(Math.round(n * (1 - Math.pow(1 - p, 3)))); if (p < 1) raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [n, duration]);
  return <>{v}</>;
}
