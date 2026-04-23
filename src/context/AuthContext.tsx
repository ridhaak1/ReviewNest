import { createContext, useContext, useState, useEffect } from "react";
import type { ReactNode } from "react";
import api from "../lib/axios";
import i18n from "../i18n";

export type AppLanguage = "en" | "nl";

interface User {
  id: string;
  name: string;
  email: string;
  phone?: string;
  plan: "starter" | "growth" | "pro";
  language: AppLanguage;
}

interface Business {
  id: string;
  name: string;
  category: string;
  city: string;
}

interface AuthContextType {
  user: User | null;
  business: Business | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (data: RegisterData) => Promise<void>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  changeLanguage: (lang: AppLanguage) => Promise<void>;
  isAuthenticated: boolean;
}

interface RegisterData {
  name: string;
  email: string;
  password: string;
  phone?: string;
  businessName: string;
  category: string;
  city: string;
}

function applyLanguage(lang: AppLanguage) {
  i18n.changeLanguage(lang);
  localStorage.setItem("lang", lang);
}

function parseUser(raw: any): User {
  const lang: AppLanguage =
    raw.language === "nl" ? "nl" : "en";
  return {
    id: raw._id ?? raw.id,
    name: raw.name,
    email: raw.email,
    phone: raw.phone,
    plan: raw.plan,
    language: lang,
  };
}

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [business, setBusiness] = useState<Business | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchMe = async () => {
    try {
      const { data } = await api.get("/auth/me");
      const parsed = parseUser(data.user);
      setUser(parsed);
      setBusiness(data.business);
      // DB language overrides localStorage — works across devices
      applyLanguage(parsed.language);
    } catch {
      // no active session
    }
  };

  useEffect(() => {
    fetchMe().finally(() => setLoading(false));
  }, []);

  const login = async (email: string, password: string) => {
    const { data } = await api.post("/auth/login", { email, password });
    const parsed = parseUser(data.user);
    setUser(parsed);
    setBusiness(data.business);
    applyLanguage(parsed.language);
  };

  const register = async (formData: RegisterData) => {
    const { data } = await api.post("/auth/register", formData);
    const parsed = parseUser(data.user);
    setUser(parsed);
    setBusiness(data.business);
    applyLanguage(parsed.language);
  };

  const refreshUser = async () => {
    await fetchMe();
  };

  const changeLanguage = async (lang: AppLanguage) => {
    applyLanguage(lang);
    setUser((u) => (u ? { ...u, language: lang } : null));
    if (user) {
      await api
        .put("/settings/profile", { name: user.name, language: lang })
        .catch(() => {});
    }
  };

  const logout = async () => {
    await api.post("/auth/logout").catch(() => {});
    setUser(null);
    setBusiness(null);
    window.location.href = "/login";
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        business,
        loading,
        login,
        register,
        logout,
        refreshUser,
        changeLanguage,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
