import { useCallback, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUpDown,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import Breadcrumb from '@/components/Breadcrumb';
import ProductCard from '@/components/shop/ProductCard';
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
  'Heels',
  'Flats',
  'Sandals',
  'Formal Shoes',
  'Sports Shoes',
];

const SORT_OPTIONS: Array<{ value: ProductSortOption; label: string }> = [
  { value: 'newest', label: 'Newest Arrivals' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
];

export default function ShopPage({
  onNavigate,
}: {
  onNavigate: (path: string) => void;
}) {
  const reduce = useReducedMotion();
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<
    'All' | ProductCategory
  >('All');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sortBy, setSortBy] = useState<ProductSortOption>('newest');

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

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSearchInput('');
    setDebouncedSearch('');
    setSortBy('newest');
  };

  return (
    <section className="min-h-screen bg-cream pt-24 pb-20 sm:pt-28 lg:pt-32">
      <div className="container-x">
        <Breadcrumb
          items={[{ label: 'Home', path: '/' }, { label: 'Shop' }]}
          onNavigate={onNavigate}
        />

        {/* Editorial Shop Header */}
        <motion.div
          initial={reduce ? { opacity: 1 } : { opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.5, ease: EASE }}
          className="flex flex-col gap-4 border-b border-black/10 pb-8 md:flex-row md:items-end md:justify-between"
        >
          <div>
            <p className="eyebrow">Curated Collection</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl lg:text-5xl">
              Step Into Solstice
            </h1>
            <p className="mt-2.5 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
              Thoughtfully crafted footwear across every silhouette — from
              street-ready sneakers to tailored formals and evening heels.
            </p>
          </div>

          <button
            type="button"
            onClick={() => onNavigate('/cart')}
            className="inline-flex w-fit items-center gap-2 rounded-full border border-black/10 bg-white px-5 py-2.5 text-xs font-semibold tracking-wide text-ink transition-colors hover:border-tan hover:text-tan-dark sm:text-sm"
          >
            <ShoppingBag className="h-4 w-4 text-tan" strokeWidth={2} />
            <span>View Shopping Cart</span>
          </button>
        </motion.div>

        {/* Search & Sort Controls */}
        <div className="mt-7 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          {/* Search Input */}
          <div className="relative w-full lg:max-w-sm">
            <Search
              className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              strokeWidth={1.8}
            />
            <input
              type="text"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search footwear by name..."
              aria-label="Search footwear by name"
              className="w-full rounded-full border border-black/10 bg-white py-2.5 pl-11 pr-10 text-sm text-ink placeholder:text-ink-muted/70 focus:border-tan focus:outline-none focus:ring-2 focus:ring-tan/20"
            />
            {searchInput && (
              <button
                type="button"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-ink-muted transition-colors hover:bg-cream hover:text-ink"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Sort & Result Count */}
          <div className="flex flex-wrap items-center justify-between gap-3 sm:justify-end">
            <span className="text-xs font-medium text-ink-muted sm:text-sm">
              {isLoading
                ? 'Loading catalogue...'
                : `${products.length} ${products.length === 1 ? 'pair' : 'pairs'} available`}
            </span>

            <div className="relative flex items-center">
              <ArrowUpDown
                className="pointer-events-none absolute left-3.5 h-3.5 w-3.5 text-tan-dark"
                strokeWidth={2}
              />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as ProductSortOption)}
                aria-label="Sort products"
                className="appearance-none rounded-full border border-black/10 bg-white py-2 pl-9 pr-9 text-xs font-semibold text-ink transition-colors hover:border-tan focus:border-tan focus:outline-none sm:text-sm"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <SlidersHorizontal
                className="pointer-events-none absolute right-3.5 h-3.5 w-3.5 text-ink-muted"
                strokeWidth={1.8}
              />
            </div>
          </div>
        </div>

        {/* Category Filter Pills */}
        <div
          className="no-scrollbar mt-5 flex items-center gap-2 overflow-x-auto pb-1"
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
                className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold tracking-wide transition-all duration-200 sm:px-5 sm:py-2.5 sm:text-[13px] ${
                  active
                    ? 'bg-ink text-cream shadow-sm'
                    : 'border border-black/10 bg-white text-ink-soft hover:border-tan hover:text-ink'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Error State */}
        {error && (
          <div className="mt-10 rounded-3xl border border-red-200 bg-white p-8 text-center">
            <p className="text-sm font-medium text-red-600">{error}</p>
            <button
              type="button"
              onClick={() => void loadProducts()}
              className="mt-4 rounded-full bg-ink px-6 py-2.5 text-xs font-semibold text-cream transition-colors hover:bg-tan"
            >
              Retry
            </button>
          </div>
        )}

        {/* Loading Skeletons */}
        {isLoading && !error && (
          <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="animate-pulse rounded-2xl border border-black/5 bg-white p-3 sm:rounded-3xl sm:p-4"
              >
                <div className="aspect-[4/5] w-full rounded-xl bg-cream-deep sm:rounded-2xl" />
                <div className="mt-4 h-3 w-16 rounded bg-cream-deep" />
                <div className="mt-2 h-4 w-3/4 rounded bg-cream-deep" />
                <div className="mt-2 h-3 w-full rounded bg-cream-deep" />
                <div className="mt-4 h-5 w-24 rounded bg-cream-deep" />
                <div className="mt-4 h-9 w-full rounded-full bg-cream-deep" />
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && !error && products.length === 0 && (
          <div className="mt-10 rounded-3xl border border-black/10 bg-white px-6 py-16 text-center">
            <ShoppingBag
              className="mx-auto h-10 w-10 text-tan"
              strokeWidth={1.6}
            />
            <h2 className="mt-4 font-display text-xl font-bold text-ink">
              No footwear matches your filter
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-ink-muted">
              Try clearing your search term or switching back to all footwear
              categories.
            </p>
            <button
              type="button"
              onClick={handleResetFilters}
              className="mt-6 rounded-full bg-ink px-6 py-2.5 text-xs font-semibold tracking-wide text-cream transition-colors hover:bg-tan"
            >
              Reset Filters
            </button>
          </div>
        )}

        {/* Product Grid */}
        {!isLoading && !error && products.length > 0 && (
          <div className="mt-8 grid grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 xl:grid-cols-4">
            {products.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
