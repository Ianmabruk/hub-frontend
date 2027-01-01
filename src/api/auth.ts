import { apiJson, apiRequest } from "@/api/client";
import { API_BASE_URL } from "@/api/base";

const BASE = `${API_BASE_URL}/v1/auth`;

export const authApi = {
  register: (body: { email: string; password: string; full_name: string; phone_number?: string; role?: "driver" | "customer" }) =>
    apiJson(`${BASE}/register`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  login: (body: { email: string; password: string }) =>
    apiJson(`${BASE}/login`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  adminLogin: (body: { email: string; password: string }) =>
    apiJson(`${BASE}/admin/login`, {
      method: "POST",
      body: JSON.stringify(body),
    }),
  logout: () =>
    apiRequest(`${BASE}/logout`, { method: "POST" }).then(() => {}),
  refresh: () => apiJson<{ access_token: string }>(`${BASE}/refresh`, { method: "POST" }),
  forgotPassword: (body: { email: string }) =>
    apiJson(`${BASE}/forgot-password`, { method: "POST", body: JSON.stringify(body) }),
  resetPassword: (body: { password: string }) =>
    apiJson(`${BASE}/reset-password`, { method: "POST", body: JSON.stringify(body) }),
  me: () => apiJson(`${BASE}/me`),
  isAuthenticated: () => !!localStorage.getItem("zd_access_token"),
};
