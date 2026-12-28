import { Outlet } from "react-router-dom";
import { AdminSidebar } from "@/admin/components/AdminSidebar";
import { AdminHeader } from "@/admin/components/AdminHeader";
import { useDriverAppState } from "@/state/useDriverAppState";

export function AdminLayout() {
  const { sidebarOpen, setSidebarOpen } = useDriverAppState();
  return (
    <div className="flex h-[100svh] overflow-hidden bg-[#ECEEF2]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close admin menu"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-[#111315]/35 md:hidden"
        />
      )}
      <div className={`${sidebarOpen ? "fixed inset-y-0 left-0 z-50 flex" : "hidden"} md:static md:z-auto md:flex`}>
        <AdminSidebar />
      </div>
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <AdminHeader />
        <main className="flex-1 overflow-y-auto bg-[#ECEEF2] p-4 sm:p-5 lg:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
