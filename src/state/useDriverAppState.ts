import { create } from "zustand";

interface DriverAppState {
  viewMode: "phone" | "full";
  setViewMode: (mode: "phone" | "full") => void;
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export const useDriverAppState = create<DriverAppState>((set) => ({
  viewMode: "phone",
  setViewMode: (mode) => set({ viewMode: mode }),
  sidebarOpen: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}));
