import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

export function ProtectedRoute({
  children,
  requiredRole,
  requireApproved,
}: {
  children: React.ReactNode;
  requiredRole?: "driver" | "customer";
  requireApproved?: boolean;
}) {
  const { hydrated, accessToken, user, driver } = useAuth();

  if (!hydrated) {
    return null;
  }
  if (!accessToken) {
    return <Navigate to={requiredRole === "customer" ? "/customer/auth" : "/auth"} replace />;
  }
  if (requiredRole && user?.role !== requiredRole) {
    const destination = user?.role === "customer"
      ? "/customer/home"
      : user?.role === "driver"
        ? "/home"
        : "/admin/overview";
    return <Navigate to={destination} replace />;
  }
  if (requireApproved && (!driver || driver.verification_status !== "approved")) {
    return <Navigate to="/driver/verification" replace />;
  }
  return <>{children}</>;
}
