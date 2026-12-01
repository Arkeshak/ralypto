"use client";

import { useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";

export type StatItem = { n: number; suffix?: string; label: string; desc: string };

function Count({ n, start }: { n: number; start: boolean }) {
  const reduce = useReducedMotion();
  const [val, setVal] = useState(reduce ? n : 0);
  useEffect(() => {
    if (!start || reduce) {
      if (reduce) setVal(n);
      return;
    }
    let raf = 0;
    const t0 = performance.now();
    const dur = 1300;
    const tick = (t: number) => {
      const p = Math.min(1, (t - t0) / dur);
      setVal(Math.round(n * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [start, n, reduce]);
  return <>{val}</>;
}

export default function NewStats({ items }: { items: StatItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-15% 0px" });
  return (
    <div ref={ref} className="nh-stats" role="list" aria-label="Ralypto at a glance">
      {items.map((s) => (
        <div key={s.label} className="nh-stat" role="listitem">
          <span className="nh-stat__num">
            <Count n={s.n} start={inView} />
            {s.suffix && <em>{s.suffix}</em>}
          </span>
          <b className="nh-stat__label">{s.label}</b>
          <span className="nh-stat__desc">{s.desc}</span>
        </div>
      ))}
    </div>
  );
}
