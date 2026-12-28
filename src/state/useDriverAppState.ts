import { create } from "zustand";

interface DriverAppState {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export const useDriverAppState = create<DriverAppState>((set) => ({
  sidebarOpen: false,
  setSidebarOpen: (open) => set({ sidebarOpen: open }),
}));
