import React from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '../../shared/api/firebase';
import { useAuthStore } from '../../shared/store';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../../shared/api/firebase';

type AuthContextValue = { loading: boolean; user: User | null };
const AuthContext = React.createContext<AuthContextValue>({ loading: true, user: null });

export const useAuth = () => React.useContext(AuthContext);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const setUser = useAuthStore((s) => s.setUser);
  const user = useAuthStore((s) => s.user);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let unsubProfile: (() => void) | undefined;
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      if (unsubProfile) unsubProfile();
      if (u) {
        const ref = doc(db, 'users', u.uid, 'profile', 'profile');
        unsubProfile = onSnapshot(ref, (snap) => {
          // When profile document changes we update the store
          useAuthStore.getState().setProfile((snap.data() as any) || null);
        });
      } else {
        useAuthStore.getState().setProfile(null);
      }
      setLoading(false);
    });
    return () => {
      if (unsubProfile) unsubProfile();
      unsub();
    };
  }, [setUser]);

  return <AuthContext.Provider value={{ user, loading }}>{children}</AuthContext.Provider>;
};
