"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { api, setStoredToken } from "@/lib/api";
import { SoundProvider } from "@/components/ui/SoundProvider";
import type { User, Workspace } from "@/types";

interface AuthContextValue {
  user: User | null;
  workspace: Workspace | null;
  workspaces: Workspace[];
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export type AppTheme = "blue" | "black" | "coffee" | "red" | "green";

interface ThemeContextValue {
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within Providers");
  return ctx;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within Providers");
  return ctx;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<AppTheme>("blue");

  useEffect(() => {
    const saved = window.localStorage.getItem("retriveos-theme");
    const next: AppTheme =
      saved && ["blue", "black", "coffee", "red", "green"].includes(saved)
        ? (saved as AppTheme)
        : "blue";
    if (saved === "white") {
      window.localStorage.setItem("retriveos-theme", "blue");
    }
    setThemeState(next);
    document.documentElement.dataset.theme = next;
  }, []);

  const setTheme = useCallback((next: AppTheme) => {
    setThemeState(next);
    document.documentElement.dataset.theme = next;
    window.localStorage.setItem("retriveos-theme", next);
  }, []);

  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 15_000,
            retry: 1,
            refetchOnWindowFocus: false,
          },
        },
      })
  );

  const [user, setUser] = useState<User | null>(null);
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const me = await api<{ user: User; workspaces: Workspace[] }>(
        "/api/v1/auth/me",
        { skipAuthRedirect: true }
      );
      setUser(me.user);
      setWorkspaces(me.workspaces ?? []);
    } catch {
      setUser(null);
      setWorkspaces([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await api<{
        access_token: string;
        user: User;
        workspaces: Workspace[];
      }>("/api/v1/auth/login", {
        method: "POST",
        body: JSON.stringify({ email, password }),
      });
      setStoredToken(res.access_token);
      setUser(res.user);
      setWorkspaces(res.workspaces ?? []);
      queryClient.clear();
    },
    [queryClient]
  );

  const signup = useCallback(
    async (name: string, email: string, password: string) => {
      const res = await api<{
        access_token: string;
        user: User;
        workspaces: Workspace[];
      }>("/api/v1/auth/signup", {
        method: "POST",
        body: JSON.stringify({ name, email, password }),
      });
      setStoredToken(res.access_token);
      setUser(res.user);
      setWorkspaces(res.workspaces ?? []);
      queryClient.clear();
    },
    [queryClient]
  );

  const logout = useCallback(async () => {
    try {
      await api("/api/v1/auth/logout", { method: "POST" });
    } catch {
      // ignore
    }
    setStoredToken(null);
    setUser(null);
    setWorkspaces([]);
    queryClient.clear();
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      <SoundProvider>
        <ThemeContext.Provider value={{ theme, setTheme }}>
        <AuthContext.Provider
          value={{
            user,
            workspace: workspaces[0] ?? null,
            workspaces,
            loading,
            login,
            signup,
            logout,
            refreshUser,
          }}
        >
          {children}
          <Toaster
            theme="dark"
            position="bottom-right"
            toastOptions={{
              style: {
                background: "var(--surface)",
                border: "1px solid var(--accent)",
                color: "var(--text-primary)",
                fontSize: "13px",
                fontFamily: "var(--font-jetbrains-mono), monospace",
                borderRadius: "2px",
                boxShadow: "4px 4px 0px #000000",
              },
            }}
          />
        </AuthContext.Provider>
        </ThemeContext.Provider>
      </SoundProvider>
    </QueryClientProvider>
  );
}
