import { createContext, useContext, useEffect, useState } from "react";
import api from "../lib/api";

export type User = { email: string; displayName: string; roles: string[] };
type RegisterPayload = {
  email: string;
  password: string;
  role?: "talent" | "client";
  profile?: { company?: string };
  preferences?: { skills: string[] };
};

type AuthCtx = {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<User>;
  register: (payload: RegisterPayload) => Promise<User>;
  logout: () => void;
};

const Ctx = createContext<AuthCtx>(null as any);
export const useAuth = () => useContext(Ctx);

// Map Spring-style roles to an app role
export function getAppRoleFromRoles(roles: string[] = []): "client" | "talent" {
  const R = roles.map(r => r.toUpperCase());
  if (R.includes("ROLE_CLIENT") || R.includes("CLIENT")) return "client";
  if (R.includes("ROLE_TALENT") || R.includes("TALENT")) return "talent";
  // Default if backend only gives ROLE_USER:
  return "talent";
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(localStorage.getItem("token"));

  // Hydrate user on first load
  useEffect(() => {
    const raw = localStorage.getItem("user");
    if (raw) {
      try { setUser(JSON.parse(raw) as User); } catch {}
    }
  }, []);

  // Keep axios Authorization header in sync with token
  useEffect(() => {
    if (token) {
      api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    } else {
      delete api.defaults.headers.common["Authorization"];
    }
  }, [token]);

  const login = async (email: string, password: string): Promise<User> => {
    const { data } = await api.post("/auth/login", { email, password });
    const t = data.token as string;
    const u = data.user as User;

    localStorage.setItem("token", t);
    localStorage.setItem("user", JSON.stringify(u));

    setToken(t);
    setUser(u);
    return u;
  };

  const register = async (payload: RegisterPayload): Promise<User> => {
    const { data } = await api.post("/auth/register", payload);
    const t = data.token as string;
    const u = data.user as User;

    localStorage.setItem("token", t);
    localStorage.setItem("user", JSON.stringify(u));

    setToken(t);
    setUser(u);
    return u;
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setToken(null);
    setUser(null);
    window.location.href = "/login";
  };

  return (
    <Ctx.Provider value={{ user, token, login, register, logout }}>
      {children}
    </Ctx.Provider>
  );
}