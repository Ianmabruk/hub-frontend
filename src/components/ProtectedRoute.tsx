import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

export function ProtectedRoute({
  children,
  requiredRole,
}: {
  children: React.ReactNode;
  requiredRole?: "driver" | "customer";
}) {
  const { hydrated, accessToken, user } = useAuth();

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
  return <>{children}</>;
}
