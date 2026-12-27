import type { ReactNode } from "react";
import { AnimatePresence, motion, MotionConfig } from "framer-motion";
import { Monitor } from "lucide-react";
import { Routes, Route, Navigate, useLocation, useNavigate } from "react-router-dom";
import { AdminApp } from "@/admin/AdminApp";
import { BottomNav } from "@/components/BottomNav";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { HubLogoMark } from "@/components/HubLogoMark";
import { AuthSheetScreen } from "@/screens/AuthSheetScreen";
import { HomeDashboardScreen } from "@/screens/HomeDashboardScreen";
import { MapTransitionScreen } from "@/screens/MapTransitionScreen";
import { OnboardingScreen } from "@/screens/OnboardingScreen";
import { SecondaryTabsScreen } from "@/screens/SecondaryTabsScreen";
import { SplashRouteScreen } from "@/screens/SplashRouteScreen";
import { useAuth } from "@/hooks/useAuth";
import { useDriverAppState } from "@/state/useDriverAppState";

export default function App() {
  const { hydrated, logout } = useAuth();
  const { viewMode, setViewMode } = useDriverAppState();
  const location = useLocation();
  const navigate = useNavigate();

  if (!hydrated) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-canvas">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-white shadow-card">
          <HubLogoMark size={32} />
        </div>
      </div>
    );
  }

  const isAdminRoute = location.pathname.startsWith("/admin");

  return (
    <div className="min-h-screen bg-app font-sans text-ink">
      <MotionConfig transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={location.pathname}
            className="min-h-screen"
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
          >
            <Routes location={location}>
              {!isAdminRoute ? (
                <>
                  <Route
                    path="/"
                    element={
                      <PhoneFrame viewMode={viewMode} setViewMode={setViewMode}>
                        <SplashRouteScreen onFinish={() => navigate("/onboarding")} />
                      </PhoneFrame>
                    }
                  />
                  <Route
                    path="/onboarding"
                    element={
                      <PhoneFrame viewMode={viewMode} setViewMode={setViewMode}>
                        <OnboardingScreen onFinish={(mode) => navigate(`/auth?mode=${mode}`)} />
                      </PhoneFrame>
                    }
                  />
                  <Route
                    path="/auth"
                    element={
                      <PhoneFrame viewMode={viewMode} setViewMode={setViewMode}>
                        <AuthSheetScreen onLogin={() => navigate("/home")} />
                      </PhoneFrame>
                    }
                  />
                  <Route
                    path="/map-transition"
                    element={
                      <PhoneFrame viewMode={viewMode} setViewMode={setViewMode}>
                        <MapTransitionScreen onFinish={() => navigate("/home")} />
                      </PhoneFrame>
                    }
                  />
                  <Route
                    path="/home"
                    element={
                      <ProtectedRoute>
                        <PhoneFrame viewMode={viewMode} setViewMode={setViewMode} showBottomNav>
                          <HomeDashboardScreen onLogout={logout} />
                        </PhoneFrame>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/drive"
                    element={
                      <ProtectedRoute>
                        <PhoneFrame viewMode={viewMode} setViewMode={setViewMode} showBottomNav>
                          <SecondaryTabsScreen initialTab="drive" onLogout={logout} />
                        </PhoneFrame>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/earnings"
                    element={
                      <ProtectedRoute>
                        <PhoneFrame viewMode={viewMode} setViewMode={setViewMode} showBottomNav>
                          <SecondaryTabsScreen initialTab="earnings" onLogout={logout} />
                        </PhoneFrame>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/inbox"
                    element={
                      <ProtectedRoute>
                        <PhoneFrame viewMode={viewMode} setViewMode={setViewMode} showBottomNav>
                          <SecondaryTabsScreen initialTab="inbox" onLogout={logout} />
                        </PhoneFrame>
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/account"
                    element={
                      <ProtectedRoute>
                        <PhoneFrame viewMode={viewMode} setViewMode={setViewMode} showBottomNav>
                          <SecondaryTabsScreen initialTab="account" onLogout={logout} />
                        </PhoneFrame>
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/secondary" element={<Navigate to="/earnings" replace />} />
                  <Route path="*" element={<Navigate to="/" replace />} />
                </>
              ) : (
                <>
                  <Route path="/admin" element={<AdminApp />} />
                  <Route path="/admin/*" element={<AdminApp />} />
                </>
              )}
            </Routes>
          </motion.div>
        </AnimatePresence>
      </MotionConfig>
    </div>
  );
}

interface PhoneFrameProps {
  viewMode: "phone" | "full";
  setViewMode: (mode: "phone" | "full") => void;
  showBottomNav?: boolean;
  children: ReactNode;
}

function PhoneFrame({ viewMode, setViewMode, showBottomNav = false, children }: PhoneFrameProps) {
  const isDesktop = typeof window !== "undefined" && window.innerWidth >= 768;

  if (viewMode === "phone" && isDesktop) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-6">
        <div className="relative h-[min(956px,calc(100dvh-48px))] w-[430px] max-w-full rounded-[44px] border border-white/80 bg-[#111315] p-[8px] shadow-frame">
          <div className="phone-viewport relative h-full w-full overflow-hidden bg-app">
            <button
              onClick={() => setViewMode("full")}
              className="absolute right-3 top-3 z-50 flex h-9 w-9 items-center justify-center rounded-full border border-border-subtle bg-white/90 text-brand-primary shadow-card backdrop-blur transition hover:bg-surface"
              title="Full-bleed web mode"
              aria-label="Switch to full-bleed web mode"
            >
              <Monitor size={16} />
            </button>
            {children}
            {showBottomNav && <BottomNav />}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[100dvh] w-full overflow-hidden bg-app">
      {viewMode === "full" && (
        <button
          onClick={() => setViewMode("phone")}
          className="absolute right-4 top-4 z-50 flex h-10 w-10 items-center justify-center rounded-full border border-border-subtle bg-white/90 text-brand-primary shadow-card backdrop-blur transition hover:bg-surface"
          title="Phone preview"
          aria-label="Switch to phone preview"
        >
          <Monitor size={17} />
        </button>
      )}
      {children}
      {showBottomNav && <BottomNav />}
    </div>
  );
}
