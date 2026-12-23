import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

const STATS = [
  { target: 48, decimals: 0, suffix: '+', label: 'Hand-lasted steps in every pair' },
  { target: 100, decimals: 0, suffix: '%', label: 'Certified leather & organic canvas' },
  { target: 140, decimals: 0, suffix: 'K+', label: 'Daily steps tested for ergonomics' },
  { target: 4.9, decimals: 1, suffix: ' / 5', label: 'Average verified wearer rating' },
];

function CountStat({
  target,
  decimals,
  suffix,
}: {
  target: number;
  decimals: number;
  suffix: string;
}) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLParagraphElement>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    let frame = 0;
    let complete = false;

    const animate = () => {
      const start = performance.now();
      const duration = 850;
      const tick = (now: number) => {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setValue(target * eased);
        if (progress < 1) {
          frame = requestAnimationFrame(tick);
        } else {
          setValue(target);
          complete = true;
        }
      };
      frame = requestAnimationFrame(tick);
    };

    if (reduce) {
      setValue(target);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !complete) {
          animate();
          observer.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    observer.observe(element);

    return () => {
      observer?.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [reduce, target]);

  return (
    <p ref={ref} className="min-h-10 font-display text-4xl font-bold tabular-nums">
      {value.toFixed(decimals)}
      {suffix}
    </p>
  );
}

export default function StatsStrip() {
  return (
    <section className="bg-mist pb-16 sm:pb-20">
      <div className="container-x">
        <div className="grid rounded-[2rem] bg-teal-deep py-7 text-white sm:grid-cols-2 lg:grid-cols-4">
          {STATS.map((stat) => (
            <div
              key={stat.label}
              className="px-6 py-5 text-center lg:border-r lg:border-white/10 lg:last:border-r-0"
            >
              <CountStat target={stat.target} decimals={stat.decimals} suffix={stat.suffix} />
              <p className="mt-2 text-xs leading-5 text-mist/75">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
