import { NavLink } from "react-router-dom";
import { motion } from "framer-motion";
import { Bell, BarChart3, Home, UserRound, CarFront } from "lucide-react";

const NAV = [
  { href: "/home", label: "Home", icon: Home },
  { href: "/drive", label: "Drive", icon: CarFront },
  { href: "/earnings", label: "Earnings", icon: BarChart3 },
  { href: "/inbox", label: "Inbox", icon: Bell },
  { href: "/account", label: "Account", icon: UserRound },
];

export function BottomNav() {
  return (
    <nav
      aria-label="Driver navigation"
      className="absolute inset-x-0 bottom-0 z-40 border-t border-[#ECEEF2] bg-white/95 px-2 pb-[max(env(safe-area-inset-bottom),8px)] pt-2 backdrop-blur-xl"
    >
      <div className="mx-auto flex h-[54px] max-w-[390px] items-center justify-between gap-1">
        {NAV.map(({ href, label, icon: Icon }) => (
          <NavLink
            key={href}
            to={href}
            className={({ isActive }) =>
              `relative flex h-[48px] min-w-0 flex-1 items-center justify-center rounded-full text-[10px] font-semibold transition-colors ${
                isActive ? "text-[#111315]" : "text-[#8E95A2] hover:text-[#111315]"
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <motion.span
                    layoutId="navPill"
                    className="absolute inset-x-1 inset-y-0 rounded-full bg-[rgba(245,166,35,0.18)]"
                    transition={{ type: "spring", stiffness: 420, damping: 32 }}
                  />
                )}
                <span className="relative flex flex-col items-center gap-1">
                  <Icon size={18} strokeWidth={isActive ? 2.4 : 1.8} />
                  <span>{label}</span>
                </span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
