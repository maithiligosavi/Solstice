import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import SectionHeading from '@/components/SectionHeading';
import Reveal from '@/components/Reveal';
import { SERVICES } from '@/data/content';
import { fadeUp, staggerParent } from '@/utils/motion';

export default function Services() {
  const reduce = useReducedMotion();

  return (
    <section id="services" className="bg-cream-deep/60 py-24 sm:py-32">
      <div className="container-x">
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeading
            eyebrow="What We Offer"
            title="FOOTWEAR SOLUTIONS FOR EVERY LIFESTYLE."
            description="Six curated categories covering everyday casuals, active trainers, sneakers, formals, heels, and flats — each one built on comfort, quality, and considered design."
          />
          <Reveal delay={0.2} className="shrink-0">
            <motion.a
              href="#contact"
              whileHover={reduce ? undefined : { y: -2 }}
              whileTap={reduce ? undefined : { scale: 0.97 }}
              className="group inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3.5 text-sm font-semibold text-cream transition-colors duration-300 hover:bg-tan"
            >
              Explore Our Footwear Range
              <ArrowRight
                className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1"
                strokeWidth={2}
              />
            </motion.a>
          </Reveal>
        </div>

        <motion.div
          variants={reduce ? undefined : staggerParent(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-60px' }}
          className="mt-14 -mx-5 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 no-scrollbar sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0 lg:grid-cols-3"
        >
          {SERVICES.map((service, index) => (
            <motion.a
              key={service.id}
              href="#contact"
              variants={fadeUp(0)}
              whileHover={reduce ? undefined : { y: -8 }}
              transition={{ duration: 0.3 }}
              className="group relative flex w-[78vw] shrink-0 snap-center flex-col justify-end overflow-hidden rounded-3xl bg-ink sm:w-auto sm:aspect-[4/5]"
              aria-label={service.title}
            >
              <img
                src={service.image}
                alt={service.alt}
                loading={index < 3 ? 'eager' : 'lazy'}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent opacity-90 transition-opacity duration-500 group-hover:opacity-100"
              />
              <div
                aria-hidden
                className="absolute inset-0 bg-tan/0 transition-colors duration-500 group-hover:bg-tan/10"
              />

              <span className="absolute right-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-cream/30 bg-black/20 text-cream opacity-0 backdrop-blur-sm transition-all duration-500 group-hover:opacity-100">
                <ArrowUpRight
                  className="h-4 w-4 transition-transform duration-500 group-hover:rotate-45"
                  strokeWidth={1.8}
                />
              </span>

              <div className="relative z-10 p-6 sm:p-7">
                <p className="text-[11px] font-semibold uppercase tracking-mega text-tan-light">
                  0{index + 1}
                </p>
                <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-cream transition-transform duration-500 ease-out group-hover:-translate-y-1.5 sm:text-2xl">
                  {service.title}
                </h3>
                <p className="mt-0 max-h-0 overflow-hidden text-sm leading-[1.65] text-cream/75 opacity-0 transition-all duration-500 ease-out group-hover:mt-3 group-hover:max-h-32 group-hover:opacity-100">
                  {service.description}
                </p>
              </div>
            </motion.a>
          ))}
        </motion.div>

        <p className="mt-6 text-center text-xs uppercase tracking-[0.2em] text-ink-muted sm:hidden">
          Swipe to browse categories
        </p>
      </div>
    </section>
  );
}
