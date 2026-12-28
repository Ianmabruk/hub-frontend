import { Menu, Bell, Sun, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useDriverAppState } from "@/state/useDriverAppState";

export function AdminHeader() {
  const { user, logout } = useAuth();
  const { sidebarOpen, setSidebarOpen } = useDriverAppState();
  return (
    <header className="h-16 border-b border-border-subtle bg-app flex items-center justify-between px-4">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label={sidebarOpen ? "Close admin menu" : "Open admin menu"}
          aria-expanded={sidebarOpen}
          className="flex h-10 w-10 items-center justify-center rounded-xl text-text-muted transition hover:bg-surface hover:text-ink md:hidden"
        >
          <Menu size={20} />
        </button>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-full bg-brand-primary flex items-center justify-center text-[10px] font-bold">
            {(user?.email || "A").charAt(0).toUpperCase()}
          </div>
          <div className="hidden md:flex flex-col">
            <p className="text-sm font-semibold text-ink">{user?.email}</p>
            <p className="text-xs text-text-muted">{user?.role}</p>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <button className="p-2 rounded-md text-text-muted hover:bg-surface hover:text-ink transition">
          <Bell size={20} />
        </button>
        <button className="p-2 rounded-md text-text-muted hover:bg-surface hover:text-ink transition hidden md:block">
          <Sun size={20} />
        </button>
        <button onClick={logout} className="p-2 rounded-md text-danger-delta hover:bg-danger-delta/10 transition">
          <LogOut size={18} />
        </button>
      </div>
    </header>
  );
}
