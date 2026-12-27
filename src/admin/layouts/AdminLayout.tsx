import { Outlet } from "react-router-dom";
import { AdminSidebar } from "@/admin/components/AdminSidebar";
import { AdminHeader } from "@/admin/components/AdminHeader";
import { useDriverAppState } from "@/state/useDriverAppState";

export function AdminLayout() {
  const { sidebarOpen } = useDriverAppState();
  return (
    <div className="flex h-screen bg-[#ECEEF2]">
      <div className={`w-64 bg-app border-r border-border-subtle flex flex-col ${sidebarOpen ? "" : "hidden md:flex"}`}>
        <AdminSidebar />
      </div>
      <div className="flex-1 flex flex-col overflow-hidden">
        <AdminHeader />
        <main className="flex-1 overflow-y-auto bg-[#ECEEF2] p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
