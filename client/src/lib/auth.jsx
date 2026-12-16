
import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { api, setCsrfToken } from "./api";

const AuthCtx = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { data } = await api.get("/auth/me");

      setCsrfToken(data.csrfToken);
      setUser(data.user);
    } catch {
      setCsrfToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", {
      email,
      password,
    });

    setCsrfToken(data.csrfToken);
    setUser(data.user);

    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);

    setCsrfToken(data.csrfToken);
    setUser(data.user);

    return data;
  };

  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setCsrfToken(null);
      setUser(null);
    }
  };

  return (
    <AuthCtx.Provider
      value={{ user, loading, login, register, logout, refresh }}
    >
      {children}
    </AuthCtx.Provider>
  );
}

export function useAuth() {
  return useContext(AuthCtx);
}
