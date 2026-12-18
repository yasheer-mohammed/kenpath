import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../services/api';
import { authStorage } from '../platform/storage';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      try {
        const stored = await authStorage.getToken();
        if (!stored) {
          if (!cancelled) {
            setToken(null);
            setUser(null);
            setLoading(false);
          }
          return;
        }

        const data = await api.me(stored);
        if (!cancelled) {
          setToken(stored);
          setUser(data.user);
        }
      } catch {
        await authStorage.clearToken();
        if (!cancelled) {
          setToken(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    bootstrap();
    return () => {
      cancelled = true;
    };
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      loading,
      async login(email, password) {
        const data = await api.login({ email, password });
        await authStorage.setToken(data.token);
        setToken(data.token);
        setUser(data.user);
        return data.user;
      },
      async register(name, email, password) {
        const data = await api.register({ name, email, password });
        await authStorage.setToken(data.token);
        setToken(data.token);
        setUser(data.user);
        return data.user;
      },
      async logout() {
        await authStorage.clearToken();
        setToken(null);
        setUser(null);
      },
      async handleUnauthorized() {
        await authStorage.clearToken();
        setToken(null);
        setUser(null);
      },
    }),
    [token, user, loading]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return context;
}
