import { useAuthStore } from "@/state/authStore";
import { authApi } from "@/api/auth";
import { ApiError } from "@/api/client";
import { useEffect, useState } from "react";

export function useAuth() {
  const store = useAuthStore();
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("zd_access_token");
    if (token) {
      authApi.me().then((result: any) => {
        const currentToken = localStorage.getItem("zd_access_token") || token;
        store.setAuth(result.user, result.driver || null, currentToken, localStorage.getItem("zd_refresh_token") || "");
      }).catch((error: unknown) => {
        store.clearAuth(error instanceof ApiError && error.status === 401);
      }).finally(() => setHydrated(true));
    } else {
      setHydrated(true);
    }
  }, []);

  const login = async (email: string, password: string) => {
    const result: any = await authApi.login({ email, password });
    store.setAuth(result.user, result.driver || null, result.access_token, result.refresh_token);
    return result;
  };

  const loginAdmin = async (email: string, password: string) => {
    const result: any = await authApi.adminLogin({ email, password });
    store.setAuth(result.user, null, result.access_token, result.refresh_token);
    return result;
  };

  const register = async (body: { email: string; password: string; full_name: string; phone_number?: string; role?: "driver" | "customer" }) => {
    const result: any = await authApi.register(body);
    store.setAuth(result.user, result.driver || null, result.access_token, result.refresh_token);
    return result;
  };

  const logout = () => {
    store.clearAuth();
  };

  return {
    ...store,
    hydrated,
    login,
    loginAdmin,
    register,
    logout,
  };
}
