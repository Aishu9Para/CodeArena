import { useEffect, useRef, useState } from 'react';

interface Props {
  value: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  className?: string;
  decimals?: number;
}

function easeOut(t: number) { return 1 - Math.pow(1 - t, 3); }

export default function AnimatedCounter({ value, duration = 1600, prefix = '', suffix = '', className = '', decimals = 0 }: Props) {
  const [displayed, setDisplayed] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const started = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started.current) {
        started.current = true;
        const start = performance.now();
        const step = (now: number) => {
          const t = Math.min((now - start) / duration, 1);
          setDisplayed(Math.round(easeOut(t) * value * Math.pow(10, decimals)) / Math.pow(10, decimals));
          if (t < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
        observer.disconnect();
      }
    }, { threshold: 0.3 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [value, duration, decimals]);

  const fmt = decimals > 0 ? displayed.toFixed(decimals) : Math.round(displayed).toLocaleString();

  return (
    <span ref={ref} className={className}>
      {prefix}{fmt}{suffix}
    </span>
  );
}
