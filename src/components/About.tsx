import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, Sparkles } from 'lucide-react';
import Reveal from '@/components/Reveal';
import SectionHeading from '@/components/SectionHeading';
import { ABOUT_IMAGES, BRAND_NAME } from '@/data/content';
import { slideFrom, staggerParent, fadeUp } from '@/utils/motion';

export default function About() {
  const reduce = useReducedMotion();

  return (
    <section id="about" className="relative overflow-hidden py-24 sm:py-32">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-24 top-24 hidden h-72 w-72 rounded-full bg-tan/10 blur-3xl lg:block"
      />
      <div className="container-x grid items-center gap-14 lg:grid-cols-2 lg:gap-20">
        <motion.div
          variants={reduce ? undefined : slideFrom(-48)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
          className="relative"
        >
          <div className="overflow-hidden rounded-3xl">
            <motion.img
              src={ABOUT_IMAGES[0].src}
              alt={ABOUT_IMAGES[0].alt}
              loading="lazy"
              className="aspect-[4/5] w-full object-cover sm:aspect-[5/5]"
              initial={reduce ? false : { scale: 1.12 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.6, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>

          <div className="absolute -bottom-8 -right-4 hidden w-44 overflow-hidden rounded-2xl border-4 border-cream shadow-xl sm:block lg:-right-8 lg:w-56">
            <img
              src={ABOUT_IMAGES[1].src}
              alt={ABOUT_IMAGES[1].alt}
              loading="lazy"
              className="aspect-square w-full object-cover"
            />
          </div>

          <div className="absolute -left-4 top-8 hidden rounded-2xl bg-ink px-5 py-4 shadow-lg lg:block">
            <p className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-mega text-tan-light">
              <Sparkles className="h-3.5 w-3.5" strokeWidth={1.8} />
              Crafted with intent
            </p>
          </div>
        </motion.div>

        <motion.div
          variants={reduce ? undefined : slideFrom(48)}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-80px' }}
        >
          <SectionHeading
            eyebrow={`About ${BRAND_NAME}`}
            title="WALKING TOWARDS BETTER FOOTWEAR EXPERIENCES."
          />

          <div className="mt-7 space-y-5 text-base leading-[1.75] text-ink-muted">
            <Reveal delay={0.1}>
              <p>
                At {BRAND_NAME}, we believe that the right footwear makes every
                journey better. Our focus is on providing shoes that combine
                contemporary designs, comfortable fits, and dependable quality.
              </p>
            </Reveal>
            <Reveal delay={0.18}>
              <p>
                We understand that every individual has different footwear
                needs. That's why we focus on offering a range of footwear
                options suited to different occasions, lifestyles, and
                preferences.
              </p>
            </Reveal>
            <Reveal delay={0.26}>
              <p>
                From everyday casual wear to performance-inspired footwear, our
                aim is to make choosing the right shoes a simple and satisfying
                experience.
              </p>
            </Reveal>
          </div>

          <motion.div
            variants={reduce ? undefined : staggerParent(0.14, 0.2)}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: '-60px' }}
            className="mt-10 grid gap-5 sm:grid-cols-2"
          >
            {[
              {
                label: 'Our Vision',
                text: 'To become a trusted footwear brand known for quality, comfort, and customer satisfaction.',
              },
              {
                label: 'Our Mission',
                text: 'To provide thoughtfully designed footwear that meets the changing needs of modern consumers.',
              },
            ].map((card) => (
              <motion.div
                key={card.label}
                variants={fadeUp()}
                whileHover={reduce ? undefined : { y: -6 }}
                transition={{ duration: 0.3 }}
                className="group rounded-2xl border border-black/5 bg-cream-deep/70 p-6 shadow-sm transition-shadow duration-300 hover:shadow-lg"
              >
                <p className="font-display text-sm font-bold uppercase tracking-[0.18em] text-tan">
                  {card.label}
                </p>
                <p className="mt-3 text-sm leading-[1.7] text-ink-soft">
                  {card.text}
                </p>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>

      <Reveal className="container-x mt-20 flex justify-center lg:mt-24" delay={0.1}>
        <a
          href="#services"
          className="group flex flex-col items-center gap-2 text-[11px] font-semibold uppercase tracking-mega text-ink-muted transition-colors hover:text-tan"
          aria-label="Scroll to services"
        >
          Discover more
          <ArrowDown
            className="h-4 w-4 animate-bounce transition-transform duration-300 group-hover:translate-y-0.5"
            strokeWidth={1.8}
          />
        </a>
      </Reveal>
    </section>
  );
}
