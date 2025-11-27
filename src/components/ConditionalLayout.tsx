'use client';

import { useSession } from 'next-auth/react';
import { usePathname } from 'next/navigation';
import Navigation from './Navigation';
import { DataProvider } from '@/contexts/DataContext';

interface ConditionalLayoutProps {
  children: React.ReactNode;
}

export default function ConditionalLayout({ children }: ConditionalLayoutProps) {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  
  // Check if we're on an auth page
  const isAuthPage = pathname?.startsWith('/auth');
  
  // Show loading state
  if (status === 'loading') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // For auth pages, don't show navigation
  if (isAuthPage) {
    return <>{children}</>;
  }

  // For authenticated users, show navigation
  if (session) {
    return (
      <DataProvider>
        <Navigation />
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {children}
        </main>
      </DataProvider>
    );
  }

  // For unauthenticated users (shouldn't reach here due to middleware, but just in case)
  return <>{children}</>;
}