import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AdminLayout } from "@/admin/layouts/AdminLayout";
import { AdminOverview } from "@/admin/pages/AdminOverview";
import { DriversManagement } from "@/admin/pages/DriversManagement";
import { TripsManagement } from "@/admin/pages/TripsManagement";
import { EarningsManagement } from "@/admin/pages/EarningsManagement";
import { QuestsManagement } from "@/admin/pages/QuestsManagement";
import { CityMapManagement } from "@/admin/pages/CityMapManagement";
import { AnnouncementsManagement } from "@/admin/pages/AnnouncementsManagement";
import { AppSettings } from "@/admin/pages/AppSettings";
import { IntegrationsSettings } from "@/admin/pages/IntegrationsSettings";
import { AdminUsers } from "@/admin/pages/AdminUsers";
import { AuditLogs } from "@/admin/pages/AuditLogs";
import { useAuth } from "@/hooks/useAuth";
import { AdminLoginPage } from "@/admin/pages/AdminLoginPage";

export function AdminApp() {
  const { hydrated, accessToken, user } = useAuth();
  const location = useLocation();

  if (!hydrated) return null;

  const isAdmin = Boolean(user && String(user.role).includes("admin"));

  if (!accessToken || !isAdmin) {
    return location.pathname === "/admin/login"
      ? <AdminLoginPage />
      : <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;
  }

  if (location.pathname === "/admin/login") {
    return <Navigate to="/admin/overview" replace />;
  }

  return (
    <Routes location={location} key={location.pathname}>
      <Route element={<AdminLayout />}>
        <Route index element={<AdminOverview />} />
        <Route path="overview" element={<AdminOverview />} />
        <Route path="drivers" element={<DriversManagement />} />
        <Route path="trips" element={<TripsManagement />} />
        <Route path="earnings" element={<EarningsManagement />} />
        <Route path="quests" element={<QuestsManagement />} />
        <Route path="map" element={<CityMapManagement />} />
        <Route path="announcements" element={<AnnouncementsManagement />} />
        <Route path="settings" element={<AppSettings />} />
        <Route path="integrations" element={<IntegrationsSettings />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="audit-logs" element={<AuditLogs />} />
      </Route>
      <Route path="*" element={<Navigate to="/admin/overview" replace />} />
    </Routes>
  );
}
