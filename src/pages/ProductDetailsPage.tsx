import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  Loader2,
  Minus,
  PackageCheck,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Tag,
} from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import {
  ApiError,
  fetchProductById,
  fetchProducts,
  type Product,
} from '@/lib/api';
import {
  calculateDiscountPercent,
  formatINR,
  getProductPath,
  resolveProductImage,
  slugifyProductName,
} from '@/lib/productImages';
import { EASE } from '@/utils/motion';

interface ProductDetailsPageProps {
  slugOrId: string;
  onNavigate: (
    path: string,
    hash?: string,
    notice?: string,
    options?: { replace?: boolean; redirectTo?: string }
  ) => void;
}

function resolveProductGallery(rawImage: string): string[] {
  const trimmed = rawImage.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith('[')) {
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed
          .map((item) => resolveProductImage(String(item)))
          .filter(Boolean);
      }
    } catch {
      // Fall back to single image
    }
  }
  return [resolveProductImage(trimmed)];
}

export default function ProductDetailsPage({
  slugOrId,
  onNavigate,
}: ProductDetailsPageProps) {
  const reduce = useReducedMotion();
  const { isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState('');
  const [sizeError, setSizeError] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const loadProduct = useCallback(async () => {
    setIsLoading(true);
    setNotFound(false);
    setError(null);
    setSelectedSize('');
    setSizeError(false);
    setQuantity(1);
    setActiveImageIndex(0);
    setJustAdded(false);

    try {
      let loadedProduct: Product | null = null;
      const idMatch = /^(\d+)(?:-.*)?$/.exec(slugOrId);

      if (idMatch) {
        const productId = Number(idMatch[1]);
        try {
          const res = await fetchProductById(productId);
          loadedProduct = res.product;
        } catch (err) {
          if (err instanceof ApiError && (err.status === 404 || err.status === 400)) {
            setNotFound(true);
            return;
          }
          throw err;
        }
      } else {
        const res = await fetchProducts();
        const targetSlug = slugOrId.toLowerCase();
        loadedProduct =
          res.products.find(
            (item) => slugifyProductName(item.name) === targetSlug
          ) ?? null;

        if (!loadedProduct) {
          setNotFound(true);
          return;
        }
      }

      setProduct(loadedProduct);

      // Fetch up to 4 related products from the same category
      try {
        const relatedRes = await fetchProducts({
          category: loadedProduct.category,
        });
        setRelatedProducts(
          relatedRes.products
            .filter((item) => item.id !== loadedProduct.id)
            .slice(0, 4)
        );
      } catch {
        setRelatedProducts([]);
      }
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to load product details right now. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [slugOrId]);

  useEffect(() => {
    void loadProduct();
  }, [loadProduct]);

  const galleryImages = useMemo(
    () => (product ? resolveProductGallery(product.image) : []),
    [product]
  );

  const mainImage = galleryImages[activeImageIndex] || galleryImages[0] || '';
  const isOutOfStock = product ? product.stock_quantity <= 0 : false;
  const discountPercent = product
    ? calculateDiscountPercent(product.price, product.original_price)
    : 0;

  const handleDecrement = () => {
    setQuantity((prev) => Math.max(1, prev - 1));
  };

  const handleIncrement = () => {
    if (!product) return;
    setQuantity((prev) => Math.min(product.stock_quantity, prev + 1));
  };

  const handleSelectSize = (size: string) => {
    setSelectedSize(size);
    setSizeError(false);
  };

  const handleAddToCart = async () => {
    if (!product || isOutOfStock || isAdding) return;

    if (!isAuthenticated) {
      onNavigate(
        '/login',
        undefined,
        'Please sign in to add items to your cart.',
        { redirectTo: getProductPath(product) }
      );
      return;
    }

    if (product.sizes.length > 0 && !selectedSize) {
      setSizeError(true);
      showToast('Please select a footwear size before adding to cart.', 'info');
      return;
    }

    if (quantity < 1 || quantity > product.stock_quantity) {
      showToast(
        `Please choose a quantity between 1 and ${product.stock_quantity}.`,
        'error'
      );
      return;
    }

    setIsAdding(true);
    const ok = await addToCart(
      product.id,
      selectedSize || 'Standard',
      quantity
    );
    setIsAdding(false);

    if (ok) {
      setJustAdded(true);
      window.setTimeout(() => setJustAdded(false), 1800);
    }
  };

  return (
    <section className="min-h-screen bg-cream pt-24 pb-20 sm:pt-28 lg:pt-32">
      <div className="container-x">
        {/* Loading Skeleton */}
        {isLoading && (
          <div>
            <div className="mb-6 h-4 w-56 animate-pulse rounded bg-cream-deep" />
            <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
              <div className="aspect-[4/5] w-full animate-pulse rounded-3xl bg-cream-deep lg:col-span-6" />
              <div className="space-y-5 lg:col-span-6">
                <div className="h-3 w-24 animate-pulse rounded bg-cream-deep" />
                <div className="h-10 w-3/4 animate-pulse rounded bg-cream-deep" />
                <div className="h-16 w-full animate-pulse rounded bg-cream-deep" />
                <div className="h-8 w-40 animate-pulse rounded bg-cream-deep" />
                <div className="h-24 w-full animate-pulse rounded-2xl bg-cream-deep" />
                <div className="h-12 w-full animate-pulse rounded-full bg-cream-deep" />
              </div>
            </div>
          </div>
        )}

        {/* 404 Not Found State */}
        {!isLoading && notFound && (
          <motion.div
            initial={reduce ? { opacity: 1 } : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
            className="mx-auto max-w-xl rounded-3xl border border-black/[0.06] bg-white px-6 py-16 text-center shadow-[0_12px_36px_rgba(23,23,23,0.04)] sm:px-10"
          >
            <p className="eyebrow">404 — Product Not Found</p>
            <h1 className="mt-3 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              We couldn&apos;t find that pair
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-ink-muted">
              The product you&apos;re looking for may have been moved, sold out,
              or the link might be incorrect.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => onNavigate('/shop')}
                className="inline-flex items-center gap-2 rounded-full bg-ink px-7 py-3 text-sm font-semibold tracking-wide text-cream transition-colors hover:bg-tan"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Back to Shop</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/')}
                className="rounded-full border border-black/10 px-7 py-3 text-sm font-semibold tracking-wide text-ink transition-colors hover:border-tan hover:text-tan-dark"
              >
                Return Home
              </button>
            </div>
          </motion.div>
        )}

        {/* Error State */}
        {!isLoading && !notFound && error && (
          <div className="mx-auto max-w-xl rounded-3xl border border-red-200 bg-white p-8 text-center">
            <AlertCircle className="mx-auto h-9 w-9 text-red-500" />
            <h1 className="mt-3 font-display text-xl font-bold text-ink">
              Unable to load product
            </h1>
            <p className="mt-2 text-sm text-red-600">{error}</p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => void loadProduct()}
                className="rounded-full bg-ink px-6 py-2.5 text-xs font-semibold text-cream transition-colors hover:bg-tan"
              >
                Retry
              </button>
              <button
                type="button"
                onClick={() => onNavigate('/shop')}
                className="rounded-full border border-black/10 px-6 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-tan"
              >
                Back to Shop
              </button>
            </div>
          </div>
        )}

        {/* Main Product Details Content */}
        {!isLoading && !notFound && !error && product && (
          <>
            <Breadcrumb
              items={[
                { label: 'Home', path: '/' },
                { label: 'Shop', path: '/shop' },
                { label: product.name },
              ]}
              onNavigate={onNavigate}
            />

            <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-12">
              {/* LEFT SECTION – PRODUCT IMAGE GALLERY */}
              <motion.div
                initial={reduce ? { opacity: 1 } : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: reduce ? 0 : 0.5, ease: EASE }}
                className="lg:col-span-6"
              >
                <div className="group relative aspect-[4/5] w-full overflow-hidden rounded-3xl border border-black/[0.06] bg-cream-deep shadow-[0_18px_45px_rgba(23,23,23,0.06)]">
                  <AnimatePresence mode="wait">
                    <motion.img
                      key={mainImage}
                      src={mainImage}
                      alt={product.name}
                      initial={reduce ? { opacity: 1 } : { opacity: 0.4, scale: 1.02 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={reduce ? { opacity: 1 } : { opacity: 0.4 }}
                      transition={{ duration: reduce ? 0 : 0.35, ease: EASE }}
                      className={`h-full w-full object-cover transition-transform duration-700 ease-out ${
                        isOutOfStock
                          ? 'opacity-70 grayscale-[25%]'
                          : 'group-hover:scale-105'
                      }`}
                    />
                  </AnimatePresence>

                  {discountPercent > 0 && !isOutOfStock && (
                    <span className="absolute left-4 top-4 rounded-full bg-ink px-3.5 py-1.5 text-xs font-bold tracking-wider text-cream shadow-sm">
                      -{discountPercent}% OFF
                    </span>
                  )}

                  {isOutOfStock && (
                    <span className="absolute left-4 top-4 rounded-full bg-red-600 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-white shadow-sm">
                      Out of Stock
                    </span>
                  )}
                </div>

                {/* Clickable Thumbnails (only when multiple images exist) */}
                {galleryImages.length > 1 && (
                  <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
                    {galleryImages.map((imgSrc, idx) => {
                      const active = idx === activeImageIndex;
                      return (
                        <button
                          key={`${imgSrc}-${idx}`}
                          type="button"
                          onClick={() => setActiveImageIndex(idx)}
                          aria-label={`View image ${idx + 1} of ${product.name}`}
                          className={`relative h-20 w-16 shrink-0 overflow-hidden rounded-2xl border-2 transition-all duration-200 sm:h-24 sm:w-20 ${
                            active
                              ? 'border-ink ring-2 ring-tan/30'
                              : 'border-transparent opacity-70 hover:opacity-100'
                          }`}
                        >
                          <img
                            src={imgSrc}
                            alt={`${product.name} thumbnail ${idx + 1}`}
                            className="h-full w-full object-cover"
                          />
                        </button>
                      );
                    })}
                  </div>
                )}
              </motion.div>

              {/* RIGHT SECTION – PRODUCT INFORMATION */}
              <motion.div
                initial={reduce ? { opacity: 1 } : { opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduce ? 0 : 0.55,
                  delay: reduce ? 0 : 0.08,
                  ease: EASE,
                }}
                className="flex flex-col rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_12px_36px_rgba(23,23,23,0.04)] sm:p-8 lg:col-span-6"
              >
                {/* 1. Category */}
                <span className="eyebrow">{product.category}</span>

                {/* 2. Product Name */}
                <h1 className="mt-2 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl lg:text-4xl">
                  {product.name}
                </h1>

                {/* 3. Short Description */}
                <p className="mt-3 text-sm leading-relaxed text-ink-muted sm:text-base">
                  {product.description}
                </p>

                {/* 4, 5, 6. Price, Original Price & Discount Badge */}
                <div className="mt-6 flex flex-wrap items-center gap-3 border-y border-black/10 py-5">
                  <span className="font-display text-2xl font-extrabold text-ink sm:text-3xl">
                    {formatINR(product.price)}
                  </span>

                  {product.original_price &&
                    product.original_price > product.price && (
                      <span className="text-base text-ink-muted line-through sm:text-lg">
                        {formatINR(product.original_price)}
                      </span>
                    )}

                  {discountPercent > 0 && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-tan/15 px-3 py-1 text-xs font-bold text-tan-dark">
                      <Tag className="h-3 w-3" strokeWidth={2.2} />
                      Save {discountPercent}%
                    </span>
                  )}
                </div>

                {/* 7. Availability / Stock Status */}
                <div className="mt-5 flex items-center gap-2 text-xs font-semibold sm:text-sm">
                  {isOutOfStock ? (
                    <span className="inline-flex items-center gap-2 text-red-600">
                      <span className="h-2 w-2 rounded-full bg-red-600" />
                      Currently Out of Stock
                    </span>
                  ) : product.stock_quantity <= 5 ? (
                    <span className="inline-flex items-center gap-2 text-tan-dark">
                      <span className="h-2 w-2 rounded-full bg-tan" />
                      Only {product.stock_quantity}{' '}
                      {product.stock_quantity === 1 ? 'pair' : 'pairs'} left in
                      stock
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-2 text-emerald-700">
                      <span className="h-2 w-2 rounded-full bg-emerald-600" />
                      In Stock ({product.stock_quantity} available)
                    </span>
                  )}
                </div>

                {/* 8. Available Footwear Sizes */}
                {product.sizes.length > 0 && (
                  <div className="mt-6">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-xs font-semibold uppercase tracking-wider ${
                          sizeError ? 'text-red-600' : 'text-ink'
                        }`}
                      >
                        {sizeError
                          ? 'Please select a size *'
                          : 'Select Size'}
                      </span>
                      {selectedSize && (
                        <span className="text-xs font-semibold text-tan-dark">
                          Selected: {selectedSize}
                        </span>
                      )}
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2.5">
                      {product.sizes.map((size) => {
                        const isSelected = selectedSize === size;
                        return (
                          <motion.button
                            key={size}
                            type="button"
                            disabled={isOutOfStock}
                            onClick={() => handleSelectSize(size)}
                            whileTap={
                              reduce || isOutOfStock ? undefined : { scale: 0.95 }
                            }
                            className={`min-w-[3.25rem] rounded-xl border px-3.5 py-2.5 text-xs font-semibold transition-all duration-200 sm:text-sm ${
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
                          </motion.button>
                        );
                      })}
                    </div>

                    {sizeError && (
                      <p className="mt-2 text-xs font-medium text-red-600">
                        Please choose an available footwear size before adding
                        to your cart.
                      </p>
                    )}
                  </div>
                )}

                {/* 9. Quantity Selector & 10. Add to Cart */}
                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
                  <div className="inline-flex w-fit items-center rounded-full border border-black/10 bg-cream p-1.5">
                    <button
                      type="button"
                      disabled={isOutOfStock || quantity <= 1 || isAdding}
                      onClick={handleDecrement}
                      aria-label="Decrease quantity"
                      className="flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Minus className="h-4 w-4" strokeWidth={2} />
                    </button>

                    <span className="min-w-[2.75rem] text-center text-sm font-bold text-ink">
                      {quantity}
                    </span>

                    <button
                      type="button"
                      disabled={
                        isOutOfStock ||
                        quantity >= product.stock_quantity ||
                        isAdding
                      }
                      onClick={handleIncrement}
                      aria-label="Increase quantity"
                      className="flex h-9 w-9 items-center justify-center rounded-full text-ink transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <Plus className="h-4 w-4" strokeWidth={2} />
                    </button>
                  </div>

                  <motion.button
                    type="button"
                    disabled={isOutOfStock || isAdding}
                    onClick={() => void handleAddToCart()}
                    whileHover={
                      reduce || isOutOfStock ? undefined : { scale: 1.01 }
                    }
                    whileTap={
                      reduce || isOutOfStock ? undefined : { scale: 0.98 }
                    }
                    className={`flex flex-1 items-center justify-center gap-2.5 rounded-full px-7 py-3.5 text-sm font-semibold tracking-wide transition-all duration-300 ${
                      isOutOfStock
                        ? 'cursor-not-allowed bg-cream-deep text-ink-muted'
                        : justAdded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-ink text-cream hover:bg-tan'
                    }`}
                  >
                    {isAdding ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Adding to Cart...</span>
                      </>
                    ) : justAdded ? (
                      <>
                        <Check className="h-4 w-4" strokeWidth={2.5} />
                        <span>Added to Cart</span>
                      </>
                    ) : isOutOfStock ? (
                      <span>Out of Stock</span>
                    ) : (
                      <>
                        <ShoppingBag className="h-4 w-4" strokeWidth={2} />
                        <span>Add to Cart</span>
                      </>
                    )}
                  </motion.button>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-black/5 pt-4 text-[11px] text-ink-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <ShieldCheck className="h-4 w-4 text-tan" strokeWidth={1.8} />
                    Verified stock &amp; MySQL cart persistence
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <PackageCheck className="h-4 w-4 text-tan" strokeWidth={1.8} />
                    Complimentary shipping over ₹2,999
                  </span>
                </div>
              </motion.div>
            </div>

            {/* ADDITIONAL PRODUCT INFORMATION (only existing DB fields) */}
            <motion.div
              initial={reduce ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: reduce ? 0 : 0.5,
                delay: reduce ? 0 : 0.15,
                ease: EASE,
              }}
              className="mt-12 rounded-3xl border border-black/[0.06] bg-white p-6 shadow-[0_8px_30px_rgba(23,23,23,0.03)] sm:p-8 lg:mt-16"
            >
              <p className="eyebrow">Product Overview</p>
              <h2 className="mt-1.5 font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                About This Product
              </h2>

              <div className="mt-6 grid gap-6 md:grid-cols-12">
                <div className="rounded-2xl bg-cream p-5 md:col-span-7">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-tan-dark">
                    Product Description
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-ink-soft sm:text-[15px]">
                    {product.description}
                  </p>
                </div>

                <div className="rounded-2xl bg-cream p-5 md:col-span-5">
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-tan-dark">
                    Specifications
                  </h3>
                  <dl className="mt-3 space-y-2.5 text-sm">
                    <div className="flex items-center justify-between border-b border-black/5 pb-2">
                      <dt className="text-ink-muted">Category</dt>
                      <dd className="font-semibold text-ink">
                        {product.category}
                      </dd>
                    </div>
                    <div className="flex items-center justify-between border-b border-black/5 pb-2">
                      <dt className="text-ink-muted">Availability</dt>
                      <dd className="font-semibold text-ink">
                        {isOutOfStock
                          ? 'Out of Stock'
                          : `In Stock (${product.stock_quantity})`}
                      </dd>
                    </div>
                    {product.sizes.length > 0 && (
                      <div className="flex items-start justify-between gap-4 pt-0.5">
                        <dt className="shrink-0 text-ink-muted">
                          Available Sizes
                        </dt>
                        <dd className="text-right font-semibold text-ink">
                          {product.sizes.join(', ')}
                        </dd>
                      </div>
                    )}
                  </dl>
                </div>
              </div>
            </motion.div>

            {/* RELATED PRODUCTS */}
            {relatedProducts.length > 0 && (
              <div className="mt-14 lg:mt-20">
                <div className="flex items-end justify-between border-b border-black/10 pb-4">
                  <div>
                    <p className="eyebrow">You May Also Like</p>
                    <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                      Related {product.category}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('/shop')}
                    className="text-xs font-semibold tracking-wide text-tan-dark transition-colors hover:text-ink sm:text-sm"
                  >
                    View All
                  </button>
                </div>

                <div className="mt-7 grid grid-cols-2 gap-4 sm:gap-6 md:grid-cols-4">
                  {relatedProducts.map((rel) => {
                    const relDiscount = calculateDiscountPercent(
                      rel.price,
                      rel.original_price
                    );
                    return (
                      <motion.a
                        key={rel.id}
                        href={getProductPath(rel)}
                        onClick={(e) => {
                          e.preventDefault();
                          onNavigate(getProductPath(rel));
                        }}
                        whileHover={reduce ? undefined : { y: -4 }}
                        transition={{ duration: 0.25, ease: EASE }}
                        className="group flex flex-col overflow-hidden rounded-2xl border border-black/[0.06] bg-white p-3 transition-shadow duration-300 hover:shadow-[0_16px_36px_rgba(23,23,23,0.08)] sm:rounded-3xl"
                      >
                        <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-cream-deep sm:rounded-2xl">
                          <img
                            src={resolveProductImage(rel.image)}
                            alt={rel.name}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                          />
                          {relDiscount > 0 && rel.stock_quantity > 0 && (
                            <span className="absolute left-2.5 top-2.5 rounded-full bg-ink px-2.5 py-0.5 text-[10px] font-bold text-cream">
                              -{relDiscount}%
                            </span>
                          )}
                        </div>
                        <div className="mt-3 px-0.5">
                          <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-tan-dark">
                            {rel.category}
                          </span>
                          <h3 className="mt-0.5 line-clamp-1 font-display text-sm font-bold text-ink transition-colors group-hover:text-tan-dark sm:text-base">
                            {rel.name}
                          </h3>
                          <div className="mt-1.5 flex items-baseline gap-2">
                            <span className="font-display text-sm font-bold text-ink sm:text-base">
                              {formatINR(rel.price)}
                            </span>
                            {rel.original_price &&
                              rel.original_price > rel.price && (
                                <span className="text-xs text-ink-muted line-through">
                                  {formatINR(rel.original_price)}
                                </span>
                              )}
                          </div>
                        </div>
                      </motion.a>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
