import { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type Variants,
} from 'framer-motion';
import SectionHeading from '@/components/SectionHeading';
import {
  ABOUT_IMAGES,
  FEATURES,
  SERVICES,
  SHOWCASE_SLIDES,
} from '@/data/content';
import { EASE } from '@/utils/motion';
import flatsImg from '@/assets/flats.jpg';
import heelsImg from '@/assets/heels.avif';

const FEATURE_MAP = Object.fromEntries(FEATURES.map((f) => [f.id, f])) as Record<
  (typeof FEATURES)[number]['id'],
  (typeof FEATURES)[number]
>;

function cardReveal(
  delay: number,
  xOffset: number
): Variants {
  return {
    hidden: {
      opacity: 0,
      y: 28,
      x: xOffset,
      scale: 0.96,
    },
    visible: {
      opacity: 1,
      y: 0,
      x: 0,
      scale: 1,
      transition: {
        duration: 0.8,
        ease: EASE,
        delay,
      },
    },
  };
}

const wideFeatureReveal: Variants = {
  hidden: {
    opacity: 0,
    y: 32,
    scale: 0.95,
    clipPath: 'inset(0 6% 0 6% round 24px)',
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    clipPath: 'inset(0 0% 0 0% round 24px)',
    transition: {
      duration: 0.95,
      ease: EASE,
      delay: 0.14,
    },
  },
};

interface ParallaxImageProps {
  src: string;
  alt: string;
  className?: string;
  range?: number;
}

function ParallaxImage({
  src,
  alt,
  className = '',
  range = 16,
}: ParallaxImageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-range, range]);

  return (
    <div ref={containerRef} className="h-full w-full overflow-hidden">
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        style={reduce ? undefined : { y }}
        className={`h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
          reduce ? '' : 'scale-[1.08]'
        } ${className}`}
      />
    </div>
  );
}

export default function WhyChooseUs() {
  const reduce = useReducedMotion();

  const comfort = FEATURE_MAP.comfort;
  const design = FEATURE_MAP.design;
  const quality = FEATURE_MAP.quality;
  const selection = FEATURE_MAP.selection;
  const satisfaction = FEATURE_MAP.satisfaction;
  const support = FEATURE_MAP.support;

  const hoverMotion = reduce
    ? undefined
    : { y: -5, transition: { duration: 0.35, ease: EASE } };

  return (
    <section id="why-us" className="py-24 sm:py-32">
      <div className="container-x">
        <SectionHeading
          eyebrow="Why Choose Us"
          title="BECAUSE EVERY STEP DESERVES BETTER."
          description="The principles behind every pair we make — and every conversation we have."
          align="center"
        />

        <div className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12 lg:auto-rows-[minmax(250px,auto)]">
          {/* 01 — Comfort-Focused Approach (Upper Left, Light) */}
          <motion.article
            variants={reduce ? undefined : cardReveal(0.04, -18)}
            initial={reduce ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            whileHover={hoverMotion}
            className="group relative flex min-h-[290px] flex-col justify-between overflow-hidden rounded-3xl border border-ink/10 bg-cream p-7 shadow-sm transition-[border-color,box-shadow] duration-500 hover:border-tan/40 hover:shadow-xl sm:p-8 lg:col-span-4"
          >
            <div className="relative z-10 max-w-[85%]">
              <p className="eyebrow inline-block transition-transform duration-300 group-hover:translate-x-1">
                01 / Ergonomics
              </p>
              <h3 className="mt-3 font-display text-2xl font-bold leading-[1.12] tracking-tight text-ink transition-transform duration-300 group-hover:-translate-y-0.5 sm:text-[1.65rem]">
                {comfort.title}
              </h3>
              <p className="mt-3 text-sm leading-[1.65] text-ink-muted">
                {comfort.description}
              </p>
            </div>

            <div className="relative mt-6 h-36 w-full overflow-hidden rounded-2xl bg-cream-deep/60">
              <img
                src={flatsImg}
                alt="Tan strapped flat sandals designed for effortless everyday comfort"
                loading="lazy"
                className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/15 via-transparent to-transparent"
              />
            </div>
          </motion.article>

          {/* 02 — Modern Designs (Upper Center, Neutral) */}
          <motion.article
            variants={reduce ? undefined : cardReveal(0.1, 18)}
            initial={reduce ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            whileHover={hoverMotion}
            className="group relative flex min-h-[290px] flex-col justify-between overflow-hidden rounded-3xl border border-ink/5 bg-cream-deep p-7 shadow-sm transition-[border-color,box-shadow] duration-500 hover:border-tan/40 hover:shadow-xl sm:p-8 lg:col-span-4"
          >
            <div className="relative z-10">
              <p className="eyebrow inline-block transition-transform duration-300 group-hover:translate-x-1">
                02 / Silhouette
              </p>
              <h3 className="mt-3 font-display text-2xl font-bold leading-[1.12] tracking-tight text-ink transition-transform duration-300 group-hover:-translate-y-0.5 sm:text-[1.65rem]">
                {design.title}
              </h3>
              <p className="mt-3 text-sm leading-[1.65] text-ink-muted">
                {design.description}
              </p>
            </div>

            <div className="relative mt-6 h-36 w-full overflow-hidden rounded-2xl bg-cream">
              <img
                src={SERVICES[2].image}
                alt={SERVICES[2].alt}
                loading="lazy"
                className="h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-ink/10 via-transparent to-tan/10"
              />
            </div>
          </motion.article>

          {/* 06 — Reliable Business Support (Tall Right Card, Dark) */}
          <motion.article
            variants={reduce ? undefined : cardReveal(0.18, 22)}
            initial={reduce ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            whileHover={hoverMotion}
            className="group relative flex min-h-[340px] flex-col justify-end overflow-hidden rounded-3xl border border-ink bg-ink p-7 shadow-sm transition-[border-color,box-shadow] duration-500 hover:border-tan-light/30 hover:shadow-2xl sm:p-8 md:col-span-2 lg:col-span-4 lg:row-span-2 lg:min-h-full"
          >
            <div className="absolute inset-0">
              <ParallaxImage
                src={SHOWCASE_SLIDES[0].image}
                alt={SHOWCASE_SLIDES[0].alt}
                range={18}
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-ink via-ink/75 to-ink/25 transition-opacity duration-500 group-hover:opacity-95"
              />
            </div>

            <div className="relative z-10 mt-auto pt-36 lg:pt-0">
              <p className="inline-block text-[11px] font-semibold uppercase tracking-mega text-tan-light transition-transform duration-300 group-hover:translate-x-1">
                06 / Partnership
              </p>
              <h3 className="mt-3 font-display text-2xl font-bold leading-[1.12] tracking-tight text-cream transition-transform duration-300 group-hover:-translate-y-0.5 sm:text-3xl">
                {support.title}
              </h3>
              <p className="mt-3 text-sm leading-[1.7] text-cream/75">
                {support.description}
              </p>
              <div className="mt-6 flex items-center gap-3 border-t border-cream/15 pt-4 text-xs font-medium uppercase tracking-[0.18em] text-tan-light">
                <span>Retail &amp; Bulk Enquiries</span>
                <span className="h-px flex-1 bg-cream/15 transition-colors duration-300 group-hover:bg-tan-light/40" />
              </div>
            </div>
          </motion.article>

          {/* 03 — Quality Materials (Wide Horizontal Feature Card, Dark) */}
          <motion.article
            variants={reduce ? undefined : wideFeatureReveal}
            initial={reduce ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            whileHover={hoverMotion}
            className="group relative grid min-h-[300px] overflow-hidden rounded-3xl border border-ink-soft bg-ink shadow-sm transition-[border-color,box-shadow] duration-500 hover:border-tan-light/30 hover:shadow-2xl md:col-span-2 lg:col-span-8 lg:grid-cols-12"
          >
            <div
              aria-hidden
              className="pointer-events-none absolute -left-20 -top-20 h-64 w-64 rounded-full bg-tan/15 blur-3xl transition-opacity duration-700 group-hover:opacity-90"
            />

            <div className="relative z-10 flex flex-col justify-between p-7 sm:p-9 lg:col-span-6">
              <div>
                <p className="inline-block text-[11px] font-semibold uppercase tracking-mega text-tan-light transition-transform duration-300 group-hover:translate-x-1">
                  03 / Craftsmanship
                </p>
                <h3 className="mt-3 font-display text-2xl font-bold leading-[1.1] tracking-tight text-cream transition-transform duration-300 group-hover:-translate-y-0.5 sm:text-3xl lg:text-[2rem]">
                  {quality.title}
                </h3>
                <p className="mt-4 text-sm leading-[1.7] text-cream/75 sm:text-[15px]">
                  {quality.description}
                </p>
              </div>

              <div className="mt-8 flex items-center gap-6 border-t border-cream/10 pt-5 text-xs uppercase tracking-[0.2em] text-tan-light/90">
                <span>Full-Grain Leathers</span>
                <span className="h-1 w-1 rounded-full bg-tan" />
                <span>Breathable Knits</span>
              </div>
            </div>

            <div className="relative min-h-[220px] overflow-hidden lg:col-span-6 lg:min-h-full">
              <ParallaxImage
                src={ABOUT_IMAGES[0].src}
                alt={ABOUT_IMAGES[0].alt}
                range={14}
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-ink lg:via-ink/20 lg:to-transparent"
              />
            </div>
          </motion.article>

          {/* 04 — Wide Product Selection (Lower Left Medium Card, Neutral) */}
          <motion.article
            variants={reduce ? undefined : cardReveal(0.16, -18)}
            initial={reduce ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            whileHover={hoverMotion}
            className="group relative flex min-h-[280px] flex-col justify-between gap-6 overflow-hidden rounded-3xl border border-ink/5 bg-cream-deep/85 p-7 shadow-sm transition-[border-color,box-shadow] duration-500 hover:border-tan/40 hover:shadow-xl sm:flex-row sm:items-center sm:p-8 lg:col-span-6"
          >
            <div className="relative z-10 flex-1">
              <p className="eyebrow inline-block transition-transform duration-300 group-hover:translate-x-1">
                04 / Curated Range
              </p>
              <h3 className="mt-3 font-display text-2xl font-bold leading-[1.12] tracking-tight text-ink transition-transform duration-300 group-hover:-translate-y-0.5 sm:text-[1.75rem]">
                {selection.title}
              </h3>
              <p className="mt-3 text-sm leading-[1.65] text-ink-muted">
                {selection.description}
              </p>
            </div>

            <div className="relative flex h-44 w-full shrink-0 gap-3 sm:h-52 sm:w-48 lg:w-52">
              <div className="h-full w-1/2 overflow-hidden rounded-2xl bg-cream shadow-sm">
                <img
                  src={heelsImg}
                  alt="Sculpted women heels for evening and occasion wear"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>
              <div className="mt-4 h-[calc(100%-1rem)] w-1/2 overflow-hidden rounded-2xl bg-cream shadow-sm transition-transform duration-500 ease-out group-hover:-translate-y-1">
                <img
                  src={SERVICES[0].image}
                  alt={SERVICES[0].alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
              </div>
            </div>
          </motion.article>

          {/* 05 — Customer Satisfaction (Lower Right Medium Card, Light) */}
          <motion.article
            variants={reduce ? undefined : cardReveal(0.22, 18)}
            initial={reduce ? false : 'hidden'}
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            whileHover={hoverMotion}
            className="group relative flex min-h-[280px] flex-col justify-between gap-6 overflow-hidden rounded-3xl border border-ink/10 bg-cream p-7 shadow-sm transition-[border-color,box-shadow] duration-500 hover:border-tan/40 hover:shadow-xl sm:flex-row sm:items-center sm:p-8 lg:col-span-6"
          >
            <div className="relative z-10 flex-1">
              <p className="eyebrow inline-block transition-transform duration-300 group-hover:translate-x-1">
                05 / Experience
              </p>
              <h3 className="mt-3 font-display text-2xl font-bold leading-[1.12] tracking-tight text-ink transition-transform duration-300 group-hover:-translate-y-0.5 sm:text-[1.75rem]">
                {satisfaction.title}
              </h3>
              <p className="mt-3 text-sm leading-[1.65] text-ink-muted">
                {satisfaction.description}
              </p>
            </div>

            <div className="relative h-44 w-full shrink-0 overflow-hidden rounded-2xl bg-cream-deep sm:h-52 sm:w-48 lg:w-52">
              <img
                src={SHOWCASE_SLIDES[3].image}
                alt={SHOWCASE_SLIDES[3].alt}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              />
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/20 via-transparent to-transparent"
              />
            </div>
          </motion.article>
        </div>
      </div>
    </section>
  );
}
