'use client';

import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';

export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const checkAuth = useAuthStore((state) => state.checkAuth);
  const loading = useAuthStore((state) => state.loading);

  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#050508]">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
        <p className="mt-4 text-xs font-medium tracking-widest text-slate-400 uppercase animate-pulse">
          Loading InkFlow...
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
