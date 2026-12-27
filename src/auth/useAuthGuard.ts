import { useAuth } from './AuthContext';

export function useAuthGuard() {
  const { isAuthenticated, loading } = useAuth();

  return {
    isAuthenticated: loading ? null : isAuthenticated,
    checking: loading,
  };
}