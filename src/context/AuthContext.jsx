import { createContext, useContext, useMemo, useState } from 'react';
import * as api from '../api';

const AuthContext = createContext(null);

export function useAuth() {
  return useContext(AuthContext);
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(false);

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
    api.setAuth(null, null);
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
