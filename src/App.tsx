import { useCallback, useEffect, useState } from 'react';
import AuthLoadingScreen from '@/components/AuthLoadingScreen';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Marquee from '@/components/Marquee';
import About from '@/components/About';
import Services from '@/components/Services';
import WhyChooseUs from '@/components/WhyChooseUs';
import Showcase from '@/components/Showcase';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import ProtectedRoute from '@/components/ProtectedRoute';
import AdminLayout from '@/components/admin/AdminLayout';
import { AdminToastProvider } from '@/components/admin/AdminToast';
import UnauthorizedPage from '@/components/admin/UnauthorizedPage';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { CartProvider } from '@/context/CartContext';
import { ToastProvider } from '@/context/ToastContext';
import { fetchAdminDashboardStats } from '@/lib/api';
import AdminDashboardPage from '@/pages/admin/AdminDashboardPage';
import AdminEnquiriesPage from '@/pages/admin/AdminEnquiriesPage';
import AdminOrdersPage from '@/pages/admin/AdminOrdersPage';
import AdminUsersPage from '@/pages/admin/AdminUsersPage';
import AboutPage from '@/pages/AboutPage';
import CartPage from '@/pages/CartPage';
import CheckoutPage from '@/pages/CheckoutPage';
import ContactPage from '@/pages/ContactPage';
import LoginPage from '@/pages/LoginPage';
import OrdersPage from '@/pages/OrdersPage';
import ProductDetailsPage from '@/pages/ProductDetailsPage';
import ProfilePage from '@/pages/ProfilePage';
import RegisterPage from '@/pages/RegisterPage';
import ServicesPage from '@/pages/ServicesPage';
import ShopPage from '@/pages/ShopPage';
import WhyChooseUsPage from '@/pages/WhyChooseUsPage';

function normalizePath(pathname: string) {
  const cleaned =
    pathname.length > 1 && pathname.endsWith('/')
      ? pathname.slice(0, -1)
      : pathname;
  if (
    cleaned === '/login' ||
    cleaned === '/register' ||
    cleaned === '/profile' ||
    cleaned === '/shop' ||
    cleaned === '/cart' ||
    cleaned === '/checkout' ||
    cleaned === '/orders' ||
    cleaned === '/about' ||
    cleaned === '/why-choose-us' ||
    cleaned === '/services' ||
    cleaned === '/contact' ||
    cleaned === '/admin' ||
    cleaned === '/admin/orders' ||
    cleaned === '/admin/users' ||
    cleaned === '/admin/enquiries'
  ) {
    return cleaned;
  }
  if (cleaned.startsWith('/product/') && cleaned.length > '/product/'.length) {
    return cleaned;
  }
  if (cleaned.startsWith('/admin')) {
    return '/admin';
  }
  return '/';
}

const ADMIN_PAGE_META: Record<string, { title: string; subtitle: string }> = {
  '/admin': {
    title: 'Dashboard Overview',
    subtitle: 'Live business metrics, user growth, and enquiry activity',
  },
  '/admin/orders': {
    title: 'Order Management',
    subtitle: 'View customer orders, payment records, delivery details, and update fulfillment status',
  },
  '/admin/users': {
    title: 'User Management',
    subtitle: 'Create, edit, search, and manage user roles and account status',
  },
  '/admin/enquiries': {
    title: 'Enquiry Management',
    subtitle: 'Track, filter, and update customer contact submissions',
  },
};

function AdminShell({
  currentPath,
  onNavigate,
}: {
  currentPath: string;
  onNavigate: (
    path: string,
    hash?: string,
    notice?: string,
    options?: { replace?: boolean }
  ) => void;
}) {
  const { user } = useAuth();
  const [newEnquiriesCount, setNewEnquiriesCount] = useState(0);

  useEffect(() => {
    if (user?.role !== 'admin') return;
    let active = true;
    fetchAdminDashboardStats()
      .then((res) => {
        if (active) {
          setNewEnquiriesCount(res.data.kpis.newEnquiries);
        }
      })
      .catch(() => {
        // Handled by individual pages
      });
    return () => {
      active = false;
    };
  }, [user?.role]);

  if (user?.role !== 'admin') {
    return <UnauthorizedPage onNavigate={onNavigate} />;
  }

  const meta = ADMIN_PAGE_META[currentPath] || ADMIN_PAGE_META['/admin'];

  return (
    <AdminToastProvider>
      <AdminLayout
        currentPath={currentPath}
        pageTitle={meta.title}
        pageSubtitle={meta.subtitle}
        newEnquiriesCount={newEnquiriesCount}
        onNavigate={onNavigate}
      >
        {currentPath === '/admin/orders' ? (
          <AdminOrdersPage />
        ) : currentPath === '/admin/users' ? (
          <AdminUsersPage />
        ) : currentPath === '/admin/enquiries' ? (
          <AdminEnquiriesPage
            onStatusCountsChanged={(counts) =>
              setNewEnquiriesCount(counts.New ?? 0)
            }
          />
        ) : (
          <AdminDashboardPage
            onNavigate={(path) => onNavigate(path)}
            onStatsLoaded={(stats) =>
              setNewEnquiriesCount(stats.kpis.newEnquiries)
            }
          />
        )}
      </AdminLayout>
    </AdminToastProvider>
  );
}

function AppRouter() {
  const { isAuthenticated, isLoading, connectionError, refreshUser } =
    useAuth();
  const [currentPath, setCurrentPath] = useState<string>(() =>
    normalizePath(window.location.pathname)
  );
  const [loginNotice, setLoginNotice] = useState<string | null>(null);
  const [redirectAfterLogin, setRedirectAfterLogin] = useState<string | null>(
    null
  );

  useEffect(() => {
    const onPopState = () => {
      const nextPath = normalizePath(window.location.pathname);
      setCurrentPath(nextPath);
      setLoginNotice(null);
      if (nextPath !== '/login' && nextPath !== '/register') {
        setRedirectAfterLogin(null);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigate = useCallback(
    (
      path: string,
      hash?: string,
      notice?: string,
      options?: { replace?: boolean; redirectTo?: string }
    ) => {
      const normalized = normalizePath(path);
      const targetUrl = hash ? `${normalized}${hash}` : normalized;
      if (window.location.pathname + window.location.hash !== targetUrl) {
        if (options?.replace) {
          window.history.replaceState({}, '', targetUrl);
        } else {
          window.history.pushState({}, '', targetUrl);
        }
      }
      setCurrentPath(normalized);
      setLoginNotice(notice ?? null);
      if (options?.redirectTo) {
        setRedirectAfterLogin(normalizePath(options.redirectTo));
      } else if (normalized !== '/login' && normalized !== '/register') {
        setRedirectAfterLogin(null);
      }

      if (hash) {
        requestAnimationFrame(() => {
          const el = document.querySelector(hash);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth' });
          }
        });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    []
  );

  // Redirect authenticated users away from /login or /register
  useEffect(() => {
    if (
      !isLoading &&
      isAuthenticated &&
      (currentPath === '/login' || currentPath === '/register')
    ) {
      const destination = redirectAfterLogin || '/';
      setRedirectAfterLogin(null);
      navigate(destination, undefined, undefined, { replace: true });
    }
  }, [isLoading, isAuthenticated, currentPath, redirectAfterLogin, navigate]);

  const redirectToLogin = useCallback(() => {
    const target =
      currentPath !== '/login' && currentPath !== '/register'
        ? currentPath
        : undefined;
    navigate('/login', undefined, undefined, {
      replace: true,
      redirectTo: target,
    });
  }, [currentPath, navigate]);

  // Public authentication routes (only accessible when unauthenticated)
  if (currentPath === '/login') {
    if (isLoading || isAuthenticated) {
      return <AuthLoadingScreen />;
    }
    return (
      <LoginPage
        onNavigate={navigate}
        notice={loginNotice}
        redirectTo={redirectAfterLogin}
        connectionError={connectionError}
        onRetryConnection={() => void refreshUser()}
      />
    );
  }

  if (currentPath === '/register') {
    if (isLoading || isAuthenticated) {
      return <AuthLoadingScreen />;
    }
    return <RegisterPage onNavigate={navigate} />;
  }

  if (currentPath.startsWith('/admin')) {
    return (
      <ProtectedRoute
        allowedRoles={['admin']}
        onRedirectToLogin={redirectToLogin}
        unauthorizedFallback={<UnauthorizedPage onNavigate={navigate} />}
      >
        <AdminShell currentPath={currentPath} onNavigate={navigate} />
      </ProtectedRoute>
    );
  }

  return (
    <div className="min-h-screen overflow-x-clip bg-cream">
      <Header currentPath={currentPath} onNavigate={navigate} />
      <main>
        {currentPath === '/profile' ? (
          <ProtectedRoute onRedirectToLogin={redirectToLogin}>
            <ProfilePage onNavigate={navigate} />
          </ProtectedRoute>
        ) : currentPath === '/orders' ? (
          <ProtectedRoute onRedirectToLogin={redirectToLogin}>
            <OrdersPage onNavigate={navigate} />
          </ProtectedRoute>
        ) : currentPath === '/shop' ? (
          <ShopPage onNavigate={navigate} />
        ) : currentPath === '/about' ? (
          <AboutPage onNavigate={navigate} />
        ) : currentPath === '/why-choose-us' ? (
          <WhyChooseUsPage onNavigate={navigate} />
        ) : currentPath === '/services' ? (
          <ServicesPage onNavigate={navigate} />
        ) : currentPath === '/contact' ? (
          <ContactPage onNavigate={navigate} />
        ) : currentPath.startsWith('/product/') ? (
          <ProductDetailsPage
            slugOrId={currentPath.slice('/product/'.length)}
            onNavigate={navigate}
          />
        ) : currentPath === '/cart' ? (
          <ProtectedRoute onRedirectToLogin={redirectToLogin}>
            <CartPage onNavigate={navigate} />
          </ProtectedRoute>
        ) : currentPath === '/checkout' ? (
          <ProtectedRoute onRedirectToLogin={redirectToLogin}>
            <CheckoutPage onNavigate={navigate} />
          </ProtectedRoute>
        ) : (
          <>
            <Hero onNavigate={navigate} />
            <Marquee />
            <About />
            <Services onNavigate={navigate} />
            <WhyChooseUs />
            <Showcase />
            <Contact />
          </>
        )}
      </main>
      <Footer onNavigate={navigate} />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <CartProvider>
          <AppRouter />
        </CartProvider>
      </ToastProvider>
    </AuthProvider>
  );
}
