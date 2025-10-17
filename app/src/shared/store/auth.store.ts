import { User } from 'firebase/auth';
import { Timestamp } from 'firebase/firestore';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserProfile = {
  uid: string;
  email: string;
  goal?: 'cut' | 'maintain' | 'bulk';
  level?: 'beginner' | 'intermediate' | 'advanced';
  mode?: 'home' | 'gym';
  createdAt?: number | Timestamp;
};

type AuthState = {
  user: User | null;
  profile: UserProfile | null;
  setUser: (u: User | null) => void;
  setProfile: (p: UserProfile | null) => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      profile: null,
      setUser: (u) => set({ user: u }),
      setProfile: (p) => set({ profile: p }),
    }),
    { name: 'auth-store' }
  )
);
