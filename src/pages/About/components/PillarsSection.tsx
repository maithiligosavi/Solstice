import { motion, useReducedMotion } from 'framer-motion';
import { Award, Footprints, Leaf, Smartphone } from 'lucide-react';

const PILLARS = [
  {
    title: 'All-Day Comfort',
    description: 'Ergonomic arch support and responsive cushioning engineered for effortless daily movement.',
    icon: Footprints,
  },
  {
    title: 'Craftsmanship',
    description: 'Reinforced stitching, clean finishing, and strict inspection across every small-batch run.',
    icon: Award,
  },
  {
    title: 'Sustainability',
    description: 'Traceable hides, organic cotton linings, and recycled natural-rubber outsoles built to last.',
    icon: Leaf,
  },
  {
    title: 'Timeless Style',
    description: 'Versatile, understated silhouettes that pair naturally with casual, active, and formal wardrobes.',
    icon: Smartphone,
  },
];

export default function PillarsSection() {
  const reduce = useReducedMotion();

  return (
    <section className="bg-mist-deep py-20 sm:py-28">
      <div className="container-x">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.6 }}
          className="grid gap-8 lg:grid-cols-[1fr_0.8fr] lg:items-end"
        >
          <div>
            <p className="eyebrow">What guides us</p>
            <h2 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-tightest text-teal-deep sm:text-5xl">
              Four Pillars of Every Pair
            </h2>
          </div>
          <p className="max-w-xl text-base leading-8 text-ink-muted lg:justify-self-end">
            Every silhouette is measured against four non-negotiable standards
            before it reaches your doorstep.
          </p>
        </motion.div>
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PILLARS.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <motion.article
                key={pillar.title}
                initial={reduce ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 'some' }}
                transition={{ duration: 0.58, delay: index * 0.07 }}
                whileHover={reduce ? undefined : { y: -6 }}
                className="min-h-[280px] rounded-[1.75rem] border border-teal-deep/15 bg-mist p-8 hover:border-teal-deep/35"
              >
                <span className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-white text-teal-deep">
                  <Icon className="h-5 w-5" strokeWidth={1.8} />
                </span>
                <h3 className="mt-8 text-2xl font-bold text-teal-deep">{pillar.title}</h3>
                <p className="mt-4 text-base leading-7 text-ink-muted">{pillar.description}</p>
              </motion.article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
