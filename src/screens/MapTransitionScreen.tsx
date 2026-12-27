import { useEffect } from "react";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { CityMapCanvas } from "@/components/CityMapCanvas";
import { TaxiSprite } from "@/components/BrandIcons";

export function MapTransitionScreen({ onFinish }: { onFinish: () => void }) {
  useEffect(() => {
    const timer = window.setTimeout(onFinish, 1100);
    return () => window.clearTimeout(timer);
  }, [onFinish]);

  return (
    <main className="relative h-full w-full overflow-hidden bg-[#F3F4F6]">
      <CityMapCanvas className="h-full w-full" surge={false} />
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="absolute left-1/2 top-[43%] w-[116px] -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_12px_14px_rgba(17,19,21,0.2)]"
      >
        <TaxiSprite className="h-auto w-full" />
      </motion.div>
      <motion.section
        initial={{ y: 32, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2, duration: 0.35 }}
        className="absolute inset-x-4 bottom-5 rounded-[24px] border border-white bg-white/95 p-5 shadow-[0_14px_38px_rgba(17,19,21,0.12)] backdrop-blur"
      >
        <div className="mb-3 flex items-center gap-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-[#F5A623]" />
          <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A06C11]">Getting your dashboard ready</p>
        </div>
        <h1 className="text-lg font-extrabold tracking-[-0.03em] text-[#111315]">Your next trip starts here</h1>
        <p className="mt-1 text-xs text-[#737B86]">Good things are just around the corner.</p>
        <div className="mt-4 h-[3px] overflow-hidden rounded-full bg-[#EEF0F4]">
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 1.1, ease: "easeInOut" }}
            className="h-full rounded-full bg-[#F5A623]"
          />
        </div>
        <button onClick={onFinish} className="mt-4 inline-flex items-center gap-1 text-[11px] font-bold text-[#A06C11]">
          Continue now <ArrowRight size={13} />
        </button>
      </motion.section>
    </main>
  );
}
