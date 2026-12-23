import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ChevronDown,
  LogOut,
  Menu,
  Package,
  ShieldCheck,
  ShoppingBag,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { BRAND_NAME, NAV_LINKS } from '@/data/content';
import { cn } from '@/lib/utils';
import { EASE } from '@/utils/motion';
import logo from '../assets/logo.png';

interface HeaderProps {
  currentPath: string;
  onNavigate: (
    path: string,
    hash?: string,
    notice?: string,
    options?: { replace?: boolean }
  ) => void;
  onOpenCart?: () => void;
}

export default function Header({
  currentPath,
  onNavigate,
  onOpenCart,
}: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { user, isAuthenticated, isLoading, logout } = useAuth();
  const { itemCount } = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!accountOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        accountRef.current &&
        !accountRef.current.contains(e.target as Node)
      ) {
        setAccountOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setAccountOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [accountOpen]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    setMenuOpen(false);
    setAccountOpen(false);
    if (href.startsWith('/')) {
      e.preventDefault();
      onNavigate(href);
      return;
    }
    if (currentPath !== '/') {
      e.preventDefault();
      onNavigate('/', href);
    }
  };

  const handleRouteClick = (path: string) => {
    setMenuOpen(false);
    setAccountOpen(false);
    onNavigate(path);
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    setAccountOpen(false);
    await logout();
    onNavigate('/login', undefined, undefined, { replace: true });
  };

  const isNavItemActive = (href: string) => {
    if (href === '/shop') {
      return currentPath === '/shop' || currentPath.startsWith('/product/');
    }
    if (href === '/about') {
      return currentPath === '/about' || currentPath === '/why-choose-us';
    }
    if (href.startsWith('/')) {
      return currentPath === href;
    }
    return false;
  };

  const firstName = user?.full_name.trim().split(' ')[0] || 'Account';

  return (
    <>
      <motion.header
        initial={{ y: reduce ? 0 : -64, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
        className={cn(
          'fixed inset-x-0 top-0 z-50 border-b transition-all duration-300',
          scrolled
            ? 'border-aqua/40 bg-white/95 shadow-[0_2px_20px_rgba(11,46,51,0.08)] backdrop-blur-xl'
            : 'border-aqua/30 bg-white'
        )}
      >
        <div className="container-x flex h-16 items-center justify-between gap-3 sm:h-[74px]">
          {/* LEFT: Brand Logo */}
          <a
            href="/"
            onClick={(e) => handleNavClick(e, '/')}
            className="group inline-flex shrink-0 items-center gap-2.5"
            aria-label={`${BRAND_NAME} home`}
          >
            <span className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-1 ring-1 ring-aqua/50 transition-all duration-200 group-hover:scale-105 group-hover:ring-teal sm:h-12 sm:w-12">
              <img
                src={logo}
                alt={`${BRAND_NAME} logo`}
                className="h-full w-full rounded-full object-contain"
              />
            </span>
            <span className="hidden font-display text-base font-bold tracking-[0.14em] text-teal-deep sm:inline">
              {BRAND_NAME}
            </span>
          </a>

          {/* CENTER: Streamlined 4-item Primary Navigation */}
          <nav
            className="hidden items-center justify-center gap-7 lg:flex xl:gap-10"
            aria-label="Primary"
          >
            {NAV_LINKS.map((link) => {
              const isActive = isNavItemActive(link.href);
              return (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className={cn(
                    'group relative whitespace-nowrap py-1 text-[13px] tracking-wide transition-colors duration-200',
                    isActive
                      ? 'font-semibold text-teal'
                      : 'font-medium text-teal-deep/80 hover:text-teal'
                  )}
                >
                  {link.label}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute -bottom-0.5 left-0 h-[2px] w-full origin-left rounded-full bg-teal transition-transform duration-200 ease-out group-hover:scale-x-100',
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    )}
                  />
                </a>
              );
            })}
          </nav>

          {/* RIGHT: Account Dropdown, Cart Drawer Trigger & Mobile Menu */}
          <div className="flex shrink-0 items-center gap-2 pr-1 sm:gap-2.5">
            {!isLoading && isAuthenticated && (
              <>
                {/* Account & Role Dropdown */}
                <div ref={accountRef} className="relative">
                  <button
                    type="button"
                    onClick={() => setAccountOpen((open) => !open)}
                    aria-expanded={accountOpen}
                    aria-haspopup="menu"
                    aria-label="Account menu"
                    className={cn(
                      'inline-flex h-10 items-center gap-1.5 rounded-full border px-2.5 text-[13px] font-medium transition-colors duration-200 sm:px-3.5',
                      accountOpen ||
                        currentPath === '/profile' ||
                        currentPath.startsWith('/admin')
                        ? 'border-teal bg-mist text-teal'
                        : 'border-aqua/50 bg-mist/60 text-teal-deep hover:border-teal hover:bg-mist'
                    )}
                  >
                    <UserIcon className="h-4 w-4 shrink-0 text-teal" strokeWidth={2} />
                    <span className="hidden max-w-[96px] truncate sm:inline">
                      {firstName}
                    </span>
                    <ChevronDown
                      className={cn(
                        'h-3.5 w-3.5 shrink-0 text-teal-deep/70 transition-transform duration-200',
                        accountOpen && 'rotate-180'
                      )}
                      strokeWidth={2}
                    />
                  </button>

                  <AnimatePresence>
                    {accountOpen && (
                      <motion.div
                        role="menu"
                        initial={reduce ? { opacity: 1 } : { opacity: 0, y: 6, scale: 0.97 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={reduce ? { opacity: 0 } : { opacity: 0, y: 4, scale: 0.97 }}
                        transition={{ duration: reduce ? 0 : 0.16, ease: EASE }}
                        className="absolute right-0 mt-2 w-60 origin-top-right overflow-hidden rounded-2xl border border-aqua/40 bg-white p-1.5 shadow-[0_14px_38px_rgba(11,46,51,0.14)]"
                      >
                        <div className="border-b border-aqua/30 px-3 py-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <p className="truncate text-sm font-semibold text-teal-deep">
                              {user?.full_name}
                            </p>
                            {user?.role === 'admin' && (
                              <span className="shrink-0 rounded-full bg-teal px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white">
                                Admin
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-ink-muted">
                            {user?.email}
                          </p>
                        </div>

                        <div className="py-1">
                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => handleRouteClick('/profile')}
                            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-teal-deep transition-colors hover:bg-mist hover:text-teal"
                          >
                            <UserIcon className="h-4 w-4 text-teal" strokeWidth={1.9} />
                            <span>My Profile</span>
                          </button>

                          <button
                            type="button"
                            role="menuitem"
                            onClick={() => handleRouteClick('/orders')}
                            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-teal-deep transition-colors hover:bg-mist hover:text-teal"
                          >
                            <Package className="h-4 w-4 text-teal" strokeWidth={1.9} />
                            <span>My Orders</span>
                          </button>

                          {user?.role === 'admin' && (
                            <button
                              type="button"
                              role="menuitem"
                              onClick={() => handleRouteClick('/admin')}
                              className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-teal-deep transition-colors hover:bg-mist hover:text-teal"
                            >
                              <ShieldCheck className="h-4 w-4 text-teal" strokeWidth={1.9} />
                              <span>Admin Dashboard</span>
                            </button>
                          )}
                        </div>

                        <div className="border-t border-aqua/30 pt-1">
                          <button
                            type="button"
                            role="menuitem"
                            onClick={handleLogout}
                            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium text-red-700 transition-colors hover:bg-red-50"
                          >
                            <LogOut className="h-4 w-4" strokeWidth={1.9} />
                            <span>Logout</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Cart Button with non-clipping badge spacing */}
                <button
                  type="button"
                  onClick={() =>
                    onOpenCart ? onOpenCart() : handleRouteClick('/cart')
                  }
                  aria-label={`Shopping cart with ${itemCount} items`}
                  className={cn(
                    'relative mr-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition-colors duration-200',
                    currentPath === '/cart'
                      ? 'border-teal bg-mist text-teal'
                      : 'border-aqua/50 bg-mist/60 text-teal-deep hover:border-teal hover:bg-mist'
                  )}
                >
                  <ShoppingBag className="h-4 w-4" strokeWidth={2} />
                  <AnimatePresence mode="popLayout">
                    {itemCount > 0 && (
                      <motion.span
                        key={itemCount}
                        initial={reduce ? { scale: 1 } : { scale: 0.65, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={reduce ? { scale: 1 } : { scale: 0.65, opacity: 0 }}
                        transition={{ duration: reduce ? 0 : 0.18, ease: EASE }}
                        className="absolute -right-1.5 -top-1.5 flex h-5 min-w-[1.25rem] items-center justify-center rounded-full bg-terracotta px-1 text-[10px] font-bold text-teal-deep shadow-sm ring-2 ring-white"
                      >
                        {itemCount > 99 ? '99+' : itemCount}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </button>
              </>
            )}

            {!isLoading && !isAuthenticated && (
              <div className="hidden items-center gap-2 sm:flex">
                <button
                  type="button"
                  onClick={() => handleRouteClick('/login')}
                  className="rounded-full px-3.5 py-2 text-[13px] font-medium text-teal-deep transition-colors hover:text-teal"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => handleRouteClick('/register')}
                  className="rounded-full bg-teal px-4 py-2 text-[13px] font-semibold text-white transition-colors hover:bg-teal-deep"
                >
                  Register
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen((open) => !open)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-aqua/50 text-teal-deep transition-colors hover:bg-mist lg:hidden"
            >
              {menuOpen ? (
                <X className="h-5 w-5" strokeWidth={2} />
              ) : (
                <Menu className="h-5 w-5" strokeWidth={2} />
              )}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Slide-Out Navigation Drawer */}
      <AnimatePresence>
        {menuOpen && (
          <div className="fixed inset-0 z-40 lg:hidden">
            <motion.div
              key="mobile-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.2 }}
              onClick={() => setMenuOpen(false)}
              className="fixed inset-0 bg-teal-deep/45 backdrop-blur-sm"
              aria-hidden="true"
            />

            <motion.aside
              key="mobile-drawer"
              initial={{ x: reduce ? 0 : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: reduce ? 0 : '100%' }}
              transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
              aria-label="Mobile navigation"
              className="fixed inset-y-0 right-0 flex w-full max-w-xs flex-col justify-between border-l border-aqua/40 bg-white px-5 pb-8 pt-24 shadow-2xl"
            >
              <nav className="flex flex-col gap-1" aria-label="Mobile">
                {NAV_LINKS.map((link) => {
                  const isActive = isNavItemActive(link.href);
                  return (
                    <a
                      key={link.href}
                      href={link.href}
                      onClick={(e) => handleNavClick(e, link.href)}
                      className={cn(
                        'rounded-xl px-4 py-3 font-display text-base font-semibold tracking-tight transition-colors',
                        isActive
                          ? 'bg-mist text-teal'
                          : 'text-teal-deep hover:bg-mist/70'
                      )}
                    >
                      {link.label}
                    </a>
                  );
                })}
                <a
                  href="/why-choose-us"
                  onClick={(e) => handleNavClick(e, '/why-choose-us')}
                  className={cn(
                    'rounded-xl px-4 py-3 font-display text-base font-semibold tracking-tight transition-colors',
                    currentPath === '/why-choose-us'
                      ? 'bg-mist text-teal'
                      : 'text-teal-deep hover:bg-mist/70'
                  )}
                >
                  Why Choose Us
                </a>
              </nav>

              {!isLoading && (
                <div className="flex flex-col gap-2 border-t border-aqua/35 pt-5">
                  {isAuthenticated ? (
                    <>
                      {user?.role === 'admin' && (
                        <button
                          type="button"
                          onClick={() => handleRouteClick('/admin')}
                          className="flex items-center gap-2.5 rounded-xl bg-teal px-4 py-3 text-left font-display text-sm font-semibold text-white"
                        >
                          <ShieldCheck className="h-4 w-4" strokeWidth={2} />
                          <span>Admin Dashboard</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRouteClick('/profile')}
                        className="flex items-center gap-2.5 rounded-xl px-4 py-3 text-left font-display text-sm font-semibold text-teal-deep hover:bg-mist"
                      >
                        <UserIcon className="h-4 w-4 text-teal" strokeWidth={2} />
                        <span>{user?.full_name}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRouteClick('/orders')}
                        className="flex items-center gap-2.5 rounded-xl px-4 py-3 text-left font-display text-sm font-semibold text-teal-deep hover:bg-mist"
                      >
                        <Package className="h-4 w-4 text-teal" strokeWidth={2} />
                        <span>My Orders</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRouteClick('/cart')}
                        className="flex items-center justify-between rounded-xl px-4 py-3 text-left font-display text-sm font-semibold text-teal-deep hover:bg-mist"
                      >
                        <span className="flex items-center gap-2.5">
                          <ShoppingBag className="h-4 w-4 text-teal" strokeWidth={2} />
                          <span>Shopping Cart</span>
                        </span>
                        {itemCount > 0 && (
                          <span className="rounded-full bg-terracotta px-2 py-0.5 text-xs font-bold text-teal-deep">
                            {itemCount}
                          </span>
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex items-center gap-2.5 rounded-xl px-4 py-3 text-left text-sm font-semibold text-red-700 hover:bg-red-50"
                      >
                        <LogOut className="h-4 w-4" strokeWidth={2} />
                        <span>Logout</span>
                      </button>
                    </>
                  ) : (
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <button
                        type="button"
                        onClick={() => handleRouteClick('/login')}
                        className="rounded-full border border-aqua/60 px-5 py-2.5 text-center text-sm font-semibold text-teal-deep"
                      >
                        Login
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRouteClick('/register')}
                        className="rounded-full bg-teal px-5 py-2.5 text-center text-sm font-semibold text-white"
                      >
                        Register
                      </button>
                    </div>
                  )}
                </div>
              )}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
