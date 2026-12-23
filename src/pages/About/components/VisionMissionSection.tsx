import { motion, useReducedMotion } from 'framer-motion';
import { Check, Compass, Target } from 'lucide-react';
import { SHOWCASE_SLIDES } from '@/data/content';

const MISSION_PILLARS = [
  'Providing comfortable footwear engineered for everyday movement and long wear.',
  'Maintaining consistent quality standards across materials, stitching, and finishing.',
  'Offering versatile designs suited to casual, active, and formal settings.',
  'Building lasting customer relationships rooted in responsive service and trust.',
];

export default function VisionMissionSection() {
  const reduce = useReducedMotion();

  return (
    <section className="bg-mist py-20 sm:py-28">
      <div className="container-x grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <motion.article
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.65 }}
          whileHover={reduce ? undefined : { y: -4 }}
          className="rounded-[2rem] bg-teal-deep p-8 text-white sm:p-12"
        >
          <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white/10 text-aqua">
            <Compass className="h-5 w-5" />
          </span>
          <p className="mt-8 text-xs font-semibold uppercase tracking-[0.22em] text-aqua">Our vision</p>
          <h2 className="mt-4 font-display text-4xl font-bold leading-[1.08]">Where We Aspire to Go.</h2>
          <p className="mt-6 leading-8 text-mist/75">
            We aspire to be a trusted footwear destination known for dependable
            quality, lasting comfort, and a personal shopping experience.
          </p>
          {/* TODO: replace with the Stitch formal-shoe vision image when supplied. */}
          <img
            src={SHOWCASE_SLIDES[0].image}
            alt={SHOWCASE_SLIDES[0].alt}
            loading="lazy"
            className="mt-8 aspect-[16/10] w-full rounded-[1.25rem] object-cover"
          />
        </motion.article>

        <motion.article
          initial={reduce ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.65, delay: 0.08 }}
          whileHover={reduce ? undefined : { y: -4 }}
          className="rounded-[2rem] border border-teal-deep/15 bg-mist-deep p-8 hover:border-teal-deep/35 sm:p-12"
        >
          <div className="flex items-center gap-4">
            <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-teal-deep">
              <Target className="h-5 w-5" />
            </span>
            <p className="eyebrow">Our mission</p>
          </div>
          <h2 className="mt-7 font-display text-4xl font-bold leading-[1.08] text-teal-deep sm:text-5xl">
            Every Step, Made Better.
          </h2>
          <p className="mt-6 leading-8 text-ink-muted">
            Our mission is to craft thoughtfully designed footwear that meets
            modern needs—uniting dependable comfort, contemporary design, and
            attentive service.
          </p>
          <ul className="mt-8 space-y-5">
            {MISSION_PILLARS.map((item) => (
              <li key={item} className="flex gap-4 text-base leading-7 text-ink-muted">
                <Check className="mt-1 h-5 w-5 shrink-0 text-terracotta" />
                {item}
              </li>
            ))}
          </ul>
          <p className="mt-10 border-t border-teal-deep/15 pt-7 text-xs font-semibold uppercase tracking-[0.18em] text-teal-deep">
            Step into comfort. Walk with confidence.
          </p>
        </motion.article>
      </div>
    </section>
  );
}
