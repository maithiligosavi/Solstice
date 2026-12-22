import { useCallback, useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import SectionHeading from '@/components/SectionHeading';
import { SHOWCASE_SLIDES } from '@/data/content';
import { fadeUp, staggerParent } from '@/utils/motion';

export default function Showcase() {
  const trackRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const [progress, setProgress] = useState(0);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();

  const updateState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const nextProgress = max > 0 ? el.scrollLeft / max : 0;
    const nextAtStart = el.scrollLeft < 8;
    const nextAtEnd = el.scrollLeft > max - 8;

    setProgress((prev) =>
      Math.abs(prev - nextProgress) > 0.002 ? nextProgress : prev
    );
    setAtStart((prev) => (prev !== nextAtStart ? nextAtStart : prev));
    setAtEnd((prev) => (prev !== nextAtEnd ? nextAtEnd : prev));
  }, []);

  const handleScroll = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      updateState();
    });
  }, [updateState]);

  useEffect(() => {
    updateState();
    window.addEventListener('resize', updateState);
    return () => {
      window.removeEventListener('resize', updateState);
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, [updateState]);

  const scrollByCard = (dir: number) => {
    const el = trackRef.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>('[data-card]');
    const amount = card ? card.offsetWidth + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: dir * amount, behavior: reduce ? 'auto' : 'smooth' });
  };

  useEffect(() => {
    if (reduce || paused) return;
    const timer = window.setInterval(() => {
      const el = trackRef.current;
      if (!el) return;
      const max = el.scrollWidth - el.clientWidth;
      if (max <= 0) return;

      if (el.scrollLeft >= max - 8) {
        el.scrollTo({ left: 0, behavior: 'smooth' });
      } else {
        const card = el.querySelector<HTMLElement>('[data-card]');
        const amount = card ? card.offsetWidth + 24 : el.clientWidth * 0.8;
        el.scrollBy({ left: amount, behavior: 'smooth' });
      }
    }, 3500);

    return () => window.clearInterval(timer);
  }, [reduce, paused]);

  return (
    <section className="bg-ink py-24 sm:py-32">
      <div className="container-x">
        <div className="flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <div className="[&_h2]:text-cream [&_p.eyebrow]:text-tan-light">
            <SectionHeading
              eyebrow="Showcase"
              title="LIFESTYLES IN MOTION."
              description="A rolling lookbook of footwear moments — swipe or drag through the edits."
            />
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <button
              type="button"
              onClick={() => scrollByCard(-1)}
              disabled={atStart}
              aria-label="Previous showcase images"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/30 text-cream transition-colors duration-300 hover:border-cream hover:bg-cream hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-cream"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={() => scrollByCard(1)}
              disabled={atEnd}
              aria-label="Next showcase images"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/30 text-cream transition-colors duration-300 hover:border-cream hover:bg-cream hover:text-ink disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-cream"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={1.8} />
            </button>
          </div>
        </div>
      </div>

      <motion.div
        ref={trackRef}
        onScroll={handleScroll}
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)}
        onBlur={() => setPaused(false)}
        onTouchStart={() => setPaused(true)}
        onTouchEnd={() => setPaused(false)}
        variants={reduce ? undefined : staggerParent(0.08)}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        className="mt-12 flex snap-x snap-proximity gap-6 overflow-x-auto overflow-y-hidden overscroll-x-contain no-scrollbar"
        role="region"
        aria-label="Footwear showcase carousel"
      >
        {SHOWCASE_SLIDES.map((item) => (
          <motion.figure
            key={item.id}
            variants={reduce ? undefined : fadeUp(0, 24)}
            data-card
            className="group relative w-[80vw] shrink-0 snap-center overflow-hidden sm:w-[46vw] lg:w-[30vw]"
          >
            <div className="overflow-hidden rounded-3xl">
              <img
                src={item.image}
                alt={item.alt}
                loading="lazy"
                className="aspect-[4/5] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />
            </div>
            <figcaption className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 rounded-b-3xl bg-gradient-to-t from-black/75 to-transparent p-6 pt-14">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-mega text-tan-light">
                  {item.tag}
                </p>
                <p className="mt-1.5 font-display text-lg font-semibold tracking-tight text-cream">
                  {item.caption}
                </p>
              </div>
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-cream/30 text-cream opacity-0 backdrop-blur-sm transition-all duration-500 group-hover:opacity-100">
                <ArrowUpRight className="h-4 w-4" strokeWidth={1.8} />
              </span>
            </figcaption>
          </motion.figure>
        ))}
      </motion.div>

      <div className="container-x mt-10">
        <div className="h-px w-full bg-cream/15">
          <div
            className="h-full bg-tan transition-[width] duration-300 ease-out"
            style={{ width: `${8 + progress * 92}%` }}
          />
        </div>
      </div>
    </section>
  );
}
