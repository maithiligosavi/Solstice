import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Loader2, ShoppingBag } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import type { Product } from '@/lib/api';
import {
  calculateDiscountPercent,
  formatINR,
  getProductPath,
  resolveProductImage,
} from '@/lib/productImages';
import { EASE } from '@/utils/motion';

interface ProductCardProps {
  product: Product;
  index: number;
  onNavigate: (path: string) => void;
}

export default function ProductCard({
  product,
  index,
  onNavigate,
}: ProductCardProps) {
  const reduce = useReducedMotion();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [selectedSize, setSelectedSize] = useState<string>('');
  const [sizeError, setSizeError] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const isOutOfStock = product.stock_quantity <= 0;
  const discountPercent = calculateDiscountPercent(
    product.price,
    product.original_price
  );
  const imageSrc = resolveProductImage(product.image);
  const productPath = getProductPath(product);

  const handleOpenDetails = (e?: React.MouseEvent) => {
    e?.preventDefault();
    onNavigate(productPath);
  };

  const handleSelectSize = (size: string) => {
    setSelectedSize(size);
    setSizeError(false);
  };

  const handleAddToCart = async () => {
    if (isOutOfStock || isAdding) return;

    if (product.sizes.length > 0 && !selectedSize) {
      setSizeError(true);
      showToast(`Please select a size for ${product.name}.`, 'info');
      return;
    }

    setIsAdding(true);
    const ok = await addToCart(product.id, selectedSize || 'Standard', 1);
    setIsAdding(false);

    if (ok) {
      setJustAdded(true);
      window.setTimeout(() => setJustAdded(false), 1300);
    }
  };

  return (
    <motion.article
      initial={reduce ? { opacity: 1 } : { opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduce ? 0 : 0.45,
        delay: reduce ? 0 : Math.min(index * 0.05, 0.35),
        ease: EASE,
      }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-black/[0.06] bg-white p-2.5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(23,23,23,0.08)] sm:rounded-3xl sm:p-3.5"
    >
      {/* Image */}
      <a
        href={productPath}
        onClick={handleOpenDetails}
        aria-label={`View details for ${product.name}`}
        className="relative block aspect-[4/5] w-full overflow-hidden rounded-xl bg-cream-deep sm:rounded-2xl"
      >
        <img
          src={imageSrc}
          alt={product.name}
          loading="lazy"
          className={`h-full w-full object-cover transition-transform duration-500 ease-out ${
            isOutOfStock
              ? 'opacity-65 grayscale-[30%]'
              : 'group-hover:scale-105'
          }`}
        />

        {/* Discount Badge */}
        {discountPercent > 0 && !isOutOfStock && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-ink px-2.5 py-1 text-[10px] font-bold tracking-wider text-cream shadow-sm sm:left-3 sm:top-3 sm:text-[11px]">
            -{discountPercent}%
          </span>
        )}

        {/* Out of Stock Badge */}
        {isOutOfStock && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-red-600 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm sm:left-3 sm:top-3 sm:text-[11px]">
            Out of Stock
          </span>
        )}

        {/* Low Stock Hint */}
        {!isOutOfStock && product.stock_quantity <= 5 && (
          <span className="absolute bottom-2.5 left-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-semibold text-tan-dark backdrop-blur-sm sm:bottom-3 sm:left-3">
            Only {product.stock_quantity} left
          </span>
        )}
      </a>

      {/* Product Info */}
      <div className="mt-3 flex flex-1 flex-col px-0.5 sm:mt-4 sm:px-1">
        <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-tan-dark">
          {product.category}
        </span>

        <h3 className="mt-1 line-clamp-1 font-display text-sm font-bold tracking-tight text-ink sm:text-base lg:text-[17px]">
          <a
            href={productPath}
            onClick={handleOpenDetails}
            className="transition-colors hover:text-tan-dark"
          >
            {product.name}
          </a>
        </h3>

        <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-ink-muted sm:text-[13px]">
          {product.description}
        </p>

        {/* Price Row */}
        <div className="mt-2.5 flex flex-wrap items-baseline gap-2 sm:mt-3">
          <span className="font-display text-base font-bold text-ink sm:text-lg">
            {formatINR(product.price)}
          </span>
          {product.original_price && product.original_price > product.price && (
            <span className="text-xs text-ink-muted line-through sm:text-sm">
              {formatINR(product.original_price)}
            </span>
          )}
        </div>

        {/* Size Selection */}
        {product.sizes.length > 0 && (
          <div className="mt-3">
            <div className="flex items-center justify-between">
              <span
                className={`text-[11px] font-medium ${
                  sizeError ? 'text-red-600' : 'text-ink-muted'
                }`}
              >
                {sizeError ? 'Select a size *' : 'Select Size'}
              </span>
              {selectedSize && (
                <span className="text-[11px] font-semibold text-ink">
                  {selectedSize}
                </span>
              )}
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {product.sizes.map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={isOutOfStock}
                    onClick={() => handleSelectSize(size)}
                    className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition-all duration-200 ${
                      isOutOfStock
                        ? 'cursor-not-allowed border-black/5 bg-cream text-ink-muted/50'
                        : isSelected
                          ? 'border-ink bg-ink text-cream shadow-sm'
                          : sizeError
                            ? 'border-red-300 bg-red-50/40 text-ink hover:border-ink'
                            : 'border-black/10 bg-cream/60 text-ink-soft hover:border-tan hover:bg-cream'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Add to Cart & View Details Actions */}
        <div className="mt-auto space-y-2 pt-3.5 sm:pt-4">
          <motion.button
            type="button"
            disabled={isOutOfStock || isAdding}
            onClick={() => void handleAddToCart()}
            whileTap={reduce || isOutOfStock ? undefined : { scale: 0.97 }}
            className={`flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold tracking-wide transition-all duration-300 sm:py-3 sm:text-[13px] ${
              isOutOfStock
                ? 'cursor-not-allowed bg-cream-deep text-ink-muted'
                : justAdded
                  ? 'bg-emerald-600 text-white'
                  : 'bg-ink text-cream hover:bg-tan'
            }`}
          >
            {isAdding ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin sm:h-4 sm:w-4" />
                <span>Adding...</span>
              </>
            ) : justAdded ? (
              <>
                <Check className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2.5} />
                <span>Added to Cart</span>
              </>
            ) : isOutOfStock ? (
              <span>Unavailable</span>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5 sm:h-4 sm:w-4" strokeWidth={2} />
                <span>Add to Cart</span>
              </>
            )}
          </motion.button>

          <a
            href={productPath}
            onClick={handleOpenDetails}
            className="flex w-full items-center justify-center gap-1.5 rounded-full border border-black/10 px-4 py-2 text-[11px] font-semibold tracking-wide text-ink-soft transition-colors duration-200 hover:border-tan hover:text-tan-dark sm:text-xs"
          >
            <span>View Details</span>
            <ArrowRight className="h-3 w-3" strokeWidth={2} />
          </a>
        </div>
      </div>
    </motion.article>
  );
}
