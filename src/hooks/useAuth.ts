import { useAuthStore } from "@/state/authStore";
import { authApi } from "@/api/auth";
import { useEffect, useState } from "react";

export function useAuth() {
  const store = useAuthStore();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("zd_access_token");
    if (token) {
      authApi.me().then((result: any) => {
        store.setAuth(result.user, result.driver || null, token, localStorage.getItem("zd_refresh_token") || "");
      }).catch(() => {
        localStorage.removeItem("zd_access_token");
        localStorage.removeItem("zd_refresh_token");
        store.clearAuth();
      }).finally(() => setHydrated(true));
    } else {
      setHydrated(true);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const result: any = await authApi.login({ email, password });
    localStorage.setItem("zd_access_token", result.access_token);
    localStorage.setItem("zd_refresh_token", result.refresh_token);
    store.setAuth(result.user, result.driver || null, result.access_token, result.refresh_token);
    return result;
  };

  const register = async (body: { email: string; password: string; full_name: string; phone_number?: string; role?: "driver" | "customer" }) => {
    const result: any = await authApi.register(body);
    localStorage.setItem("zd_access_token", result.access_token);
    localStorage.setItem("zd_refresh_token", result.refresh_token);
    store.setAuth(result.user, result.driver || null, result.access_token, result.refresh_token);
    return result;
  };

  const logout = () => {
    localStorage.removeItem("zd_access_token");
    localStorage.removeItem("zd_refresh_token");
    store.clearAuth();
  };

  return {
    ...store,
    hydrated,
    login,
    register,
    logout,
  };
}
