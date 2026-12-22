import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';
import type { Variants } from 'framer-motion';
import { fadeUp } from '@/utils/motion';

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
  variants?: Variants;
}

export default function Reveal({
  children,
  delay = 0,
  className,
  variants,
}: RevealProps) {
  const reduce = useReducedMotion();

  if (reduce) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      variants={variants ?? fadeUp(delay)}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: '-80px' }}
    >
      {children}
    </motion.div>
  );
}
