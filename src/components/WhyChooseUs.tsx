import { motion, useReducedMotion, type Variants } from 'framer-motion';
import {
  ArrowRight,
  Box,
  Layers,
  LayoutGrid,
  ShieldCheck,
  Smile,
  Sparkles,
} from 'lucide-react';
import { ABOUT_IMAGES, FEATURES } from '@/data/content';
import { EASE } from '@/utils/motion';

const FEATURE_MAP = Object.fromEntries(FEATURES.map((f) => [f.id, f])) as Record<
  (typeof FEATURES)[number]['id'],
  (typeof FEATURES)[number]
>;

function bentoReveal(delay: number): Variants {
  return {
    hidden: {
      opacity: 0,
      y: 22,
      scale: 0.98,
    },
    visible: {
      opacity: 1,
      y: 0,
      scale: 1,
      transition: {
        duration: 0.55,
        ease: EASE,
        delay,
      },
    },
  };
}

export default function WhyChooseUs() {
  const reduce = useReducedMotion();

  const comfort = FEATURE_MAP.comfort;
  const design = FEATURE_MAP.design;
  const quality = FEATURE_MAP.quality;
  const selection = FEATURE_MAP.selection;
  const satisfaction = FEATURE_MAP.satisfaction;
  const support = FEATURE_MAP.support;

  const hoverCard = reduce
    ? undefined
    : { y: -4, transition: { duration: 0.25, ease: EASE } };

  return (
    <section id="why-us" className="bg-[#f4f8fa] py-20 sm:py-28">
      <div className="container-x">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Sticky Column */}
          <motion.div
            initial={reduce ? { opacity: 1 } : { opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: reduce ? 0 : 0.5, ease: EASE }}
            className="lg:col-span-4 lg:sticky lg:top-28 lg:self-start"
          >
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#b4533c]">
              Why Choose Us
            </p>
            <h2 className="mt-2.5 font-display text-3xl font-extrabold uppercase leading-[1.06] tracking-tight text-[#0b2e33] sm:text-4xl">
              Because
              <br />
              Every Step
              <br />
              Deserves Better.
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#4f6d72]">
              The principles behind every pair we make — and every conversation
              we have.
            </p>

            {/* Solstice Standard Summary Card */}
            <div className="mt-7 rounded-2xl border border-[#d6e4e8] bg-[#ebf2f5] p-5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#0b2e33]">
                  Solstice Standard
                </span>
                <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#4f6d72]">
                  06 Pillars
                </span>
              </div>
              <p className="mt-3 text-xs leading-relaxed text-[#3b5d62]">
                Built around real movement, breathable material selection, and
                responsive support from first browse to long-term wear.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full border border-[#d6e4e8] bg-white px-3 py-1 text-[11px] font-semibold text-[#0b2e33]">
                  Full-Grain Leathers
                </span>
                <span className="rounded-full border border-[#d6e4e8] bg-white px-3 py-1 text-[11px] font-semibold text-[#0b2e33]">
                  Breathable Knits
                </span>
              </div>
            </div>
          </motion.div>

          {/* Right Bento Grid */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-8">
            {/* 01 — Comfort-Focused Approach */}
            <motion.article
              variants={reduce ? undefined : bentoReveal(0.05)}
              initial={reduce ? false : 'hidden'}
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              whileHover={hoverCard}
              className="group relative overflow-hidden rounded-2xl border border-[#d6e4e8] bg-white p-6 transition-shadow duration-300 hover:border-[#0b2e33]/35 hover:shadow-[0_14px_30px_rgba(11,46,51,0.06)]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-5 top-2 font-display text-4xl font-extrabold text-[#0b2e33]/[0.05] transition-transform duration-300 group-hover:scale-105"
              >
                01
              </span>
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#d6e4e8] bg-[#f7fafb] text-[#0b2e33] transition-colors duration-300 group-hover:bg-[#0b2e33] group-hover:text-white">
                  <Layers className="h-4 w-4" strokeWidth={1.8} />
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4f6d72]">
                  01 / Ergonomics
                </span>
              </div>
              <h3 className="mt-5 font-display text-lg font-bold tracking-tight text-[#0b2e33]">
                {comfort.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#4f6d72]">
                {comfort.description}
              </p>
            </motion.article>

            {/* 02 — Modern Designs */}
            <motion.article
              variants={reduce ? undefined : bentoReveal(0.1)}
              initial={reduce ? false : 'hidden'}
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              whileHover={hoverCard}
              className="group relative overflow-hidden rounded-2xl border border-[#d6e4e8] bg-[#ebf2f5] p-6 transition-shadow duration-300 hover:border-[#0b2e33]/35 hover:shadow-[0_14px_30px_rgba(11,46,51,0.06)]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-5 top-2 font-display text-4xl font-extrabold text-[#0b2e33]/[0.05] transition-transform duration-300 group-hover:scale-105"
              >
                02
              </span>
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#d6e4e8] bg-white text-[#0b2e33] transition-colors duration-300 group-hover:bg-[#0b2e33] group-hover:text-white">
                  <Sparkles className="h-4 w-4" strokeWidth={1.8} />
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4f6d72]">
                  02 / Silhouette
                </span>
              </div>
              <h3 className="mt-5 font-display text-lg font-bold tracking-tight text-[#0b2e33]">
                {design.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#4f6d72]">
                {design.description}
              </p>
            </motion.article>

            {/* 03 — Quality Materials (Wide Dark Feature Card) */}
            <motion.article
              variants={reduce ? undefined : bentoReveal(0.15)}
              initial={reduce ? false : 'hidden'}
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              whileHover={hoverCard}
              className="group relative grid overflow-hidden rounded-2xl border border-[#0b2e33] bg-[#0b2e33] sm:col-span-2 sm:grid-cols-12"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-5 top-2 z-20 font-display text-4xl font-extrabold text-white/10 transition-transform duration-300 group-hover:scale-105"
              >
                03
              </span>

              <div className="relative z-10 flex flex-col justify-between p-6 sm:col-span-7 sm:p-7">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#83c5be]">
                      <ShieldCheck className="h-4 w-4" strokeWidth={1.8} />
                    </div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#83c5be]">
                      03 / Craftsmanship
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-white">
                    {quality.title}
                  </h3>
                  <p className="mt-2 max-w-md text-xs leading-relaxed text-white/75">
                    {quality.description}
                  </p>
                </div>

                <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-4 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/80">
                  <span>Full-Grain Leathers</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-[#e29578]" />
                  <span>Breathable Knits</span>
                </div>
              </div>

              <div className="relative min-h-[180px] overflow-hidden sm:col-span-5 sm:min-h-full">
                <img
                  src={ABOUT_IMAGES[0].src}
                  alt={ABOUT_IMAGES[0].alt}
                  loading="lazy"
                  className="h-full w-full object-cover opacity-55 transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0b2e33] via-[#0b2e33]/40 to-transparent sm:bg-gradient-to-r sm:from-[#0b2e33] sm:via-[#0b2e33]/55 sm:to-transparent"
                />
              </div>
            </motion.article>

            {/* 04 — Wide Product Selection */}
            <motion.article
              variants={reduce ? undefined : bentoReveal(0.2)}
              initial={reduce ? false : 'hidden'}
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              whileHover={hoverCard}
              className="group relative overflow-hidden rounded-2xl border border-[#d6e4e8] bg-[#ebf2f5] p-6 transition-shadow duration-300 hover:border-[#0b2e33]/35 hover:shadow-[0_14px_30px_rgba(11,46,51,0.06)]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-5 top-2 font-display text-4xl font-extrabold text-[#0b2e33]/[0.05] transition-transform duration-300 group-hover:scale-105"
              >
                04
              </span>
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#d6e4e8] bg-white text-[#0b2e33] transition-colors duration-300 group-hover:bg-[#0b2e33] group-hover:text-white">
                  <LayoutGrid className="h-4 w-4" strokeWidth={1.8} />
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4f6d72]">
                  04 / Curated Range
                </span>
              </div>
              <h3 className="mt-5 font-display text-lg font-bold tracking-tight text-[#0b2e33]">
                {selection.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#4f6d72]">
                {selection.description}
              </p>
            </motion.article>

            {/* 05 — Customer Satisfaction */}
            <motion.article
              variants={reduce ? undefined : bentoReveal(0.25)}
              initial={reduce ? false : 'hidden'}
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              whileHover={hoverCard}
              className="group relative overflow-hidden rounded-2xl border border-[#d6e4e8] bg-white p-6 transition-shadow duration-300 hover:border-[#0b2e33]/35 hover:shadow-[0_14px_30px_rgba(11,46,51,0.06)]"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-5 top-2 font-display text-4xl font-extrabold text-[#0b2e33]/[0.05] transition-transform duration-300 group-hover:scale-105"
              >
                05
              </span>
              <div className="flex items-center justify-between gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#d6e4e8] bg-[#f7fafb] text-[#0b2e33] transition-colors duration-300 group-hover:bg-[#0b2e33] group-hover:text-white">
                  <Smile className="h-4 w-4" strokeWidth={1.8} />
                </div>
                <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#4f6d72]">
                  05 / Experience
                </span>
              </div>
              <h3 className="mt-5 font-display text-lg font-bold tracking-tight text-[#0b2e33]">
                {satisfaction.title}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#4f6d72]">
                {satisfaction.description}
              </p>
            </motion.article>

            {/* 06 — Reliable Business Support (Wide Dark Banner) */}
            <motion.article
              variants={reduce ? undefined : bentoReveal(0.3)}
              initial={reduce ? false : 'hidden'}
              whileInView="visible"
              viewport={{ once: true, margin: '-50px' }}
              whileHover={hoverCard}
              className="group relative flex flex-col justify-between gap-5 overflow-hidden rounded-2xl border border-[#0b2e33] bg-[#0b2e33] p-6 sm:col-span-2 sm:flex-row sm:items-center sm:p-7"
            >
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-5 top-1 font-display text-4xl font-extrabold text-white/[0.06] transition-transform duration-300 group-hover:scale-105"
              >
                06
              </span>

              <div className="flex items-start gap-4">
                <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-[#83c5be]">
                  <Box className="h-4 w-4" strokeWidth={1.8} />
                </div>
                <div>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#83c5be]">
                    06 / Partnership
                  </p>
                  <h3 className="mt-1.5 font-display text-lg font-bold tracking-tight text-white">
                    {support.title}
                  </h3>
                  <p className="mt-1.5 max-w-md text-xs leading-relaxed text-white/75">
                    {support.description}
                  </p>
                </div>
              </div>

              <a
                href="#contact"
                className="relative z-10 inline-flex shrink-0 items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/90 transition-colors hover:text-[#83c5be]"
              >
                <span>Retail &amp; Bulk Enquiries</span>
                <ArrowRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={2}
                />
              </a>
            </motion.article>
          </div>
        </div>
      </div>
    </section>
  );
}
