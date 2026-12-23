import { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { SERVICES } from '@/data/content';
import { fetchProducts, type Product, type ProductCategory } from '@/lib/api';
import { getProductPath } from '@/lib/productImages';
import { EASE } from '@/utils/motion';

const SERVICE_BY_ID = Object.fromEntries(SERVICES.map((s) => [s.id, s])) as Record<
  string,
  (typeof SERVICES)[number]
>;

const SILHOUETTES = [
  { id: 'sneakers', label: 'Sneakers', service: SERVICE_BY_ID.sneakers, categories: ['Sneakers'] as ProductCategory[] },
  { id: 'sports', label: 'Running', service: SERVICE_BY_ID.sports, categories: ['Sports Shoes'] as ProductCategory[] },
  { id: 'casual', label: 'Casual', service: SERVICE_BY_ID.casual, categories: ['Sneakers'] as ProductCategory[] },
  { id: 'formal', label: 'Formal', service: SERVICE_BY_ID.formal, categories: ['Formal Shoes'] as ProductCategory[] },
  { id: 'heels', label: 'Heels', service: SERVICE_BY_ID.heels, categories: ['Heels'] as ProductCategory[] },
  { id: 'flats', label: 'Flats & Sandals', service: SERVICE_BY_ID.flats, categories: ['Flats', 'Sandals'] as ProductCategory[] },
];

interface ServicesProps {
  onNavigate: (path: string) => void;
}

export default function Services({ onNavigate }: ServicesProps) {
  const reduce = useReducedMotion();
  const [categoryProducts, setCategoryProducts] = useState<Record<string, Product>>({});

  useEffect(() => {
    let active = true;
    fetchProducts({ sort: 'newest' })
      .then(({ products }) => {
        if (!active) return;
        const matches: Record<string, Product> = {};
        SILHOUETTES.forEach((item) => {
          const product = products.find(
            (candidate) =>
              candidate.is_active &&
              item.categories.includes(candidate.category)
          );
          if (product) matches[item.id] = product;
        });
        setCategoryProducts(matches);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  return (
    <section id="services" className="bg-[#f4f8fa] py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[1800px] px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <motion.div
          initial={reduce ? { opacity: 1 } : { opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-60px' }}
          transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
          className="flex flex-col items-center gap-4 text-center"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#3b5d62]">
              What We Offer
            </p>
            <h2 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[#0b2e33] sm:text-4xl">
              Shop by Silhouette
            </h2>
          </div>

          <p className="mx-auto max-w-sm text-sm leading-relaxed text-[#4f6d72]">
            Six curated categories covering everyday sneakers, active trainers,
            tailored formals, heels, and flats.
          </p>
        </motion.div>

        {/* Balanced 6-Card Grid: 2 cols mobile, 3 cols tablet & desktop (2 rows) */}
        <div className="mt-8 grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3 lg:gap-7">
          {SILHOUETTES.map((item, index) => {
            const product = categoryProducts[item.id];
            const productPath = product ? getProductPath(product) : '/shop';
            return (
            <motion.a
              key={item.id}
              href={productPath}
              onClick={(event) => {
                event.preventDefault();
                onNavigate(productPath);
              }}
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{
                duration: reduce ? 0 : 0.4,
                delay: reduce ? 0 : index * 0.05,
                ease: EASE,
              }}
              whileHover={reduce ? undefined : { y: -4 }}
              className="group flex min-w-0 flex-col rounded-[20px] border border-[#d6e4e8] bg-white p-3 transition-all duration-200 hover:border-[#0b2e33] hover:shadow-[0_12px_28px_rgba(11,46,51,0.08)] sm:p-4"
              aria-label={item.label}
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-[#eef3f5]">
                <img
                  src={item.service.image}
                  alt={item.service.alt}
                  loading={index < 3 ? 'eager' : 'lazy'}
                  className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>

              <div className="mt-3.5 flex min-h-8 items-center justify-center px-1 pb-0.5">
                <span className="truncate text-base font-semibold text-[#0b2e33] sm:text-lg">
                  {item.label}
                </span>
              </div>
            </motion.a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
