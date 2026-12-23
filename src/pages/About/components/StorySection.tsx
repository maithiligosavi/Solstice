import { motion, useReducedMotion } from 'framer-motion';
import { ABOUT_IMAGES } from '@/data/content';

export default function StorySection() {
  const reduce = useReducedMotion();

  return (
    <section className="bg-mist-deep py-20 sm:py-28">
      <div className="container-x grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.65 }}
          className="overflow-hidden rounded-[2rem] border-4 border-white"
        >
          {/* TODO: replace with the Stitch workshop portrait when supplied. */}
          <img
            src={ABOUT_IMAGES[0].src}
            alt={ABOUT_IMAGES[0].alt}
            loading="lazy"
            className="aspect-[4/3] w-full object-cover"
          />
        </motion.div>
        <motion.div
          initial={reduce ? false : { opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 'some' }}
          transition={{ duration: 0.65, delay: 0.08 }}
        >
          <p className="eyebrow">Our Story</p>
          <h2 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-tightest text-teal-deep sm:text-5xl">
            Walking Towards Better Footwear Experiences.
          </h2>
          <p className="mt-7 text-base leading-8 text-ink-muted">
            Too often, shoppers are asked to choose between shoes that look refined
            and shoes that stay supportive after hours on their feet. Solstice was
            founded to bridge that gap—pairing clean, contemporary silhouettes with
            thoughtful ergonomics.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {[
              ['Dual-Density Support', 'Contoured footbeds built for 12-hour days.'],
              ['Hand-Lasted Fit', 'Shaped on custom lasts for natural break-in.'],
            ].map(([title, description]) => (
              <motion.div
                key={title}
                whileHover={reduce ? undefined : { y: -5 }}
                className="rounded-[1.25rem] border border-teal-deep/15 bg-mist p-5 hover:border-teal-deep/35"
              >
                <h3 className="font-semibold text-teal-deep">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-ink-muted">{description}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
