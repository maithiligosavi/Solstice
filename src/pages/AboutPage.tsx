import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Feather,
  HeartHandshake,
  Scale,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';
import Reveal from '@/components/Reveal';
import SectionHeading from '@/components/SectionHeading';
import { ABOUT_IMAGES, BRAND_NAME, HERO_SLIDES, SHOWCASE_SLIDES } from '@/data/content';
import { EASE, fadeUp, slideFrom, staggerParent } from '@/utils/motion';

interface AboutPageProps {
  onNavigate: (path: string) => void;
}

const CORE_VALUES = [
  {
    title: 'Comfort First.',
    description:
      'Every pair begins with how it feels on foot — prioritizing supportive fits, cushioned insoles, and natural movement throughout the day.',
    icon: Feather,
  },
  {
    title: 'Quality & Reliability.',
    description:
      'We focus on dependable materials, careful finishing, and consistent construction so every pair holds up to regular wear.',
    icon: ShieldCheck,
  },
  {
    title: 'Innovation & Design.',
    description:
      'Contemporary silhouettes and versatile colourways thoughtfully balanced so your footwear feels current across seasons.',
    icon: Sparkles,
  },
  {
    title: 'Customer Satisfaction.',
    description:
      'From browsing to post-purchase support, we aim to make choosing the right footwear straightforward, responsive, and rewarding.',
    icon: HeartHandshake,
  },
  {
    title: 'Trust & Transparency.',
    description:
      'Clear product information, honest communication, and dependable service form the foundation of every customer relationship.',
    icon: Scale,
  },
  {
    title: 'Continuous Improvement.',
    description:
      'We listen closely to customer feedback and evolving lifestyle needs to keep refining our range and shopping experience.',
    icon: TrendingUp,
  },
] as const;

const MISSION_PILLARS = [
  'Providing comfortable footwear engineered for everyday movement and long wear.',
  'Maintaining consistent quality standards across materials, stitching, and finishing.',
  'Offering modern, versatile designs suited to casual, active, and formal settings.',
  'Creating a convenient, intuitive shopping experience from discovery to checkout.',
  'Building long-term customer relationships rooted in responsive service and trust.',
];

export default function AboutPage({ onNavigate }: AboutPageProps) {
  const reduce = useReducedMotion();

  return (
    <div className="bg-cream pt-16 sm:pt-[76px]">
      <div className="border-b border-black/5 bg-cream/95 py-3.5 backdrop-blur-sm">
        <div className="container-x">
          <Breadcrumb
            items={[{ label: 'Home', path: '/' }, { label: 'About Us' }]}
            onNavigate={onNavigate}
            className="mb-0"
          />
        </div>
      </div>

      {/* Section 1: Hero Section */}
      <section className="relative flex min-h-[62vh] items-center overflow-hidden bg-ink py-20 sm:min-h-[68vh] sm:py-28">
        <motion.img
          src={HERO_SLIDES[0].image}
          alt={HERO_SLIDES[0].alt}
          initial={reduce ? false : { scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.4, ease: EASE }}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/60 to-ink/30"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-ink/60 to-transparent"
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
              About {BRAND_NAME}
            </motion.p>
            <motion.h1
              variants={fadeUp(0, 28)}
              className="mt-4 font-display text-4xl font-bold leading-[1.06] tracking-tightest text-cream sm:text-5xl lg:text-7xl"
            >
              Every Step Tells Our Story.
            </motion.h1>
            <motion.p
              variants={fadeUp(0, 24)}
              className="mt-6 max-w-2xl text-base leading-[1.7] text-cream/85 sm:text-lg"
            >
              Discover our passion for creating footwear that brings together
              comfort, quality and contemporary style.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Section 2: Our Story */}
      <section className="relative overflow-hidden py-20 sm:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-20 hidden h-72 w-72 rounded-full bg-tan/10 blur-3xl lg:block"
        />
        <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
          <motion.div
            variants={reduce ? undefined : slideFrom(-40)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
            className="relative"
          >
            <div className="overflow-hidden rounded-3xl shadow-lg">
              <motion.img
                src={ABOUT_IMAGES[0].src}
                alt={ABOUT_IMAGES[0].alt}
                loading="lazy"
                whileHover={reduce ? undefined : { scale: 1.04 }}
                transition={{ duration: 0.7, ease: EASE }}
                className="aspect-[4/5] w-full object-cover"
              />
            </div>

            <div className="absolute -bottom-6 -right-3 hidden w-44 overflow-hidden rounded-2xl border-4 border-cream shadow-xl sm:block lg:-right-8 lg:w-52">
              <img
                src={ABOUT_IMAGES[1].src}
                alt={ABOUT_IMAGES[1].alt}
                loading="lazy"
                className="aspect-square w-full object-cover"
              />
            </div>

            <div className="absolute -left-3 top-8 hidden rounded-2xl bg-ink px-5 py-3.5 shadow-lg lg:block">
              <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-mega text-tan-light">
                <Sparkles className="h-3.5 w-3.5" strokeWidth={1.8} />
                Crafted with intent
              </p>
            </div>
          </motion.div>

          <motion.div
            variants={reduce ? undefined : slideFrom(40)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-80px' }}
          >
            <SectionHeading
              eyebrow="Our Story"
              title="Walking Towards Better Footwear Experiences."
            />

            <div className="mt-7 space-y-5 text-base leading-[1.78] text-ink-muted">
              <Reveal delay={0.08}>
                <p>
                  {BRAND_NAME} exists with a clear purpose: to make well-crafted,
                  comfortable footwear accessible for the way people actually live
                  and move. Too often, shoppers are asked to choose between shoes
                  that look refined and shoes that feel supportive after hours on
                  their feet. We set out to bridge that gap.
                </p>
              </Reveal>
              <Reveal delay={0.14}>
                <p>
                  Comfortable footwear shapes how you move through your day —
                  from morning commutes and long work hours to weekend walks and
                  evening gatherings. By pairing thoughtful ergonomics with clean,
                  contemporary silhouettes, every pair is designed to deliver both
                  style and everyday functionality.
                </p>
              </Reveal>
              <Reveal delay={0.2}>
                <p>
                  Because no two lifestyles are identical, our collection spans
                  relaxed casuals, active trainers, modern sneakers, formal
                  classics, heels, and effortless flats. At every step, our
                  commitment to customer satisfaction guides how we curate,
                  present, and support each pair we offer.
                </p>
              </Reveal>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Section 3: Our Vision & Section 4: Our Mission */}
      <section className="bg-cream-deep/60 py-20 sm:py-28">
        <div className="container-x grid gap-8 lg:grid-cols-12 lg:items-stretch">
          {/* Vision Visual Card */}
          <Reveal className="lg:col-span-5">
            <motion.div
              whileHover={reduce ? undefined : { y: -4 }}
              transition={{ duration: 0.35, ease: EASE }}
              className="relative flex h-full flex-col justify-between overflow-hidden rounded-3xl bg-ink p-8 text-cream shadow-lg sm:p-10"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-16 -top-16 h-52 w-52 rounded-full bg-tan/15 blur-3xl"
              />
              <div className="relative z-10">
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-tan/20 text-tan-light ring-1 ring-tan/30">
                  <Compass className="h-6 w-6" strokeWidth={1.8} />
                </span>
                <p className="mt-6 text-[11px] font-semibold uppercase tracking-mega text-tan-light">
                  Our Vision
                </p>
                <h2 className="mt-3 font-display text-3xl font-bold leading-[1.12] tracking-tightest text-cream sm:text-4xl">
                  Where We Aspire to Go.
                </h2>
                <p className="mt-5 text-base leading-[1.78] text-cream/80">
                  We aspire to become a trusted footwear destination known for
                  dependable quality, lasting comfort, and a customer experience
                  that feels personal and effortless. Looking ahead, our focus
                  remains on thoughtful curation, consistent standards, and
                  earning long-term confidence with every pair we deliver.
                </p>
              </div>

              <div className="relative z-10 mt-8 overflow-hidden rounded-2xl border border-cream/10">
                <img
                  src={SHOWCASE_SLIDES[0].image}
                  alt={SHOWCASE_SLIDES[0].alt}
                  loading="lazy"
                  className="h-44 w-full object-cover transition-transform duration-700 hover:scale-105"
                />
              </div>
            </motion.div>
          </Reveal>

          {/* Mission Card */}
          <Reveal delay={0.1} className="lg:col-span-7">
            <div className="flex h-full flex-col justify-between rounded-3xl border border-black/5 bg-white/80 p-8 shadow-sm sm:p-10">
              <div>
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-cream-deep text-tan-dark">
                    <Target className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <p className="eyebrow">Our Mission</p>
                </div>
                <h2 className="mt-4 font-display text-3xl font-bold leading-[1.12] tracking-tightest text-ink sm:text-4xl">
                  Every Step, Made Better.
                </h2>
                <p className="mt-4 text-base leading-[1.75] text-ink-muted">
                  Our mission is to provide thoughtfully designed footwear that
                  meets the evolving needs of modern consumers — uniting
                  dependable comfort, contemporary design, and attentive service.
                </p>

                <ul className="mt-7 space-y-3.5">
                  {MISSION_PILLARS.map((item) => (
                    <li key={item} className="flex items-start gap-3">
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-tan"
                        strokeWidth={1.9}
                      />
                      <span className="text-sm leading-[1.65] text-ink-soft sm:text-[15px]">
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-8 border-t border-black/5 pt-6">
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-tan-dark">
                  Step into comfort. Walk with confidence.
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Section 5: Our Core Values */}
      <section className="py-20 sm:py-28">
        <div className="container-x">
          <SectionHeading
            eyebrow="Our Core Values"
            title="The Principles That Guide Every Pair."
            description="Six core commitments shape how we select materials, design silhouettes, and serve every customer."
            align="center"
          />

          <motion.div
            variants={reduce ? undefined : staggerParent(0.08)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {CORE_VALUES.map((value) => {
              const Icon = value.icon;
              return (
                <motion.article
                  key={value.title}
                  variants={fadeUp(0, 24)}
                  whileHover={reduce ? undefined : { y: -6 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="group rounded-3xl border border-black/5 bg-white/75 p-7 shadow-sm transition-shadow duration-300 hover:border-tan/30 hover:shadow-xl sm:p-8"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-ink text-tan-light transition-transform duration-300 group-hover:scale-105 group-hover:bg-tan group-hover:text-cream">
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-ink">
                    {value.title}
                  </h3>
                  <p className="mt-3 text-sm leading-[1.7] text-ink-muted">
                    {value.description}
                  </p>
                </motion.article>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Section 6: Closing CTA */}
      <section className="bg-ink py-20 text-cream sm:py-24">
        <div className="container-x">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[11px] font-semibold uppercase tracking-mega text-tan-light">
                Explore {BRAND_NAME}
              </p>
              <h2 className="mt-4 font-display text-3xl font-bold leading-[1.1] tracking-tightest text-cream sm:text-5xl">
                Find Your Perfect Pair.
              </h2>
              <p className="mt-5 text-base leading-[1.7] text-cream/75 sm:text-lg">
                Explore footwear designed to complement your everyday journey.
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
