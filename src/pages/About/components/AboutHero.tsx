import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import { ABOUT_IMAGES, HERO_SLIDES } from '@/data/content';
import { EASE } from '@/utils/motion';

interface AboutHeroProps {
  onNavigate: (path: string) => void;
}

export default function AboutHero({ onNavigate }: AboutHeroProps) {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 18]);
  const imageScale = useTransform(scrollYProgress, [0, 1], [1.02, reduce ? 1.02 : 1.06]);

  return (
    <section ref={sectionRef} className="bg-mist">
      <div className="container-x grid min-h-[620px] items-center gap-12 py-16 lg:grid-cols-[0.9fr_1.1fr] lg:py-20">
        <motion.div
          initial={reduce ? false : 'hidden'}
          animate="visible"
          variants={{
            hidden: {},
            visible: { transition: { staggerChildren: 0.09 } },
          }}
          className="max-w-xl"
        >
          <motion.span
            variants={{
              hidden: { opacity: 0, y: 14 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.55, ease: EASE }}
            className="inline-flex rounded-full border border-teal-deep/20 bg-white px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-teal-deep"
          >
            About Solstice
          </motion.span>
          <motion.h1
            variants={{
              hidden: { opacity: 0, y: 18 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.65, ease: EASE }}
            className="mt-9 font-display text-5xl font-bold leading-[0.98] tracking-tightest text-teal-deep sm:text-6xl lg:text-7xl"
          >
            Every Step
            <br />
            Tells Our Story.
          </motion.h1>
          <motion.p
            variants={{
              hidden: { opacity: 0, y: 18 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.65, ease: EASE }}
            className="mt-7 max-w-lg text-base leading-8 text-ink-muted sm:text-lg"
          >
            We design modern, ergonomic footwear for the way people actually live
            and move—uniting all-day comfort, honest materials, and contemporary
            silhouettes.
          </motion.p>
          <motion.div
            variants={{
              hidden: { opacity: 0, y: 14 },
              visible: { opacity: 1, y: 0 },
            }}
            transition={{ duration: 0.55, ease: EASE }}
            className="mt-9 flex flex-wrap gap-4"
          >
            <motion.button
              type="button"
              onClick={() => onNavigate('/shop')}
              whileHover={reduce ? undefined : { y: -2 }}
              whileTap={reduce ? undefined : { scale: 0.97 }}
              className="group inline-flex items-center gap-3 rounded-full bg-teal-deep px-7 py-4 text-sm font-semibold text-white"
            >
              Explore Collection
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
            </motion.button>
            <motion.button
              type="button"
              onClick={() =>
                document.getElementById('our-craft')?.scrollIntoView({
                  behavior: reduce ? 'auto' : 'smooth',
                })
              }
              whileHover={reduce ? undefined : { y: -2 }}
              whileTap={reduce ? undefined : { scale: 0.97 }}
              className="rounded-full border border-teal-deep/25 bg-mist px-7 py-4 text-sm font-semibold text-teal-deep"
            >
              Our Craft
            </motion.button>
          </motion.div>
        </motion.div>

        <motion.div
          initial={reduce ? false : { opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.75, delay: 0.1, ease: EASE }}
          className="relative min-h-[430px] lg:min-h-[520px]"
        >
          {/* TODO: replace these existing repository images with the Stitch hero assets when supplied. */}
          <motion.div
            style={reduce ? undefined : { y: imageY, scale: imageScale }}
            className="absolute inset-y-0 right-0 w-[82%] overflow-hidden rounded-[2rem]"
          >
            <img
              src={HERO_SLIDES[2].image}
              alt={HERO_SLIDES[2].alt}
              className="h-full w-full object-cover"
            />
          </motion.div>
          <div className="absolute bottom-0 left-0 w-[46%] overflow-hidden rounded-[1.5rem] border-4 border-mist bg-mist shadow-xl">
            <img
              src={ABOUT_IMAGES[1].src}
              alt={ABOUT_IMAGES[1].alt}
              className="aspect-[4/3] w-full object-cover"
            />
          </div>
          <span className="absolute right-[58%] top-7 rounded-full bg-white px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-teal-deep shadow-sm">
            Crafted with intent
          </span>
        </motion.div>
      </div>
    </section>
  );
}
