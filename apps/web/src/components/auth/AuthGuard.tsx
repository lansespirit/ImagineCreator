'use client';

import { ReactNode, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth';
import { authApi } from '@/lib/api';

interface AuthGuardProps {
  children: ReactNode;
  requireAuth?: boolean;
  redirectTo?: string;
}

export default function AuthGuard({ 
  children, 
  requireAuth = true, 
  redirectTo = '/login' 
}: AuthGuardProps) {
  const router = useRouter();
  const { isAuthenticated, user, setLoading, logout } = useAuthStore();

  useEffect(() => {
    const checkAuth = async () => {
      if (requireAuth && !isAuthenticated) {
        router.push(redirectTo);
        return;
      }

      if (isAuthenticated && user) {
        try {
          setLoading(true);
          // Verify token is still valid
          await authApi.getProfile();
        } catch (error) {
          // Token is invalid, logout user
          logout();
          router.push(redirectTo);
        } finally {
          setLoading(false);
        }
      }
    };

    checkAuth();
  }, [isAuthenticated, user, requireAuth, redirectTo, router, setLoading, logout]);

  if (requireAuth && !isAuthenticated) {
    return null; // Will redirect
  }

  return <>{children}</>;
}