import create from 'zustand';

export type User = {
  uid: string;
  email?: string | null;
  phone?: string | null;
};

export type State = {
  user: User | null;
  theme: 'light' | 'dark';
  setUser: (u: User | null) => void;
  setTheme: (t: 'light' | 'dark') => void;
};

const useStore = create<State>((set) => ({
  user: null,
  theme: 'light',
  setUser: (u: User | null) => set({ user: u }),
  setTheme: (t: 'light' | 'dark') => set({ theme: t })
}));

export default useStore;