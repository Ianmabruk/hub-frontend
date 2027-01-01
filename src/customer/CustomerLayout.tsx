import { useState } from "react";
import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Box, ClipboardList, Home, LogOut, MapPinned, UserRound } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { notificationsApi } from "@/api/notifications";
import type { Notification } from "@/types";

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
        <div className="relative z-20 flex justify-end px-4 pt-3 sm:px-6">
          <CustomerNotificationCenter />
        </div>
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

function CustomerNotificationCenter() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);
  const notifications = useQuery({
    queryKey: ["customer", "notifications"],
    queryFn: () => notificationsApi.list(10),
    refetchInterval: 5000,
    refetchIntervalInBackground: false,
  });
  const markRead = useMutation({
    mutationFn: (id: number) => notificationsApi.markRead(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["customer", "notifications"] }),
  });
  const unreadCount = notifications.data?.unread_count ?? 0;

  const openNotification = (notification: Notification) => {
    if (!notification.read_at) markRead.mutate(notification.id);
    setOpen(false);
    if (notification.resource_type === "parcel" && notification.resource_id) {
      navigate(`/customer/orders/${notification.resource_id}`);
    }
  };

  return (
    <div className="relative">
      <button
        type="button"
        aria-label={`Notifications${unreadCount ? `, ${unreadCount} unread` : ""}`}
        aria-expanded={open}
        aria-controls="customer-notifications"
        onClick={() => setOpen((value) => !value)}
        className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#ECEEF2] bg-white text-[#414852] shadow-sm"
      >
        <Bell size={17} />
        {unreadCount > 0 && <span className="absolute -right-1 -top-1 min-w-4 rounded-full bg-[#D94B4B] px-1 text-center text-[9px] font-bold leading-4 text-white">{unreadCount > 9 ? "9+" : unreadCount}</span>}
      </button>
      {open && (
        <section id="customer-notifications" aria-label="Notifications" className="absolute right-0 top-12 w-[min(360px,calc(100vw-2rem))] rounded-[18px] border border-[#ECEEF2] bg-white p-3 shadow-[0_16px_40px_rgba(17,19,21,0.16)]">
          <div className="flex items-center justify-between px-1 pb-2">
            <h2 className="text-xs font-extrabold text-[#111315]">Notifications</h2>
            <span className="text-[9px] text-[#737B86]">{unreadCount} unread</span>
          </div>
          {notifications.error ? (
            <div role="alert" className="p-3 text-[10px] text-red-700">
              <p>{notifications.error.message}</p>
              <button type="button" onClick={() => void notifications.refetch()} className="mt-2 font-bold underline">Retry</button>
            </div>
          ) : notifications.isLoading ? (
            <p className="p-3 text-[10px] text-[#737B86]">Loading notifications…</p>
          ) : notifications.data?.items.length ? (
            <ul className="max-h-80 space-y-1 overflow-y-auto">
              {notifications.data.items.map((notification) => (
                <li key={notification.id}>
                  <button type="button" onClick={() => openNotification(notification)} className={`w-full rounded-xl p-3 text-left ${notification.read_at ? "bg-white hover:bg-[#F8F9FB]" : "bg-[#FFFCF5] hover:bg-[#FFF6E5]"}`}>
                    <span className="flex items-start justify-between gap-2">
                      <span className="text-[10px] font-bold text-[#111315]">{notification.title}</span>
                      {!notification.read_at && <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#F5A623]" />}
                    </span>
                    {notification.message && <span className="mt-1 block text-[9px] leading-4 text-[#737B86]">{notification.message}</span>}
                    <time className="mt-1 block text-[8px] text-[#9299A3]" dateTime={notification.created_at}>{new Date(notification.created_at).toLocaleString()}</time>
                  </button>
                </li>
              ))}
            </ul>
          ) : <p className="p-3 text-[10px] text-[#737B86]">You’re all caught up.</p>}
          {markRead.error && <p role="alert" className="px-2 pt-2 text-[9px] text-red-700">{markRead.error.message}</p>}
        </section>
      )}
    </div>
  );
}
