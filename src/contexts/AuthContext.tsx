"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
  useCallback,
} from "react";
import { authApi, User, UserStats, TodaySteps } from "@/lib/api";

interface AuthContextType {
  user: User | null;
  stats: UserStats | null;
  today: TodaySteps | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signup: (data: {
    username: string;
    displayName: string;
    email: string;
    password: string;
  }) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  refresh: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<UserStats | null>(null);
  const [today, setToday] = useState<TodaySteps | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await authApi.me();
      if (res.success && res.data) {
        setUser(res.data.user);
        setStats(res.data.stats);
        setToday(res.data.today);
      } else {
        setUser(null);
        setStats(null);
        setToday(null);
      }
    } catch {
      setUser(null);
      setStats(null);
      setToday(null);
    }
  }, []);

  useEffect(() => {
    refresh().finally(() => setIsLoading(false));
  }, [refresh]);

  const login = async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    if (res.success && res.data) {
      setUser(res.data.user);
      setStats(res.data.stats);
      await refresh();
      return { success: true };
    }
    return { success: false, error: res.error?.message || "ログインに失敗しました" };
  };

  const signup = async (data: {
    username: string;
    displayName: string;
    email: string;
    password: string;
  }) => {
    const res = await authApi.signup(data);
    if (res.success && res.data) {
      setUser(res.data.user);
      await refresh();
      return { success: true };
    }
    return { success: false, error: res.error?.message || "登録に失敗しました" };
  };

  const logout = async () => {
    await authApi.logout();
    setUser(null);
    setStats(null);
    setToday(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        stats,
        today,
        isLoading,
        isAuthenticated: !!user,
        login,
        signup,
        logout,
        refresh,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
