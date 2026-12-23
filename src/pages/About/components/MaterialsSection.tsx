import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { SHOWCASE_SLIDES } from '@/data/content';

export default function MaterialsSection() {
  const reduce = useReducedMotion();

  return (
    <section id="our-craft" className="bg-mist py-20 sm:py-28">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.65 }}
        >
          <p className="eyebrow">Materials & Philosophy</p>
          <h2 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-tightest text-teal-deep sm:text-5xl">
            Honest Materials, Designed to Move With You.
          </h2>
          <p className="mt-7 text-base leading-8 text-ink-muted">
            Because no two lifestyles are identical, our collection spans relaxed
            casuals, active trainers, modern sneakers, and formal classics. Every
            pair begins with breathable organic linings, supple full-grain leather,
            and natural rubber outsoles.
          </p>
          <motion.button
            type="button"
            whileHover={reduce ? undefined : { y: -2 }}
            whileTap={reduce ? undefined : { scale: 0.97 }}
            className="group mt-8 inline-flex items-center gap-3 font-semibold text-teal-deep"
          >
           
          </motion.button>
        </motion.div>
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.65, delay: 0.08 }}
          whileHover={reduce ? undefined : { y: -5 }}
          className="overflow-hidden rounded-[2.25rem] border border-teal-deep/20 bg-white p-3 hover:border-teal-deep/35"
        >
          {/* TODO: replace with the Stitch materials flat-lay asset when supplied. */}
          <img
            src={SHOWCASE_SLIDES[2].image}
            alt={SHOWCASE_SLIDES[2].alt}
            loading="lazy"
            className="aspect-[4/3] w-full rounded-[1.75rem] object-cover"
          />
        </motion.div>
      </div>
    </section>
  );
}
