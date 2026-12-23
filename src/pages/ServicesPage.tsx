import { motion, useReducedMotion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Briefcase,
  Building2,
  Dumbbell,
  Footprints,
  Package,
  SlidersHorizontal,
  Sparkles,
  Store,
  UserCheck,
} from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';
import Reveal from '@/components/Reveal';
import SectionHeading from '@/components/SectionHeading';
import {
  ABOUT_IMAGES,
  HERO_SLIDES,
  SERVICES,
  SHOWCASE_SLIDES,
} from '@/data/content';
import { EASE, fadeUp, slideFrom, staggerParent } from '@/utils/motion';

interface ServicesPageProps {
  onNavigate: (path: string) => void;
}

const SERVICE_SECTIONS = [
  {
    id: 'casual',
    eyebrow: '01 / Everyday Wear',
    title: 'Casual Footwear',
    short:
      'Everyday pairs designed for easy movement and all-day comfort, from laid-back weekends to daily commutes.',
    detail:
      'Our casual footwear range focuses on breathable uppers, lightweight soles, and versatile silhouettes that transition smoothly from morning errands to relaxed evening plans.',
    image: SERVICES[0].image,
    alt: SERVICES[0].alt,
    icon: Footprints,
    ctaLabel: 'Explore Collection',
    ctaPath: '/shop',
  },
  {
    id: 'sports',
    eyebrow: '02 / Active Living',
    title: 'Sports & Active Footwear',
    short:
      'Performance-driven designs with supportive fits and cushioning that keep pace with training and active days.',
    detail:
      'Built for movement, our active footwear options feature responsive cushioning, secure lacing structures, and durable outsoles suited to walking, gym sessions, and everyday fitness.',
    image: SERVICES[1].image,
    alt: SERVICES[1].alt,
    icon: Activity,
    ctaLabel: 'Explore Collection',
    ctaPath: '/shop',
  },
  {
    id: 'sneakers',
    eyebrow: '03 / Street & Lifestyle',
    title: 'Sneakers & Lifestyle Shoes',
    short:
      'Contemporary silhouettes and lifestyle edits that bring modern street style to every rotation.',
    detail:
      'Clean proportions, balanced colourways, and comfortable footbeds make our lifestyle sneakers an easy match for denim, tailored trousers, and everyday smart-casual looks.',
    image: SERVICES[2].image,
    alt: SERVICES[2].alt,
    icon: Sparkles,
    ctaLabel: 'Explore Collection',
    ctaPath: '/shop',
  },
  {
    id: 'formal',
    eyebrow: '04 / Tailored & Occasion',
    title: 'Formal Footwear',
    short:
      'Refined dress shoes and polished classics crafted for professional settings and special occasions.',
    detail:
      'Designed to pair poise with wearability, our formal range brings structured profiles and refined finishes to office wear, client meetings, and milestone events.',
    image: SERVICES[3].image,
    alt: SERVICES[3].alt,
    icon: Briefcase,
    ctaLabel: 'Explore Collection',
    ctaPath: '/shop',
  },
  {
    id: 'custom',
    eyebrow: '05 / Tailored Requests',
    title: 'Custom Footwear Solutions',
    short:
      'Customized footwear options based on customer requirements, where offered.',
    detail:
      'Have specific sizing, pairing, or tailored footwear requirements? Connect with our team to discuss available options and how we can best support your request.',
    image: ABOUT_IMAGES[1].src,
    alt: ABOUT_IMAGES[1].alt,
    icon: SlidersHorizontal,
    ctaLabel: 'Enquire Now',
    ctaPath: '/contact',
  },
  {
    id: 'wholesale',
    eyebrow: '06 / Business & Retail',
    title: 'Bulk & Wholesale Supply',
    short:
      'Bulk footwear requirements, business enquiries and wholesale support.',
    detail:
      'We assist retailers, institutional buyers, and business partners with bulk footwear enquiries — providing clear communication, category guidance, and responsive coordination.',
    image: SHOWCASE_SLIDES[5].image,
    alt: SHOWCASE_SLIDES[5].alt,
    icon: Package,
    ctaLabel: 'Enquire Now',
    ctaPath: '/contact',
  },
] as const;

const AUDIENCES = [
  {
    title: 'Everyday Customers',
    description:
      'Individuals looking for comfortable, dependable pairs suited to daily commutes, workdays, and relaxed weekends.',
    icon: UserCheck,
  },
  {
    title: 'Sports & Fitness Enthusiasts',
    description:
      'Active shoppers seeking supportive, cushioned footwear designed for regular movement and fitness routines.',
    icon: Dumbbell,
  },
  {
    title: 'Fashion & Lifestyle Shoppers',
    description:
      'Style-conscious buyers exploring contemporary sneakers, formal classics, heels, and flats for every occasion.',
    icon: Store,
  },
  {
    title: 'Retailers and Bulk Buyers',
    description:
      'Business partners and organizations looking to discuss wholesale supply and bulk footwear requirements.',
    icon: Building2,
  },
] as const;

export default function ServicesPage({ onNavigate }: ServicesPageProps) {
  const reduce = useReducedMotion();

  return (
    <div className="bg-cream pt-16 sm:pt-[76px]">
      <div className="border-b border-black/5 bg-cream/95 py-3.5 backdrop-blur-sm">
        <div className="container-x">
          <Breadcrumb
            route="/services"
            onNavigate={onNavigate}
            className="mb-0"
          />
        </div>
      </div>

      {/* Section 1: Hero Section */}
      <section className="relative flex min-h-[60vh] items-center overflow-hidden bg-ink py-20 sm:min-h-[66vh] sm:py-28">
        <motion.img
          src={HERO_SLIDES[1].image}
          alt={HERO_SLIDES[1].alt}
          initial={reduce ? false : { scale: 1.08 }}
          animate={{ scale: 1 }}
          transition={{ duration: 1.4, ease: EASE }}
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-ink/70 via-ink/35 to-ink/10"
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
              className="text-[11px] font-semibold uppercase tracking-mega text-cream [text-shadow:0_1px_8px_rgba(11,46,51,0.75)] sm:text-[13px] sm:leading-75"
            >
              Our Services &amp; Categories
            </motion.p>
            <motion.h1
              variants={fadeUp(0, 28)}
              className="mt-4 font-display text-4xl font-bold leading-[1.06] tracking-tightest text-cream [text-shadow:0_2px_14px_rgba(11,46,51,0.8)] sm:text-5xl lg:text-7xl"
            >
              Footwear for Every Occasion.
            </motion.h1>
            <motion.p
              variants={fadeUp(0, 24)}
              className="mt-6 max-w-2xl text-base font-medium leading-[1.7] text-cream/95 [text-shadow:0_1px_8px_rgba(11,46,51,0.85)] sm:text-lg"
            >
              Explore versatile footwear solutions designed to complement
              different lifestyles, preferences and everyday needs.
            </motion.p>
          </motion.div>
        </div>
      </section>

      {/* Section 2: Our Footwear Categories (Alternating Layout) */}
      <section className="py-20 sm:py-28">
        <div className="container-x">
          <SectionHeading
            eyebrow="What We Offer"
            title="Curated Categories &amp; Footwear Solutions."
            description="From everyday essentials to business supply enquiries, discover how each offering is structured around comfort and versatility."
            align="center"
          />

          <div className="mt-16 space-y-16 sm:space-y-24">
            {SERVICE_SECTIONS.map((service, index) => {
              const Icon = service.icon;
              const imageRight = index % 2 === 1;

              return (
                <div
                  key={service.id}
                  className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16"
                >
                  {/* Image Column */}
                  <motion.div
                    variants={reduce ? undefined : slideFrom(imageRight ? 36 : -36)}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: '-80px' }}
                    className={`lg:col-span-6 ${imageRight ? 'lg:order-2' : 'lg:order-1'}`}
                  >
                    <div className="group relative overflow-hidden rounded-3xl bg-ink shadow-lg">
                      <img
                        src={service.image}
                        alt={service.alt}
                        loading={index < 2 ? 'eager' : 'lazy'}
                        className="aspect-[4/3] w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/35 via-transparent to-transparent"
                      />
                    </div>
                  </motion.div>

                  {/* Content Column */}
                  <motion.div
                    variants={reduce ? undefined : slideFrom(imageRight ? -36 : 36)}
                    initial="hidden"
                    whileInView="visible"
                    viewport={{ once: true, margin: '-80px' }}
                    className={`lg:col-span-6 ${imageRight ? 'lg:order-1' : 'lg:order-2'}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-ink text-tan-light">
                        <Icon className="h-5 w-5" strokeWidth={1.8} />
                      </span>
                      <span className="eyebrow">{service.eyebrow}</span>
                    </div>

                    <h2 className="mt-5 font-display text-3xl font-bold leading-[1.12] tracking-tightest text-ink sm:text-4xl">
                      {service.title}
                    </h2>

                    <p className="mt-4 text-base font-medium leading-[1.7] text-ink-soft">
                      {service.short}
                    </p>
                    <p className="mt-3 text-sm leading-[1.75] text-ink-muted sm:text-base">
                      {service.detail}
                    </p>

                    <div className="mt-7">
                      <motion.button
                        type="button"
                        onClick={() => onNavigate(service.ctaPath)}
                        whileHover={reduce ? undefined : { y: -2 }}
                        whileTap={reduce ? undefined : { scale: 0.97 }}
                        className="group inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-sm font-semibold text-cream transition-colors duration-300 hover:bg-tan"
                      >
                        {service.ctaLabel}
                        <ArrowRight
                          className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                          strokeWidth={2}
                        />
                      </motion.button>
                    </div>
                  </motion.div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 3: Who We Serve */}
      <section className="bg-cream-deep/60 py-20 sm:py-28">
        <div className="container-x">
          <SectionHeading
            eyebrow="Who We Serve"
            title="Built for Diverse Footwear Needs."
            description="Whether you are shopping for a single everyday pair or coordinating a business enquiry, our range is designed to serve you well."
            align="center"
          />

          <motion.div
            variants={reduce ? undefined : staggerParent(0.08)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {AUDIENCES.map((item) => {
              const Icon = item.icon;
              return (
                <motion.article
                  key={item.title}
                  variants={fadeUp(0, 24)}
                  whileHover={reduce ? undefined : { y: -6 }}
                  transition={{ duration: 0.3, ease: EASE }}
                  className="group rounded-3xl border border-black/5 bg-white/80 p-7 shadow-sm transition-shadow duration-300 hover:border-tan/30 hover:shadow-xl"
                >
                  <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-cream-deep text-tan-dark transition-colors duration-300 group-hover:bg-ink group-hover:text-tan-light">
                    <Icon className="h-5 w-5" strokeWidth={1.8} />
                  </span>
                  <h3 className="mt-5 font-display text-xl font-bold tracking-tight text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-sm leading-[1.7] text-ink-muted">
                    {item.description}
                  </p>
                </motion.article>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* Section 4: Business Enquiry CTA */}
      <section className="bg-ink py-20 text-cream sm:py-24">
        <div className="container-x">
          <Reveal>
            <div className="mx-auto max-w-2xl text-center">
              <p className="text-[11px] font-semibold uppercase tracking-mega text-tan-light">
                Business &amp; Wholesale
              </p>
              <h2 className="mt-4 font-display text-3xl font-bold leading-[1.1] tracking-tightest text-cream sm:text-5xl">
                Looking for Bulk or Business Footwear Solutions?
              </h2>
              <p className="mt-5 text-base leading-[1.7] text-cream/75 sm:text-lg">
                Connect with us to discuss your footwear requirements.
              </p>
              <motion.button
                type="button"
                onClick={() => onNavigate('/contact')}
                whileHover={reduce ? undefined : { y: -2 }}
                whileTap={reduce ? undefined : { scale: 0.97 }}
                className="group mt-8 inline-flex items-center gap-2.5 rounded-full bg-cream px-8 py-4 text-sm font-semibold text-ink transition-colors duration-300 hover:bg-tan hover:text-cream"
              >
                Contact Us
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
