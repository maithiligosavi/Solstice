import { useCallback, useEffect, useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  type Variants,
} from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { HERO_SLIDES } from '@/data/content';
import { EASE } from '@/utils/motion';

const AUTOPLAY_MS = 5000;

const contentStagger: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1, delayChildren: 0.25 } },
};

const contentItem: Variants = {
  hidden: { opacity: 0, y: 34 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, ease: EASE },
  },
};

export default function Hero() {
  const [[index, direction], setIndex] = useState<[number, number]>([0, 0]);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const touchStartX = useRef<number | null>(null);
  const slideCount = HERO_SLIDES.length;

  const paginate = useCallback(
    (dir: number) => {
      setIndex(([current]) => [
        (current + dir + slideCount) % slideCount,
        dir,
      ]);
    },
    [slideCount]
  );

  const goTo = useCallback(
    (target: number) => {
      setIndex(([current]) => [
        target,
        target > current ? 1 : -1,
      ]);
    },
    []
  );

  useEffect(() => {
    if (paused || reduce) return;
    const timer = window.setInterval(
      () => paginate(1),
      AUTOPLAY_MS
    );
    return () => window.clearInterval(timer);
  }, [paused, paginate, reduce]);

  const slide = HERO_SLIDES[index];

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    if (Math.abs(delta) > 56) paginate(delta < 0 ? 1 : -1);
    touchStartX.current = null;
  };

  return (
    <section
      id="home"
      className="relative h-svh min-h-[620px] w-full overflow-hidden bg-ink"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      aria-roledescription="carousel"
      aria-label="Featured footwear stories"
    >
      {HERO_SLIDES.map((item, i) => {
        const active = i === index;
        return (
          <motion.div
            key={item.id}
            className="absolute inset-0"
            initial={false}
            animate={
              reduce
                ? { opacity: active ? 1 : 0 }
                : {
                    x: active
                      ? 0
                      : direction >= 0
                        ? `${(i - index) * 100}%`
                        : `${(i - index) * 100}%`,
                    opacity: active ? 1 : 0,
                    scale: active ? 1 : 1.04,
                  }
            }
            transition={{ duration: reduce ? 0 : 0.9, ease: EASE }}
            style={{ pointerEvents: active ? 'auto' : 'none' }}
            aria-hidden={!active}
          >
            <motion.img
              src={item.image}
              alt={item.alt}
              loading={i === 0 ? 'eager' : 'lazy'}
              className="h-full w-full object-cover"
              initial={false}
              animate={
                reduce ? { scale: 1 } : { scale: active ? 1.06 : 1.14 }
              }
              transition={{ duration: 7, ease: 'linear' }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-black/10" />
            <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/50 to-transparent" />
          </motion.div>
        );
      })}

      <motion.div
        key={slide.id}
        variants={reduce ? undefined : contentStagger}
        initial="hidden"
        animate="visible"
        className="container-x relative z-10 flex h-full flex-col justify-center pb-24"
      >
        <div className="max-w-3xl">
          <motion.p
            variants={contentItem}
            className="text-[11px] font-semibold uppercase tracking-mega text-tan-light"
          >
            {slide.theme}
          </motion.p>

          <motion.h1
            variants={contentItem}
            className="mt-5 font-display text-4xl font-bold leading-[1.06] tracking-tightest text-cream sm:text-6xl lg:text-7xl"
          >
            {slide.headlineTop}{' '}
            <span className="text-tan-light">{slide.headlineEmphasis}</span>
          </motion.h1>

          <motion.p
            variants={contentItem}
            className="mt-6 max-w-xl text-base font-medium leading-[1.6] text-cream/90 sm:text-lg"
          >
            {slide.subheading}
          </motion.p>

          <motion.p
            variants={contentItem}
            className="mt-4 hidden max-w-xl text-sm leading-[1.7] text-cream/70 sm:block"
          >
            {slide.description}
          </motion.p>

          <motion.div
            variants={contentItem}
            className="mt-9 flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <motion.a
              href="#services"
              whileHover={reduce ? undefined : { y: -2 }}
              whileTap={reduce ? undefined : { scale: 0.97 }}
              className="group inline-flex items-center justify-center gap-2 rounded-full bg-cream px-7 py-3.5 text-sm font-semibold text-ink transition-colors duration-300 hover:bg-tan hover:text-cream"
            >
              Explore Our Collection
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={2}
              />
            </motion.a>
            <motion.a
              href="#about"
              whileHover={reduce ? undefined : { y: -2 }}
              whileTap={reduce ? undefined : { scale: 0.97 }}
              className="inline-flex items-center justify-center rounded-full border border-cream/40 px-7 py-3.5 text-sm font-semibold text-cream backdrop-blur-sm transition-colors duration-300 hover:border-cream hover:bg-cream/10"
            >
              Know More About Us
            </motion.a>
          </motion.div>
        </div>
      </motion.div>

      <div className="absolute inset-x-0 bottom-0 z-20">
        <div className="container-x flex items-end justify-between pb-7">
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-2.5" role="tablist" aria-label="Choose slide">
              {HERO_SLIDES.map((item, i) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Go to slide ${i + 1}`}
                  onClick={() => goTo(i)}
                  className={`relative h-1.5 rounded-full transition-all duration-500 ${
                    i === index
                      ? 'w-10 bg-cream'
                      : 'w-2.5 bg-cream/40 hover:bg-cream/70'
                  }`}
                />
              ))}
            </div>
            <span className="font-display text-sm font-semibold tracking-widest text-cream/80">
              0{index + 1} <span className="text-cream/40">/ 0{slideCount}</span>
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => paginate(-1)}
              aria-label="Previous slide"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/30 text-cream backdrop-blur-sm transition-colors duration-300 hover:border-cream hover:bg-cream hover:text-ink"
            >
              <ChevronLeft className="h-5 w-5" strokeWidth={1.8} />
            </button>
            <button
              type="button"
              onClick={() => paginate(1)}
              aria-label="Next slide"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/30 text-cream backdrop-blur-sm transition-colors duration-300 hover:border-cream hover:bg-cream hover:text-ink"
            >
              <ChevronRight className="h-5 w-5" strokeWidth={1.8} />
            </button>
          </div>
        </div>

        <div className="h-[3px] w-full bg-cream/15">
          <motion.div
            key={`${slide.id}-${paused ? 'paused' : 'run'}-${reduce ? 'r' : 'm'}`}
            className="h-full bg-tan"
            initial={{ width: '0%' }}
            animate={{ width: paused || reduce ? '0%' : '100%' }}
            transition={{
              duration: paused || reduce ? 0.3 : AUTOPLAY_MS / 1000,
              ease: paused || reduce ? 'easeOut' : 'linear',
            }}
          />
        </div>
      </div>
    </section>
  );
}
