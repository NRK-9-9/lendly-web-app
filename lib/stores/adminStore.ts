import { create } from 'zustand';
import { auth } from '@/lib/firebase/firebase';
import { User } from 'firebase/auth';

interface AdminState {
  isAuthenticated: boolean;
  user: User | null;
  isLoading: boolean;
  error: string | null;
  setUser: (user: User | null) => void;
  setError: (error: string | null) => void;
  setLoading: (loading: boolean) => void;
}

export const useAdminStore = create<AdminState>((set) => ({
  isAuthenticated: false,
  user: null,
  isLoading: true,
  error: null,
  setUser: (user) => set({ 
    user, 
    isAuthenticated: !!user,
    isLoading: false 
  }),
  setError: (error) => set({ error }),
  setLoading: (isLoading) => set({ isLoading })
}));