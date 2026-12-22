import { useEffect, type ReactNode } from 'react';
import AuthLoadingScreen from '@/components/AuthLoadingScreen';
import { useAuth } from '@/context/AuthContext';

interface ProtectedRouteProps {
  children: ReactNode;
  onRedirectToLogin: () => void;
}

/**
 * Centralized authentication guard.
 * Never renders protected children while loading or when unauthenticated.
 */
export default function ProtectedRoute({
  children,
  onRedirectToLogin,
}: ProtectedRouteProps) {
  const { isAuthenticated, isLoading, connectionError, refreshUser } = useAuth();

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

  if (!isAuthenticated) {
    return <AuthLoadingScreen />;
  }

  return <>{children}</>;
}
