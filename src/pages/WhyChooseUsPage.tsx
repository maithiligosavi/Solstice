import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Briefcase,
  Feather,
  Grid2x2,
  HeartHandshake,
  Layers,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';
import Reveal from '@/components/Reveal';
import SectionHeading from '@/components/SectionHeading';
import { FEATURES, HERO_SLIDES, SERVICES, SHOWCASE_SLIDES } from '@/data/content';
import { EASE, fadeUp, slideFrom, staggerParent } from '@/utils/motion';
import flatsImg from '@/assets/flats.jpg';

interface WhyChooseUsPageProps {
  onNavigate: (path: string) => void;
}

const FEATURE_MAP = Object.fromEntries(FEATURES.map((f) => [f.id, f])) as Record<
  (typeof FEATURES)[number]['id'],
  (typeof FEATURES)[number]
>;

export default function WhyChooseUsPage({ onNavigate }: WhyChooseUsPageProps) {
  const reduce = useReducedMotion();

  const comfort = FEATURE_MAP.comfort;
  const design = FEATURE_MAP.design;
  const quality = FEATURE_MAP.quality;
  const selection = FEATURE_MAP.selection;
  const satisfaction = FEATURE_MAP.satisfaction;
  const support = FEATURE_MAP.support;

  const cardHover = reduce
    ? undefined
    : { y: -5, transition: { duration: 0.3, ease: EASE } };

  return (
    <div className="bg-cream pt-16 sm:pt-[76px]">
      <div className="border-b border-black/5 bg-cream/95 py-3.5 backdrop-blur-sm">
        <div className="container-x">
          <Breadcrumb
            items={[{ label: 'Home', path: '/' }, { label: 'Why Choose Us' }]}
            onNavigate={onNavigate}
            className="mb-0"
          />
        </div>
      </div>

      {/* Section 1: Hero Section */}
      <section className="relative flex min-h-[60vh] items-center overflow-hidden bg-ink py-20 sm:min-h-[66vh] sm:py-28">
        <motion.img
          src={HERO_SLIDES[2].image}
          alt={HERO_SLIDES[2].alt}
          initial={reduce ? false : { scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.4, ease: EASE }}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-ink/90 via-ink/65 to-ink/30"
        />

        <div className="container-x relative z-10">
          <motion.div
            variants={reduce ? undefined : staggerParent(0.12, 0.1)}
            initial="hidden"
            animate="visible"
            className="max-w-3xl"
          >
            <motion.p
              variants={fadeUp(0, 20)}
              className="text-[11px] font-semibold uppercase tracking-mega text-tan-light"
            >
              Why Choose Us
            </motion.p>
            <motion.h1
              variants={fadeUp(0, 28)}
              className="mt-4 font-display text-4xl font-bold leading-[1.06] tracking-tightest text-cream sm:text-5xl lg:text-7xl"
            >
              Why Every Step Matters.
            </motion.h1>
            <motion.p
              variants={fadeUp(0, 24)}
              className="mt-6 max-w-2xl text-base leading-[1.7] text-cream/85 sm:text-lg"
            >
              More than footwear, we bring together comfort, thoughtful design
              and quality for every journey.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Section 2: Main Advantages (Bento Grid) */}
      <section className="py-20 sm:py-28">
        <div className="container-x">
          <SectionHeading
            eyebrow="Our Advantages"
            title="Six Reasons to Walk With Us."
            description="Every detail — from material selection to responsive support — is built around a better footwear experience."
            align="center"
          />

          <motion.div
            variants={reduce ? undefined : staggerParent(0.08)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            className="mt-14 grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-12"
          >
            {/* 1. Large Feature Card with Image: Comfort-Focused Approach */}
            <motion.article
              variants={fadeUp(0, 28)}
              whileHover={cardHover}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-ink/10 bg-cream-deep/85 p-7 shadow-sm transition-shadow duration-500 hover:border-tan/40 hover:shadow-xl sm:p-9 lg:col-span-7 lg:row-span-2"
            >
              <div className="relative z-10">
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-tan-light transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105">
                    <Feather className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <span className="eyebrow">01 / Ergonomics</span>
                </div>
                <h3 className="mt-6 font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                  {comfort.title}
                </h3>
                <p className="mt-3 max-w-xl text-sm leading-[1.75] text-ink-muted sm:text-[15px]">
                  {comfort.description} Whether you are navigating busy workdays,
                  travelling, or spending hours on your feet, supportive cushioning
                  and balanced proportions keep every stride natural and
                  comfortable.
                </p>
              </div>

              <div className="relative mt-8 h-64 w-full overflow-hidden rounded-2xl bg-cream sm:h-72">
                <img
                  src={flatsImg}
                  alt="Comfortable everyday flat sandals designed for easy movement"
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/20 via-transparent to-transparent"
                />
              </div>
            </motion.article>

            {/* 2. Medium Card: Modern Designs */}
            <motion.article
              variants={fadeUp(0, 28)}
              whileHover={cardHover}
              className="group flex flex-col justify-between rounded-3xl border border-black/5 bg-white/80 p-7 shadow-sm transition-shadow duration-500 hover:border-tan/40 hover:shadow-xl sm:p-8 lg:col-span-5"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-cream-deep text-tan-dark transition-transform duration-300 group-hover:-rotate-6 group-hover:scale-105">
                    <Sparkles className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <span className="eyebrow">02 / Silhouette</span>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                  {design.title}
                </h3>
                <p className="mt-3 text-sm leading-[1.7] text-ink-muted">
                  {design.description} Versatile profiles pair effortlessly with
                  workwear, weekend outfits, and active wardrobes alike.
                </p>
              </div>
            </motion.article>

            {/* 3. Medium Card: Quality Materials */}
            <motion.article
              variants={fadeUp(0, 28)}
              whileHover={cardHover}
              className="group flex flex-col justify-between rounded-3xl border border-black/5 bg-white/80 p-7 shadow-sm transition-shadow duration-500 hover:border-tan/40 hover:shadow-xl sm:p-8 lg:col-span-5"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-cream-deep text-tan-dark transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105">
                    <Layers className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <span className="eyebrow">03 / Craftsmanship</span>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                  {quality.title}
                </h3>
                <p className="mt-3 text-sm leading-[1.7] text-ink-muted">
                  {quality.description} Attention to stitching, sole flexibility,
                  and surface finishing helps each pair maintain its look and
                  structure.
                </p>
              </div>
            </motion.article>

            {/* 4. Medium Card: Wide Product Selection */}
            <motion.article
              variants={fadeUp(0, 28)}
              whileHover={cardHover}
              className="group flex flex-col justify-between rounded-3xl border border-black/5 bg-cream-deep/70 p-7 shadow-sm transition-shadow duration-500 hover:border-tan/40 hover:shadow-xl sm:p-8 lg:col-span-6"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-tan-light transition-transform duration-300 group-hover:scale-110">
                    <Grid2x2 className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <span className="eyebrow">04 / Curated Range</span>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                  {selection.title}
                </h3>
                <p className="mt-3 text-sm leading-[1.7] text-ink-muted">
                  {selection.description} Explore casuals, sports and active
                  footwear, sneakers, formal pairs, heels, and flats in one place.
                </p>
              </div>
            </motion.article>

            {/* 5. Medium Card: Customer Satisfaction */}
            <motion.article
              variants={fadeUp(0, 28)}
              whileHover={cardHover}
              className="group flex flex-col justify-between rounded-3xl border border-black/5 bg-white/80 p-7 shadow-sm transition-shadow duration-500 hover:border-tan/40 hover:shadow-xl sm:p-8 lg:col-span-6"
            >
              <div>
                <div className="flex items-center justify-between gap-4">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-cream-deep text-tan-dark transition-transform duration-300 group-hover:scale-110">
                    <HeartHandshake className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <span className="eyebrow">05 / Experience</span>
                </div>
                <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                  {satisfaction.title}
                </h3>
                <p className="mt-3 text-sm leading-[1.7] text-ink-muted">
                  {satisfaction.description} We focus on clear product details,
                  smooth browsing, and attentive assistance whenever you have a
                  question.
                </p>
              </div>
            </motion.article>

            {/* 6. Full-Width Highlighted Card: Reliable Business Support */}
            <motion.article
              variants={fadeUp(0, 28)}
              whileHover={cardHover}
              className="group relative overflow-hidden rounded-3xl border border-ink bg-ink p-8 text-cream shadow-lg transition-shadow duration-500 hover:border-tan/40 hover:shadow-2xl sm:p-10 md:col-span-2 lg:col-span-12"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-tan/15 blur-3xl transition-opacity duration-500 group-hover:opacity-90"
              />
              <div className="relative z-10 grid items-center gap-8 lg:grid-cols-[1fr_auto]">
                <div className="max-w-3xl">
                  <div className="flex items-center gap-3">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-tan/20 text-tan-light ring-1 ring-tan/30 transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105">
                      <Briefcase className="h-5 w-5" strokeWidth={1.8} />
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-mega text-tan-light">
                      06 / Partnership &amp; Support
                    </span>
                  </div>
                  <h3 className="mt-5 font-display text-2xl font-bold tracking-tight text-cream sm:text-3xl">
                    {support.title}
                  </h3>
                  <p className="mt-3 text-sm leading-[1.75] text-cream/80 sm:text-base">
                    {support.description} Whether you are a customer seeking
                    sizing guidance or a retail buyer exploring bulk footwear
                    requirements, our team provides clear, dependable
                    communication at every stage.
                  </p>
                </div>

                <div className="shrink-0">
                  <motion.button
                    type="button"
                    onClick={() => onNavigate('/contact')}
                    whileHover={reduce ? undefined : { y: -2 }}
                    whileTap={reduce ? undefined : { scale: 0.97 }}
                    className="group/btn inline-flex items-center gap-2 rounded-full bg-cream px-7 py-3.5 text-sm font-semibold text-ink transition-colors duration-300 hover:bg-tan hover:text-cream"
                  >
                    Connect With Our Team
                    <ArrowRight
                      className="h-4 w-4 transition-transform duration-300 group-hover/btn:translate-x-1"
                      strokeWidth={2}
                    />
                  </motion.button>
                </div>
              </div>
            </motion.article>
          </motion.div>
        </div>
      </section>

      {/* Section 3: Our Commitment */}
      <section className="bg-cream-deep/60 py-20 sm:py-28">
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
          <motion.div
            variants={reduce ? undefined : slideFrom(-36)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
          >
            <SectionHeading
              eyebrow="Our Commitment"
              title="Committed to Every Step."
            />
            <div className="mt-6 space-y-4 text-base leading-[1.75] text-ink-muted">
              <p>
                Great footwear is built on consistency — in how it fits on day
                one, how it supports you through long hours, and how it finishes
                your look without effort.
              </p>
              <p>
                We remain committed to combining comfort-first construction,
                dependable materials, and contemporary styling with a customer
                experience that values your time and trust.
              </p>
            </div>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Dependable Standards',
                  text: 'Carefully vetted materials and finishing across every category.',
                },
                {
                  icon: Award,
                  title: 'Thoughtful Experience',
                  text: 'Responsive guidance for individual shoppers and business enquiries.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-black/5 bg-white/80 p-5 shadow-sm"
                  >
                    <Icon className="h-5 w-5 text-tan-dark" strokeWidth={1.8} />
                    <h3 className="mt-3 font-display text-base font-bold text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-[1.6] text-ink-muted">
                      {item.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </motion.div>

          <motion.div
            variants={reduce ? undefined : slideFrom(36)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            className="grid grid-cols-2 gap-4"
          >
            <div className="overflow-hidden rounded-3xl shadow-md">
              <img
                src={SHOWCASE_SLIDES[5].image}
                alt={SHOWCASE_SLIDES[5].alt}
                loading="lazy"
                className="aspect-[4/5] h-full w-full object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
            <div className="mt-8 overflow-hidden rounded-3xl shadow-md">
              <img
                src={SERVICES[0].image}
                alt={SERVICES[0].alt}
                loading="lazy"
                className="aspect-[4/5] h-full w-full object-cover transition-transform duration-700 hover:scale-105"
              />
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 4: Explore Our Collection */}
      <section className="bg-ink py-20 text-cream sm:py-24">
        <div className="container-x">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[11px] font-semibold uppercase tracking-mega text-tan-light">
                Ready to Step In
              </p>
              <h2 className="mt-4 font-display text-3xl font-bold leading-[1.1] tracking-tightest text-cream sm:text-5xl">
                Your Next Favourite Pair Awaits.
              </h2>
              <p className="mt-5 text-base leading-[1.7] text-cream/75 sm:text-lg">
                Browse our full footwear collection crafted for comfort,
                versatility, and everyday confidence.
              </p>
              <motion.button
                type="button"
                onClick={() => onNavigate('/shop')}
                whileHover={reduce ? undefined : { y: -2 }}
                whileTap={reduce ? undefined : { scale: 0.97 }}
                className="group mt-8 inline-flex items-center gap-2.5 rounded-full bg-cream px-8 py-4 text-sm font-semibold text-ink transition-colors duration-300 hover:bg-tan hover:text-cream"
              >
                Explore Our Collection
                <ArrowRight
                  className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                  strokeWidth={2}
                />
              </motion.button>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
}
