import { lazy, Suspense, type ReactNode } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import { DriverLayout } from "@/components/DriverLayout";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { AppErrorBoundary } from "@/components/AppErrorBoundary";
import { LandingPage } from "@/screens/LandingPage";
import { useAuth } from "@/hooks/useAuth";

const AuthPage = lazy(() => import("@/screens/AuthPage").then((module) => ({ default: module.AuthPage })));
const HomeDashboardScreen = lazy(() => import("@/screens/HomeDashboardScreen").then((module) => ({ default: module.HomeDashboardScreen })));
const SecondaryTabsScreen = lazy(() => import("@/screens/SecondaryTabsScreen").then((module) => ({ default: module.SecondaryTabsScreen })));
const DriverVerificationScreen = lazy(() => import("@/screens/DriverVerificationScreen").then((module) => ({ default: module.DriverVerificationScreen })));
const AdminApp = lazy(() => import("@/admin/AdminApp").then((module) => ({ default: module.AdminApp })));
const CustomerLayout = lazy(() => import("@/customer/CustomerLayout").then((module) => ({ default: module.CustomerLayout })));
const CustomerHomePage = lazy(() => import("@/customer/CustomerPages").then((module) => ({ default: module.CustomerHomePage })));
const ParcelBookingPage = lazy(() => import("@/customer/CustomerPages").then((module) => ({ default: module.ParcelBookingPage })));
const CustomerOrdersPage = lazy(() => import("@/customer/CustomerPages").then((module) => ({ default: module.CustomerOrdersPage })));
const CustomerTrackingPage = lazy(() => import("@/customer/CustomerPages").then((module) => ({ default: module.CustomerTrackingPage })));
const CustomerOrderDetailPage = lazy(() => import("@/customer/CustomerPages").then((module) => ({ default: module.CustomerOrderDetailPage })));
const CustomerProfilePage = lazy(() => import("@/customer/CustomerPages").then((module) => ({ default: module.CustomerProfilePage })));

export default function App() {
  const { hydrated, logout, accessToken, user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  if (!hydrated && location.pathname !== "/") {
    return (
      <div className="flex min-h-[100svh] items-center justify-center bg-[#F4A62A]">
        <div className="h-10 w-10 animate-pulse rounded-full bg-[#111315]/15" aria-label="Loading Driver's Hub" />
      </div>
    );
  }

  const openDashboard = (role?: string) => {
    navigate(role === "customer" ? "/customer/home" : role && role.includes("admin") ? "/admin/overview" : "/home", { replace: true });
  };
  const authPage = (
    initialMode: "login" | "register",
    accountType: "driver" | "customer" = "driver",
    afterLogin?: string,
  ) => (
    <AuthPage
      initialMode={initialMode}
      accountType={accountType}
      onLogin={(role) => {
        if (afterLogin && role === "customer") {
          navigate(afterLogin, { replace: true });
          return;
        }
        openDashboard(role);
      }}
    />
  );
  const authQueryMode = new URLSearchParams(location.search).get("mode");
  const customerAuthNext = new URLSearchParams(location.search).get("next") === "/customer/send"
    ? "/customer/send"
    : undefined;
  const driverPage = (page: ReactNode) => (
    <ProtectedRoute requiredRole="driver" requireApproved>
      <DriverLayout onLogout={logout}>{page}</DriverLayout>
    </ProtectedRoute>
  );

  return (
    <div className="min-h-screen bg-white font-sans text-ink">
      <MotionConfig reducedMotion="user" transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            className="min-h-screen"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
          >
            <AppErrorBoundary key={location.pathname}>
              <Suspense fallback={<RouteLoading />}>
                <Routes location={location}>
                <Route
                  path="/"
                  element={
                    <LandingPage
                      onGetStarted={() => navigate("/driver/dashboard")}
                      onSendParcel={() => navigate(
                        accessToken && user?.role === "customer"
                          ? "/customer/send"
                          : "/customer/auth?next=%2Fcustomer%2Fsend",
                      )}
                    />
                  }
                />
                <Route path="/auth" element={authPage(authQueryMode === "register" ? "register" : "login")} />
                <Route path="/driver/login" element={authPage("login", "driver")} />
                <Route path="/driver/register" element={authPage("register", "driver")} />
                <Route path="/driver/dashboard" element={driverPage(<Navigate to="/home" replace />)} />
                <Route
                  path="/driver/verification"
                  element={
                    <ProtectedRoute requiredRole="driver">
                      <DriverLayout onLogout={logout}>
                        <DriverVerificationScreen />
                      </DriverLayout>
                    </ProtectedRoute>
                  }
                />
                <Route path="/login" element={authPage("login")} />
                <Route path="/signup" element={authPage("register")} />
                <Route path="/customer/auth" element={authPage("login", "customer", customerAuthNext)} />
                <Route path="/customer/signup" element={authPage("register", "customer")} />
                <Route path="/onboarding" element={<Navigate to="/signup" replace />} />
                <Route
                  path="/customer"
                  element={
                    <ProtectedRoute requiredRole="customer">
                      <CustomerLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="home" replace />} />
                  <Route path="home" element={<CustomerHomePage />} />
                  <Route path="send" element={<ParcelBookingPage />} />
                  <Route path="orders" element={<CustomerOrdersPage />} />
                  <Route path="orders/:orderId" element={<CustomerOrderDetailPage />} />
                  <Route path="track/:reference?" element={<CustomerTrackingPage />} />
                  <Route path="profile" element={<CustomerProfilePage />} />
                </Route>
                <Route path="/home" element={driverPage(<HomeDashboardScreen onLogout={logout} />)} />
                <Route path="/drive" element={driverPage(<SecondaryTabsScreen initialTab="drive" onLogout={logout} />)} />
                <Route path="/earnings" element={driverPage(<SecondaryTabsScreen initialTab="earnings" onLogout={logout} />)} />
                <Route path="/inbox" element={driverPage(<SecondaryTabsScreen initialTab="inbox" onLogout={logout} />)} />
                <Route path="/account" element={driverPage(<SecondaryTabsScreen initialTab="account" onLogout={logout} />)} />
                <Route path="/secondary" element={<Navigate to="/earnings" replace />} />
                <Route path="/map-transition" element={<Navigate to="/drive" replace />} />
                <Route path="/admin/*" element={<AdminApp />} />
                <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </Suspense>
            </AppErrorBoundary>
          </motion.div>
        </AnimatePresence>
      </MotionConfig>
    </div>
  );
}

function RouteLoading() {
  return (
    <div className="flex min-h-[100svh] items-center justify-center bg-[#F8F9FB]">
      <div className="h-8 w-8 animate-pulse rounded-full bg-[#F5A623]/50" aria-label="Loading page" />
    </div>
  );
}
