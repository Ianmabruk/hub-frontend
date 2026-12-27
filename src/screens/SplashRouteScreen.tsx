import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { CityMapCanvas } from "@/components/CityMapCanvas";
import { HubPinMark, TaxiSprite } from "@/components/BrandIcons";

type SplashPhase = "splash" | "route" | "lockup";

export function SplashRouteScreen({ onFinish }: { onFinish: () => void }) {
  const [phase, setPhase] = useState<SplashPhase>("splash");

  useEffect(() => {
    const routeTimer = window.setTimeout(() => setPhase("route"), 1800);
    const lockupTimer = window.setTimeout(() => setPhase("lockup"), 2500);
    const finishTimer = window.setTimeout(onFinish, 3200);
    return () => {
      window.clearTimeout(routeTimer);
      window.clearTimeout(lockupTimer);
      window.clearTimeout(finishTimer);
    };
  }, [onFinish]);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <AnimatePresence mode="wait" initial={false}>
        {phase === "splash" ? (
          <motion.div
            key="splash"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="absolute inset-0 flex flex-col items-center justify-center bg-[#F4A62A]"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: [1, 1.05, 1] }}
              transition={{ duration: 0.75, times: [0, 0.55, 1], ease: "easeOut" }}
            >
              <HubPinMark className="h-[92px] w-[80px] drop-shadow-[0_8px_10px_rgba(17,19,21,0.12)]" />
            </motion.div>
            <p className="mt-4 text-[10px] font-bold uppercase tracking-[0.3em] text-[#111315]/70">A brighter way to drive</p>
            <button onClick={onFinish} className="absolute bottom-8 rounded-full bg-[#111315] px-5 py-3 text-xs font-semibold text-white shadow-lg transition hover:bg-[#292C30]">
              Tap to continue
            </button>
          </motion.div>
        ) : (
          <motion.div
            key="map"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
            className="absolute inset-0"
          >
            <CityMapCanvas className="h-full w-full" surge={phase === "lockup"} showTaxi={phase !== "lockup"} />
            {phase === "lockup" ? (
              <motion.div
                initial={{ opacity: 0, y: 14, scale: 0.94 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ type: "spring", stiffness: 190, damping: 20 }}
                className="absolute inset-x-0 top-[22%] flex flex-col items-center"
              >
                <div className="flex items-center gap-2">
                  <span className="text-[54px] font-black leading-none tracking-[-0.075em] text-[#111315]">The Hub</span>
                </div>
                <motion.div
                  initial={{ y: 18, opacity: 0 }}
                  animate={{ y: [18, 0, 0], opacity: [0, 1, 1] }}
                  transition={{ duration: 0.8, times: [0, 0.5, 1], delay: 0.15 }}
                  className="mt-9 w-[142px] drop-shadow-[0_12px_12px_rgba(17,19,21,0.18)]"
                >
                  <TaxiSprite className="h-auto w-full" />
                </motion.div>
                <p className="mt-5 text-xs font-semibold text-[#414852]">Your next trip is closer than you think.</p>
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute left-1/2 top-1/2 w-[144px] -translate-x-1/2 -translate-y-1/2"
              >
                <motion.div animate={{ x: [0, 46, 82], y: [0, -19, -48] }} transition={{ duration: 1, ease: "easeInOut" }}>
                  <TaxiSprite className="h-auto w-full drop-shadow-[0_10px_12px_rgba(17,19,21,0.2)]" />
                </motion.div>
              </motion.div>
            )}
            {phase === "lockup" && (
              <button onClick={onFinish} className="absolute bottom-8 left-1/2 inline-flex -translate-x-1/2 items-center gap-2 rounded-full bg-[#111315] px-5 py-3 text-xs font-semibold text-white shadow-lg transition hover:bg-[#292C30]">
                Continue <ArrowRight size={14} />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
