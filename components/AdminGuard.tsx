'use client';

import { useEffect } from 'react';
import { auth } from '@/lib/firebase/firebase';
import { useAdminStore } from '@/lib/stores/adminStore';
import { onAuthStateChanged } from 'firebase/auth';
import { redirect } from 'next/navigation';
import { useRouter } from 'next/navigation';

export default function AdminGuard({
  children,
}: {
  children: React.ReactNode;
}) {
  const { setUser, isAuthenticated, isLoading } = useAdminStore();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      if (!user) {
        router.push('/admin/login');
      }
    });

    return () => unsubscribe();
  }, [setUser, router]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return null;
  }

  return children;
}