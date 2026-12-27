import {
    createContext, ReactNode, useCallback, useContext,
    useEffect, useMemo, useRef, useState,
} from 'react';
import { useAuth } from '../auth/AuthContext';
import {
    clearUserPrefs, DEFAULT_PREFS, loadUserPrefs, saveUserPrefs, UserPrefs,
} from './userStorage';

type UserContextValue = {
  displayName: string;
  theme: UserPrefs['theme'];
  motivationText: string;
  hydrated: boolean;
  updateProfile: (patch: Partial<UserPrefs>) => void;
};

const UserContext = createContext<UserContextValue | null>(null);

export function UserProvider({ children }: { children: ReactNode }) {
  const { session, isAuthenticated } = useAuth();
  const [prefs, setPrefs] = useState<UserPrefs>(DEFAULT_PREFS);
  const [hydrated, setHydrated] = useState(false);
  const wasAuthenticated = useRef(false);

  
  useEffect(() => {
    loadUserPrefs().then((saved) => {
      setPrefs(saved);
      setHydrated(true);
    });
  }, []);

  
  useEffect(() => {
    if (wasAuthenticated.current && !isAuthenticated) {
      clearUserPrefs();
      setPrefs(DEFAULT_PREFS);
    }
    wasAuthenticated.current = isAuthenticated;
  }, [isAuthenticated]);

  const updateProfile = useCallback((patch: Partial<UserPrefs>) => {
    setPrefs((current) => {
      const next = { ...current, ...patch };
      saveUserPrefs(next); 
      return next;
    });
  }, []);

  const emailName = session?.user?.email?.split('@')[0] ?? '';

  const value = useMemo(
    () => ({
      displayName: prefs.displayName || emailName,
      theme: prefs.theme,
      motivationText: prefs.motivationText,
      hydrated,
      updateProfile,
    }),
    [prefs, emailName, hydrated, updateProfile],
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser harus dipakai di dalam UserProvider');
  return ctx;
}