import { create } from "zustand";

interface AuthState {
  user: any | null;
  driver: any | null;
  accessToken: string | null;
  sessionExpired: boolean;
  isLoading: boolean;
  setAuth: (user: any, driver: any | null, accessToken: string, refreshToken: string) => void;
  setDriver: (driver: any) => void;
  clearAuth: (sessionExpired?: boolean) => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  driver: null,
  accessToken: null,
  sessionExpired: false,
  isLoading: true,
  setAuth: (user, driver, accessToken, refreshToken) => {
    set({ user, driver, accessToken, sessionExpired: false, isLoading: false });
    localStorage.setItem("zd_access_token", accessToken);
    localStorage.setItem("zd_refresh_token", refreshToken || "");
  },
  setDriver: (driver) => set({ driver }),
  clearAuth: (sessionExpired = false) => {
    set({ user: null, driver: null, accessToken: null, sessionExpired, isLoading: false });
    localStorage.removeItem("zd_access_token");
    localStorage.removeItem("zd_refresh_token");
  },
  setLoading: (loading) => set({ isLoading: loading }),
}));
