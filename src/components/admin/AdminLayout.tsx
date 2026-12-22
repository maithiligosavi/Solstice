import { useEffect, useRef, useState, type ReactNode } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Bell,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareText,
  Package,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { BRAND_NAME } from '@/data/content';
import { EASE } from '@/utils/motion';
import logo from '@/assets/logo.png';

interface AdminLayoutProps {
  currentPath: string;
  pageTitle: string;
  pageSubtitle?: string;
  newEnquiriesCount?: number;
  onNavigate: (
    path: string,
    hash?: string,
    notice?: string,
    options?: { replace?: boolean }
  ) => void;
  children: ReactNode;
}

const NAV_ITEMS = [
  { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
  { label: 'Orders', path: '/admin/orders', icon: Package },
  { label: 'Users', path: '/admin/users', icon: Users },
  { label: 'Enquiries', path: '/admin/enquiries', icon: MessageSquareText },
];

export default function AdminLayout({
  currentPath,
  pageTitle,
  pageSubtitle,
  newEnquiriesCount = 0,
  onNavigate,
  children,
}: AdminLayoutProps) {
  const { user, logout } = useAuth();
  const reduce = useReducedMotion();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        profileRef.current &&
        !profileRef.current.contains(e.target as Node)
      ) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleNav = (path: string) => {
    setMobileOpen(false);
    setProfileOpen(false);
    onNavigate(path);
  };

  const handleLogout = async () => {
    setMobileOpen(false);
    setProfileOpen(false);
    await logout();
    onNavigate('/login', undefined, undefined, { replace: true });
  };

  const initials = (user?.full_name || 'A')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('');

  const renderNavContent = (isMobile = false) => {
    const isCollapsed = !isMobile && collapsed;
    return (
      <div className="flex h-full flex-col justify-between">
        <div>
          {/* Brand */}
          <div
            className={`flex h-[72px] items-center border-b border-white/10 ${
              isCollapsed ? 'justify-center px-3' : 'justify-between px-5'
            }`}
          >
            <button
              type="button"
              onClick={() => handleNav('/admin')}
              className="flex items-center gap-3 text-left"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white p-0.5 ring-1 ring-white/20">
                <img
                  src={logo}
                  alt={`${BRAND_NAME} logo`}
                  className="h-full w-full rounded-full object-contain"
                />
              </span>
              {!isCollapsed && (
                <div className="min-w-0">
                  <p className="font-display text-base font-bold tracking-tight text-cream">
                    {BRAND_NAME}
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-tan-light">
                    Admin Suite
                  </p>
                </div>
              )}
            </button>

            {isMobile && (
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-cream/70 transition-colors hover:bg-white/10 hover:text-cream"
              >
                <X className="h-5 w-5" strokeWidth={1.8} />
              </button>
            )}
          </div>

          {/* Nav Links */}
          <nav className="mt-5 space-y-1.5 px-3" aria-label="Admin navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active =
                item.path === '/admin'
                  ? currentPath === '/admin'
                  : currentPath.startsWith(item.path);
              const showBadge =
                item.path === '/admin/enquiries' && newEnquiriesCount > 0;

              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleNav(item.path)}
                  title={isCollapsed ? item.label : undefined}
                  className={`group relative flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-sm font-medium transition-all duration-200 ${
                    isCollapsed ? 'justify-center' : ''
                  } ${
                    active
                      ? 'bg-tan text-ink shadow-sm'
                      : 'text-cream/75 hover:bg-white/10 hover:text-cream'
                  }`}
                >
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 transition-transform duration-200 group-hover:scale-105 ${
                      active ? 'text-ink' : 'text-tan-light'
                    }`}
                    strokeWidth={active ? 2.2 : 1.8}
                  />
                  {!isCollapsed && (
                    <span className="flex-1 text-left">{item.label}</span>
                  )}
                  {showBadge && !isCollapsed && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                        active
                          ? 'bg-ink text-cream'
                          : 'bg-tan/25 text-tan-light'
                      }`}
                    >
                      {newEnquiriesCount}
                    </span>
                  )}
                  {showBadge && isCollapsed && (
                    <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-tan-light ring-2 ring-ink" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Actions */}
        <div className="space-y-1.5 border-t border-white/10 p-3">
          <button
            type="button"
            onClick={() => handleNav('/')}
            title={isCollapsed ? 'View Storefront' : undefined}
            className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-cream/70 transition-colors hover:bg-white/10 hover:text-cream ${
              isCollapsed ? 'justify-center' : ''
            }`}
          >
            <ExternalLink className="h-[18px] w-[18px] shrink-0" strokeWidth={1.8} />
            {!isCollapsed && <span>View Storefront</span>}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            title={isCollapsed ? 'Logout' : undefined}
            className={`flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium text-red-300 transition-colors hover:bg-red-500/15 hover:text-red-200 ${
              isCollapsed ? 'justify-center' : ''
            }`}
          >
            <LogOut className="h-[18px] w-[18px] shrink-0" strokeWidth={1.8} />
            {!isCollapsed && <span>Logout</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="flex min-h-screen bg-cream text-ink-soft">
      {/* Desktop Sidebar */}
      <aside
        className={`sticky top-0 hidden h-screen shrink-0 bg-ink text-cream transition-[width] duration-300 ease-out lg:block ${
          collapsed ? 'w-[84px]' : 'w-64'
        }`}
      >
        {renderNavContent(false)}
      </aside>

      {/* Mobile Slide-out Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: reduce ? 0 : 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 bg-ink/50 backdrop-blur-xs"
            />
            <motion.aside
              initial={{ x: reduce ? 0 : -280 }}
              animate={{ x: 0 }}
              exit={{ x: reduce ? 0 : -280 }}
              transition={{ duration: reduce ? 0 : 0.28, ease: EASE }}
              className="fixed inset-y-0 left-0 w-72 bg-ink text-cream shadow-2xl"
            >
              {renderNavContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between border-b border-black/5 bg-white/90 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-black/10 text-ink transition-colors hover:bg-cream lg:hidden"
            >
              <Menu className="h-5 w-5" strokeWidth={1.8} />
            </button>

            <button
              type="button"
              onClick={() => setCollapsed((c) => !c)}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden h-9 w-9 items-center justify-center rounded-xl border border-black/10 text-ink-muted transition-colors hover:border-tan hover:text-ink lg:flex"
            >
              {collapsed ? (
                <ChevronRight className="h-4 w-4" strokeWidth={2} />
              ) : (
                <ChevronLeft className="h-4 w-4" strokeWidth={2} />
              )}
            </button>

            <div className="min-w-0">
              <h1 className="truncate font-display text-lg font-bold tracking-tight text-ink sm:text-xl">
                {pageTitle}
              </h1>
              {pageSubtitle && (
                <p className="hidden truncate text-xs text-ink-muted sm:block">
                  {pageSubtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* New Enquiries Notification Bell */}
            <button
              type="button"
              onClick={() => handleNav('/admin/enquiries')}
              aria-label={`${newEnquiriesCount} new enquiries`}
              className="relative flex h-10 w-10 items-center justify-center rounded-full border border-black/10 bg-cream/70 text-ink transition-colors hover:border-tan hover:text-tan"
            >
              <Bell className="h-4 w-4" strokeWidth={1.9} />
              {newEnquiriesCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-tan px-1 text-[10px] font-bold text-white shadow-sm">
                  {newEnquiriesCount > 99 ? '99+' : newEnquiriesCount}
                </span>
              )}
            </button>

            {/* Admin Profile Menu */}
            <div className="relative" ref={profileRef}>
              <button
                type="button"
                onClick={() => setProfileOpen((o) => !o)}
                className="flex items-center gap-2.5 rounded-full border border-black/10 bg-cream/70 py-1.5 pl-1.5 pr-3 transition-colors hover:border-tan"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-xs font-bold text-tan-light">
                  {initials}
                </span>
                <span className="hidden text-left sm:block">
                  <span className="block max-w-[120px] truncate text-xs font-semibold text-ink">
                    {user?.full_name}
                  </span>
                </span>
                <ChevronDown
                  className={`h-3.5 w-3.5 text-ink-muted transition-transform duration-200 ${
                    profileOpen ? 'rotate-180' : ''
                  }`}
                  strokeWidth={2}
                />
              </button>

              <AnimatePresence>
                {profileOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: reduce ? 0 : 8, scale: reduce ? 1 : 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: reduce ? 0 : 6, scale: reduce ? 1 : 0.97 }}
                    transition={{ duration: reduce ? 0 : 0.18, ease: EASE }}
                    className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl border border-black/10 bg-white p-2 shadow-[0_14px_40px_rgba(23,23,23,0.12)]"
                  >
                    <div className="border-b border-black/5 px-3 py-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-sm font-semibold text-ink">
                          {user?.full_name}
                        </p>
                        <span className="inline-flex items-center gap-1 rounded-full bg-ink px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-tan-light">
                          <ShieldCheck className="h-3 w-3" strokeWidth={2} />
                          Admin
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-xs text-ink-muted">
                        {user?.email}
                      </p>
                    </div>

                    <div className="mt-1 space-y-0.5">
                      <button
                        type="button"
                        onClick={() => handleNav('/')}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-ink-soft transition-colors hover:bg-cream hover:text-ink"
                      >
                        <ExternalLink className="h-3.5 w-3.5 text-tan-dark" strokeWidth={2} />
                        Return to Storefront
                      </button>
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs font-medium text-red-600 transition-colors hover:bg-red-50"
                      >
                        <LogOut className="h-3.5 w-3.5" strokeWidth={2} />
                        Sign Out
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </header>

        {/* Main Workspace */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
