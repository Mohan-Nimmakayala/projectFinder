import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import * as api from '../api';

const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // On mount, try to restore the session from localStorage
  useEffect(() => {
    const restore = async () => {
      const hasToken = api.restoreAuth();
      if (hasToken) {
        try {
          const me = await api.getMe();
          setUser(me);
        } catch {
          // Token expired or invalid — clear it
          api.clearAuth();
        }
      }
      setLoading(false);
    };
    restore();
  }, []);

  const signIn = async (payload) => {
    setLoading(true);
    try {
      const result = await api.login(payload);
      setUser(result.user);
      return result.user;
    } finally {
      setLoading(false);
    }
  };

  const signUp = async (payload) => {
    setLoading(true);
    try {
      const result = await api.register(payload);
      setUser(result.user);
      return result.user;
    } finally {
      setLoading(false);
    }
  };

  const refreshUser = async () => {
    const latest = await api.getMe();
    setUser(latest);
    return latest;
  };

  const signOut = () => {
    api.clearAuth();
    setUser(null);
  };

  const value = useMemo(() => ({
    user,
    loading,
    isAuthed: Boolean(user),
    signIn,
    signUp,
    signOut,
    refreshUser,
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
