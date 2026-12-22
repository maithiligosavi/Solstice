import { useEffect, type ReactNode } from 'react';
import AuthLoadingScreen from '@/components/AuthLoadingScreen';
import { useAuth } from '@/context/AuthContext';

interface ProtectedRouteProps {
  children: ReactNode;
  onRedirectToLogin: () => void;
  allowedRoles?: Array<'customer' | 'admin'>;
  unauthorizedFallback?: ReactNode;
}

/**
 * Centralized authentication and role-based access guard.
 * Never renders protected children while loading, unauthenticated, or unauthorized.
 */
export default function ProtectedRoute({
  children,
  onRedirectToLogin,
  allowedRoles,
  unauthorizedFallback = null,
}: ProtectedRouteProps) {
  const { user, isAuthenticated, isLoading, connectionError, refreshUser } =
    useAuth();

  useEffect(() => {
    if (!isLoading && !connectionError && !isAuthenticated) {
      onRedirectToLogin();
    }
  }, [isLoading, connectionError, isAuthenticated, onRedirectToLogin]);

  if (isLoading) {
    return <AuthLoadingScreen />;
  }

  if (connectionError) {
    return (
      <AuthLoadingScreen
        connectionError={connectionError}
        onRetry={() => void refreshUser()}
      />
    );
  }

  if (!isAuthenticated || !user) {
    return <AuthLoadingScreen />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <>{unauthorizedFallback}</>;
  }

  return <>{children}</>;
}
