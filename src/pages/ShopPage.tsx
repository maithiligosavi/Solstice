import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, Ruler, Search, ShoppingBag, X } from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';
import ProductCard from '@/components/shop/ProductCard';
import SizeGuideSheet from '@/components/shop/SizeGuideSheet';
import { useToast } from '@/context/ToastContext';
import {
  ApiError,
  fetchProducts,
  type Product,
  type ProductCategory,
  type ProductSortOption,
} from '@/lib/api';
import { EASE } from '@/utils/motion';

const CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Sneakers',
  'Sports Shoes',
  'Formal Shoes',
  'Heels',
  'Flats',
  'Sandals',
];

const SORT_OPTIONS: Array<{ value: ProductSortOption; label: string }> = [
  { value: 'newest', label: 'Sort: Featured' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

const WISHLIST_STORAGE_KEY = 'solstice_wishlist';

function readWishlist(): number[] {
  try {
    const raw = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((id): id is number => typeof id === 'number')
      : [];
  } catch {
    return [];
  }
}

export default function ShopPage({
  onNavigate,
}: {
  onNavigate: (
    path: string,
    hash?: string,
    notice?: string,
    options?: { replace?: boolean; redirectTo?: string }
  ) => void;
}) {
  const reduce = useReducedMotion();
  const { showToast } = useToast();

  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<
    'All' | ProductCategory
  >('All');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState<ProductSortOption>('newest');
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);
  const [wishlistIds, setWishlistIds] = useState<number[]>(() => readWishlist());

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 220);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetchProducts({
        category: selectedCategory,
        search: debouncedSearch || undefined,
        sort: sortBy,
      });
      setProducts(res.products);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Unable to load products right now. Please try again.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [selectedCategory, debouncedSearch, sortBy]);

  useEffect(() => {
    void loadProducts();
  }, [loadProducts]);

  const handleToggleWishlist = (product: Product) => {
    setWishlistIds((prev) => {
      const exists = prev.includes(product.id);
      const next = exists
        ? prev.filter((id) => id !== product.id)
        : [...prev, product.id];
      try {
        window.localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      showToast(
        exists
          ? `Removed ${product.name} from wishlist.`
          : `Saved ${product.name} to wishlist.`,
        'info'
      );
      return next;
    });
  };

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSearchInput('');
    setDebouncedSearch('');
    setSortBy('newest');
  };

  return (
    <section className="min-h-screen bg-[#f4f8fa] pt-24 pb-20 sm:pt-28 lg:pt-32">
      <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-6 lg:px-10">
        <Breadcrumb route="/shop" onNavigate={onNavigate} className="mb-6" />
        {/* Stitch Shop Header */}
        <motion.div
          initial={reduce ? { opacity: 1 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.45, ease: EASE }}
          className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#3b5d62]">
              Curated Collection
            </p>
            <h1 className="mt-1.5 font-display text-3xl font-extrabold tracking-tight text-[#0b2e33] sm:text-4xl lg:text-[42px] lg:leading-[1.1]">
              Step Into Solstice
            </h1>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-[#4f6d72]">
              Thoughtfully crafted footwear across every silhouette — from
              street-ready sneakers to tailored formals and evening heels.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setSizeGuideOpen(true)}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-[#d6e4e8] bg-white px-4 py-2.5 text-xs font-semibold text-[#0b2e33] shadow-sm transition-colors hover:border-[#0b2e33]"
          >
            <Ruler className="h-3.5 w-3.5 text-[#3b5d62]" strokeWidth={2} />
            <span>UK Size Guide</span>
          </button>
        </motion.div>

        {/* Category Pills + Search + Sort Toolbar */}
        <div className="mt-7 flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          {/* Category Filter Pills */}
          <div
            className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 xl:pb-0"
            role="tablist"
            aria-label="Footwear categories"
          >
            {CATEGORIES.map((category) => {
              const active = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setSelectedCategory(category)}
                  className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-all duration-200 ${
                    active
                      ? 'bg-[#0b2e33] text-white shadow-sm'
                      : 'border border-[#d6e4e8] bg-white text-[#3b5d62] hover:border-[#0b2e33] hover:text-[#0b2e33]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* Search, Count & Sort */}
          <div className="flex flex-wrap items-center justify-between gap-3 xl:justify-end">
            {/* Search Input */}
            <div className="relative w-full sm:w-56">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4f6d72]"
                strokeWidth={2}
              />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search footwear..."
                aria-label="Search footwear by name"
                className="w-full rounded-full border border-[#d6e4e8] bg-white py-2 pl-9 pr-8 text-xs font-medium text-[#0b2e33] placeholder:text-[#6c868a] focus:border-[#0b2e33] focus:outline-none"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={() => setSearchInput('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 text-[#4f6d72] transition-colors hover:bg-[#eef3f5] hover:text-[#0b2e33]"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-[#4f6d72]">
                {isLoading
                  ? 'Loading...'
                  : `${products.length} ${products.length === 1 ? 'pair' : 'pairs'} available`}
              </span>

              <div className="relative flex items-center">
                <select
                  value={sortBy}
                  onChange={(e) =>
                    setSortBy(e.target.value as ProductSortOption)
                  }
                  aria-label="Sort products"
                  className="appearance-none rounded-full border border-[#d6e4e8] bg-white py-2 pl-4 pr-9 text-xs font-semibold text-[#0b2e33] transition-colors hover:border-[#0b2e33] focus:border-[#0b2e33] focus:outline-none"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  className="pointer-events-none absolute right-3.5 h-3.5 w-3.5 text-[#3b5d62]"
                  strokeWidth={2}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="mt-10 rounded-2xl border border-red-200 bg-white p-8 text-center">
            <p className="text-sm font-medium text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => void loadProducts()}
              className="mt-4 rounded-full bg-[#0b2e33] px-6 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-[#006d77]"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading Skeletons */}
        {isLoading && !error && (
          <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse rounded-[20px] border border-[#d6e4e8] bg-white p-3.5"
              >
                <div className="aspect-[4/4.35] w-full rounded-xl bg-[#eef3f5]" />
                <div className="mt-3 h-3 w-16 rounded bg-[#eef3f5]" />
                <div className="mt-2 h-4 w-3/4 rounded bg-[#eef3f5]" />
                <div className="mt-2 h-3 w-full rounded bg-[#eef3f5]" />
                <div className="mt-4 h-4 w-24 rounded bg-[#eef3f5]" />
                <div className="mt-3 h-9 w-full rounded-full bg-[#eef3f5]" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && products.length === 0 && (
          <div className="mt-10 rounded-2xl border border-[#d6e4e8] bg-white px-6 py-16 text-center">
            <ShoppingBag
              className="mx-auto h-10 w-10 text-[#006d77]"
              strokeWidth={1.6}
            />
            <h2 className="mt-4 font-display text-xl font-bold text-[#0b2e33]">
              No footwear matches your filter
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#4f6d72]">
              Try clearing your search term or switching back to all footwear
              categories.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-6 rounded-full bg-[#0b2e33] px-6 py-2.5 text-xs font-semibold tracking-wide text-white transition-colors hover:bg-[#006d77]"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Product Grid */}
        {!isLoading && !error && products.length > 0 && (
          <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                isWishlisted={wishlistIds.includes(product.id)}
                onToggleWishlist={handleToggleWishlist}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        )}
      </div>

      <SizeGuideSheet
        open={sizeGuideOpen}
        onOpenChange={setSizeGuideOpen}
      />
    </section>
  );
}
