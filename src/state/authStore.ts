import { create } from "zustand";

interface AuthState {
  user: any | null;
  driver: any | null;
  accessToken: string | null;
  isLoading: boolean;
  setAuth: (user: any, driver: any | null, accessToken: string, refreshToken: string) => void;
  setDriver: (driver: any) => void;
  clearAuth: () => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  driver: null,
  accessToken: null,
  isLoading: true,
  setAuth: (user, driver, accessToken, refreshToken) => {
    set({ user, driver, accessToken, isLoading: false });
    localStorage.setItem("zd_access_token", accessToken);
    localStorage.setItem("zd_refresh_token", refreshToken || "");
  },
  setDriver: (driver) => set({ driver }),
  clearAuth: () => {
    set({ user: null, driver: null, accessToken: null, isLoading: false });
    localStorage.removeItem("zd_access_token");
    localStorage.removeItem("zd_refresh_token");
  },
  setLoading: (loading) => set({ isLoading: loading }),
}));
