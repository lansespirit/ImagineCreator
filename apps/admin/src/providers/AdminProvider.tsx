'use client';

import { ReactNode } from 'react';

interface AdminProviderProps {
  children: ReactNode;
}

export function AdminProvider({ children }: AdminProviderProps) {
  return (
    <div className="min-h-screen bg-background">
      {children}
    </div>
  );
}