import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type ThemeMode = 'light' | 'dark' | 'system';

type AppState = {
  theme: ThemeMode;
  online: boolean;
  setTheme: (t: ThemeMode) => void;
  setOnline: (v: boolean) => void;
};

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      theme: 'system',
      online: true,
      setTheme: (t) => set({ theme: t }),
      setOnline: (v) => set({ online: v }),
    }),
    { name: 'app-store' }
  )
);

