'use client';

import { useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import { AnimatedIcon } from '@/components/mentorled';

interface ProtectedRouteProps {
  children: ReactNode;
  requireRole?: string[];
}

export function ProtectedRoute({ children, requireRole }: ProtectedRouteProps) {
  const { user, loading, isAuthenticated } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.push('/login');
    }
  }, [loading, isAuthenticated, router]);

  useEffect(() => {
    if (!loading && isAuthenticated && requireRole && user) {
      // Check if user has required role
      if (!requireRole.includes(user.role)) {
        router.push('/'); // Redirect to dashboard if user doesn't have required role
      }
    }
  }, [loading, isAuthenticated, user, requireRole, router]);

  // Show loading state
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center gap-3 bg-sunken text-sm text-fg2" role="status">
        <AnimatedIcon name="loader" size={24} />
        Loading
      </div>
    );
  }

  // Don't render children if not authenticated
  if (!isAuthenticated) {
    return null;
  }

  // Don't render if role requirement not met
  if (requireRole && user && !requireRole.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}
