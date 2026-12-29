import type { ReactNode } from "react";
import { Link, NavLink } from "react-router-dom";
import { BarChart3, Bell, CarFront, Home, LogOut, UserRound } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";

const LINKS = [
  { to: "/home", label: "Home", icon: Home },
  { to: "/drive", label: "Drive", icon: CarFront },
  { to: "/earnings", label: "Earnings", icon: BarChart3 },
  { to: "/inbox", label: "Inbox", icon: Bell },
  { to: "/account", label: "Account", icon: UserRound },
];

export function DriverLayout({ children, onLogout }: { children: ReactNode; onLogout: () => void }) {
  return (
    <div className="min-h-[100svh] bg-[#F8F9FB]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col border-r border-[#ECEEF2] bg-white lg:flex">
        <div className="border-b border-[#ECEEF2] px-6 py-6">
          <Link to="/home" className="inline-flex items-center gap-3" aria-label="Driver's Hub home">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F5A623]/20">
              <span className="h-4 w-4 rounded-full bg-[#F5A623]" />
            </span>
            <span>
              <span className="block text-lg font-black leading-none tracking-[-0.06em] text-[#111315]">DRIVER'S HUB</span>
              <span className="mt-1 block text-[9px] font-bold tracking-[0.3em] text-[#737B86]">DRIVER</span>
            </span>
          </Link>
        </div>
        <nav aria-label="Main navigation" className="flex-1 space-y-1 px-3 py-5">
          {LINKS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/home"}
              className={({ isActive }) =>
                `flex min-h-12 items-center gap-3 rounded-[14px] px-4 text-sm font-semibold transition-colors ${
                  isActive ? "bg-[#FFF3D9] text-[#111315]" : "text-[#737B86] hover:bg-[#F8F9FB] hover:text-[#111315]"
                }`
              }
            >
              <Icon size={18} strokeWidth={1.9} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-[#ECEEF2] p-4">
          <button
            type="button"
            onClick={onLogout}
            className="flex min-h-11 w-full items-center gap-3 rounded-[13px] px-4 text-sm font-semibold text-[#737B86] transition hover:bg-red-50 hover:text-red-700"
          >
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 pb-24 lg:ml-[264px] lg:pb-0">{children}</main>
      <BottomNav />
    </div>
  );
}
