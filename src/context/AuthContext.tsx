"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import { apiFetch, clearToken, getToken, setToken } from "@/lib/api";

export interface UserProfile {
  _id: string;
  name: string;
  email: string;
  profileImage: string;
  phone?: string;
  address?: string;
  role: "admin" | "user" | "seller";
  sellerStatus?: "pending" | "approved" | "rejected";
  businessName?: string;
  businessDescription?: string;
  wishlist?: string[];
}

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<UserProfile>;
  register: (payload: Record<string, unknown>) => Promise<UserProfile>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const token = getToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return;
    }
    try {
      const data = await apiFetch<{ success: boolean; user: UserProfile }>("/auth/me");
      setUser(data.user);
    } catch {
      clearToken();
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = async (email: string, password: string): Promise<UserProfile> => {
    const data = await apiFetch<{ success: boolean; token: string; user: UserProfile }>(
      "/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      }
    );
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const register = async (payload: Record<string, unknown>): Promise<UserProfile> => {
    const data = await apiFetch<{ success: boolean; token: string; user: UserProfile }>(
      "/auth/register",
      {
        method: "POST",
        body: JSON.stringify(payload),
      }
    );
    setToken(data.token);
    setUser(data.user);
    return data.user;
  };

  const logout = () => {
    clearToken();
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
