import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import { Box, ClipboardList, Home, LogOut, MapPinned, UserRound } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

const LINKS = [
  { to: "/customer/home", label: "Home", icon: Home, end: true },
  { to: "/customer/send", label: "Send Parcel", icon: Box },
  { to: "/customer/orders", label: "Deliveries", icon: ClipboardList },
  { to: "/customer/track", label: "Track", icon: MapPinned },
  { to: "/customer/profile", label: "Profile", icon: UserRound },
];

export function CustomerLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const signOut = () => {
    logout();
    navigate("/", { replace: true });
  };

  return (
    <div className="min-h-[100svh] bg-[#F8F9FB]">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] flex-col border-r border-[#ECEEF2] bg-white lg:flex">
        <div className="border-b border-[#ECEEF2] px-6 py-6">
          <Link to="/customer/home" className="inline-flex items-center gap-3" aria-label="Driver's Hub customer home">
            <span className="flex h-11 w-11 items-center justify-center rounded-full bg-[#F5A623]/20">
              <span className="h-4 w-4 rounded-full bg-[#F5A623]" />
            </span>
            <span>
              <span className="block text-lg font-black leading-none tracking-[-0.06em] text-[#111315]">DRIVER'S HUB</span>
              <span className="mt-1 block text-[9px] font-bold tracking-[0.3em] text-[#737B86]">DELIVERY</span>
            </span>
          </Link>
        </div>
        <nav aria-label="Customer navigation" className="flex-1 space-y-1 px-3 py-5">
          {LINKS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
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
          <p className="mb-2 truncate px-4 text-xs font-semibold text-[#414852]">{user?.full_name || user?.email}</p>
          <button type="button" onClick={signOut} className="flex min-h-11 w-full items-center gap-3 rounded-[13px] px-4 text-sm font-semibold text-[#737B86] transition hover:bg-red-50 hover:text-red-700">
            <LogOut size={17} /> Sign out
          </button>
        </div>
      </aside>
      <main className="min-w-0 pb-[calc(82px+env(safe-area-inset-bottom))] lg:ml-[264px] lg:pb-0">
        <Outlet />
      </main>
      <nav
        aria-label="Customer navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-[#ECEEF2] bg-white/95 px-1 pb-[max(env(safe-area-inset-bottom),6px)] pt-1.5 backdrop-blur-xl lg:hidden"
      >
        {LINKS.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} className={({ isActive }) =>
            `flex min-h-14 flex-col items-center justify-center gap-1 rounded-full text-[9px] font-semibold ${isActive ? "bg-[rgba(245,166,35,0.18)] text-[#111315]" : "text-[#8E95A2]"}`
          }>
            <Icon size={17} strokeWidth={1.9} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
