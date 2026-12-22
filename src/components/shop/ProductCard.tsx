import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Heart, Loader2, ShoppingBag } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import type { Product, ProductCategory } from '@/lib/api';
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
  isWishlisted: boolean;
  onToggleWishlist: (product: Product) => void;
  onNavigate: (
    path: string,
    hash?: string,
    notice?: string,
    options?: { replace?: boolean; redirectTo?: string }
  ) => void;
}

const CATEGORY_SWATCHES: Record<ProductCategory, string[]> = {
  Sneakers: ['#ece8df', '#0b2e33'],
  'Sports Shoes': ['#9e1b24', '#3b5d62'],
  Sandals: ['#c6986d', '#4a3525'],
  Flats: ['#8e857a', '#0b2e33'],
  Heels: ['#22252a'],
  'Formal Shoes': ['#8f552b', '#1b2024'],
};

function getDefaultSize(sizes: string[]): string {
  if (!sizes || sizes.length === 0) return '';
  const middleIdx = Math.floor(sizes.length / 2);
  return sizes[middleIdx] ?? sizes[0];
}

export default function ProductCard({
  product,
  index,
  isWishlisted,
  onToggleWishlist,
  onNavigate,
}: ProductCardProps) {
  const reduce = useReducedMotion();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();

  const [selectedSize, setSelectedSize] = useState<string>(() =>
    getDefaultSize(product.sizes)
  );
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const isOutOfStock = product.stock_quantity <= 0;
  const discountPercent = calculateDiscountPercent(
    product.price,
    product.original_price
  );
  const imageSrc = resolveProductImage(product.image);
  const productPath = getProductPath(product);
  const swatches = CATEGORY_SWATCHES[product.category] ?? ['#0b2e33'];

  const handleOpenDetails = (e?: React.MouseEvent) => {
    e?.preventDefault();
    onNavigate(productPath);
  };

  const handleAddToCart = async () => {
    if (isOutOfStock || isAdding) return;

    if (!isAuthenticated) {
      onNavigate(
        '/login',
        undefined,
        'Please sign in to add items to your cart.',
        { redirectTo: '/shop' }
      );
      return;
    }

    const sizeToUse =
      selectedSize || (product.sizes.length > 0 ? product.sizes[0] : 'Standard');

    setIsAdding(true);
    const ok = await addToCart(product.id, sizeToUse, 1);
    setIsAdding(false);

    if (ok) {
      setJustAdded(true);
      window.setTimeout(() => setJustAdded(false), 1300);
    }
  };

  return (
    <motion.article
      initial={reduce ? { opacity: 1 } : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduce ? 0 : 0.4,
        delay: reduce ? 0 : Math.min(index * 0.04, 0.3),
        ease: EASE,
      }}
      className="group flex flex-col rounded-[20px] border border-[#d6e4e8] bg-white p-3 transition-all duration-200 hover:border-[#0b2e33] hover:shadow-[0_14px_34px_rgba(11,46,51,0.08)] focus-within:border-[#0b2e33] sm:p-3.5"
    >
      {/* Image + Floating Overlays */}
      <div className="relative aspect-[4/4.35] w-full overflow-hidden rounded-xl bg-[#eef3f5]">
        <a
          href={productPath}
          onClick={handleOpenDetails}
          aria-label={`View details for ${product.name}`}
          className="block h-full w-full"
        >
          <img
            src={imageSrc}
            alt={product.name}
            loading="lazy"
            className={`h-full w-full object-cover transition-transform duration-500 ease-out ${
              isOutOfStock
                ? 'opacity-70 grayscale-[25%]'
                : 'group-hover:scale-[1.03]'
            }`}
          />
        </a>

        {/* Discount or Out of Stock Badge */}
        {isOutOfStock ? (
          <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-[#c81e1e] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white shadow-sm">
            Out of Stock
          </span>
        ) : (
          discountPercent > 0 && (
            <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-[#0b2e33] shadow-sm backdrop-blur-sm">
              -{discountPercent}%
            </span>
          )
        )}

        {/* Wishlist Toggle Button */}
        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onToggleWishlist(product);
          }}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          aria-pressed={isWishlisted}
          className="absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 text-[#0b2e33] shadow-sm backdrop-blur-sm transition-transform duration-200 hover:scale-105 focus:outline-none focus:ring-2 focus:ring-[#0b2e33]/30"
        >
          <Heart
            className={`h-4 w-4 transition-colors ${
              isWishlisted ? 'fill-[#c81e1e] text-[#c81e1e]' : 'text-[#0b2e33]'
            }`}
            strokeWidth={1.9}
          />
        </button>

        {/* Quick Size Selector Overlay */}
        {product.sizes.length > 0 && !isOutOfStock && (
          <div className="pointer-events-none absolute inset-x-2.5 bottom-2.5 translate-y-1.5 rounded-xl border border-black/[0.06] bg-white/95 p-2.5 opacity-0 shadow-lg backdrop-blur-md transition-all duration-200 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#4f6d72]">
                Quick Size
              </span>
              <span className="text-[11px] font-bold text-[#0b2e33]">
                {selectedSize}
              </span>
            </div>
            <div className="mt-1.5 flex flex-wrap gap-1.5">
              {product.sizes.map((size) => {
                const isSelected = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedSize(size);
                    }}
                    className={`rounded-md border px-2 py-1 text-[11px] font-semibold transition-colors ${
                      isSelected
                        ? 'border-[#0b2e33] bg-[#0b2e33] text-white'
                        : 'border-[#d5e2e6] bg-white text-[#0b2e33] hover:border-[#0b2e33]'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="mt-3 flex flex-1 flex-col">
        {/* Category + Swatches */}
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#3b5d62]">
            {product.category}
          </span>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {swatches.map((hex, i) => (
              <span
                key={`${hex}-${i}`}
                className={`h-3 w-3 rounded-full border border-black/15 ${
                  i === 0 ? 'ring-1 ring-[#0b2e33] ring-offset-1' : ''
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>

        {/* Title */}
        <h3 className="mt-1 line-clamp-1 font-display text-[15px] font-bold tracking-tight text-[#0b2e33] sm:text-base">
          <a
            href={productPath}
            onClick={handleOpenDetails}
            className="transition-colors hover:text-[#006d77]"
          >
            {product.name}
          </a>
        </h3>

        {/* Description */}
        <p className="mt-1 line-clamp-2 min-h-[2.25rem] text-xs leading-relaxed text-[#4f6d72]">
          {product.description}
        </p>

        {/* Mobile Quick Size Pills (visible on touch/small screens where hover overlay isn't practical) */}
        {product.sizes.length > 0 && !isOutOfStock && (
          <div className="mt-2.5 flex flex-wrap gap-1 sm:hidden">
            {product.sizes.map((size) => {
              const isSelected = selectedSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  onClick={() => setSelectedSize(size)}
                  className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                    isSelected
                      ? 'border-[#0b2e33] bg-[#0b2e33] text-white'
                      : 'border-[#d5e2e6] bg-white text-[#0b2e33]'
                  }`}
                >
                  {size}
                </button>
              );
            })}
          </div>
        )}

        {/* Price + Shipping Row */}
        <div className="mt-auto flex items-baseline justify-between gap-2 pt-3">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="font-display text-[15px] font-bold text-[#0b2e33] sm:text-base">
              {formatINR(product.price)}
            </span>
            {product.original_price && product.original_price > product.price && (
              <span className="text-xs text-[#6c868a] line-through">
                {formatINR(product.original_price)}
              </span>
            )}
          </div>

          {isOutOfStock ? (
            <span className="shrink-0 text-[11px] font-semibold text-[#b94a48]">
              Restocking soon
            </span>
          ) : (
            <span className="shrink-0 text-[11px] font-medium text-[#3b5d62]">
              Ships in 24h
            </span>
          )}
        </div>

        {/* Add to Bag CTA */}
        <div className="mt-3">
          <motion.button
            type="button"
            disabled={isOutOfStock || isAdding}
            onClick={() => void handleAddToCart()}
            whileTap={reduce || isOutOfStock ? undefined : { scale: 0.98 }}
            className={`flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-xs font-semibold tracking-wide transition-colors duration-200 ${
              isOutOfStock
                ? 'cursor-not-allowed bg-[#eef3f5] text-[#8da1a6]'
                : justAdded
                  ? 'bg-emerald-600 text-white'
                  : 'bg-[#0b2e33] text-white hover:bg-[#006d77]'
            }`}
          >
            {isAdding ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Adding...</span>
              </>
            ) : justAdded ? (
              <>
                <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                <span>Added to Bag</span>
              </>
            ) : isOutOfStock ? (
              <span>Unavailable</span>
            ) : (
              <>
                <ShoppingBag className="h-3.5 w-3.5" strokeWidth={2} />
                <span>
                  {selectedSize ? `Add to Bag • ${selectedSize}` : 'Add to Bag'}
                </span>
              </>
            )}
          </motion.button>
        </div>
      </div>
    </motion.article>
  );
}
