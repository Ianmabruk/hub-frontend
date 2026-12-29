import { NavLink } from "react-router-dom";
import { Layout, Users, Truck, Wallet, Target, Map, Megaphone, Sliders, ShieldAlert, Bell, LogOut } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const ITEMS = [
  { to: "/admin/overview", label: "Overview", icon: Layout },
  { to: "/admin/drivers", label: "Drivers", icon: Users },
  { to: "/admin/trips", label: "Trips", icon: Truck },
  { to: "/admin/earnings", label: "Earnings", icon: Wallet },
  { to: "/admin/quests", label: "Quests", icon: Target },
  { to: "/admin/map", label: "City Map", icon: Map },
  { to: "/admin/announcements", label: "Announcements", icon: Megaphone },
  { to: "/admin/settings", label: "Settings", icon: Sliders },
  { to: "/admin/users", label: "Admin Users", icon: ShieldAlert },
  { to: "/admin/audit-logs", label: "Audit Logs", icon: Bell },
];

export function AdminSidebar() {
  const { user, logout } = useAuth();
  return (
    <aside className="flex h-full w-64 flex-col border-r border-border-subtle bg-app">
      <div className="p-5 border-b border-border-subtle">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-brand-primary flex items-center justify-center">
            <svg width="20" height="20" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M16 2C10.477 2 6 6.477 6 12c0 1.328 0.261 2.59 0.735 3.695L6.2 18.8l2.8 2.8c1.105 0.475 2.367 0.735 3.695 0.735h0c5.523 0 10-4.477 10-10C26 6.477 21.523 2 16 2Z" fill="white" />
            </svg>
          </div>
          <span className="font-bold text-ink text-sm">Driver's Hub Admin</span>
        </div>
        <p className="text-xs text-text-muted mt-1">{user?.role.replace(/_/g, " ").toUpperCase()}</p>
      </div>
      <nav className="flex-1 px-3 space-y-1">
        {ITEMS.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/admin/overview"}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2 rounded-card text-sm transition ${
                  isActive
                    ? "bg-brand-primary text-ink shadow-sm"
                    : "text-text-muted hover:bg-surface hover:text-ink"
                }`
              }
            >
              <Icon size={16} />
              {item.label}
            </NavLink>
          );
        })}
      </nav>
      <div className="p-4 border-t border-border-subtle">
        <button
          className="w-full py-2 rounded-card border border-border-subtle text-xs font-semibold text-danger-delta hover:bg-danger-delta/5 transition"
          onClick={logout}
        >
          <LogOut size={16} className="mr-2" /> Sign out
        </button>
      </div>
    </aside>
  );
}
