import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Package } from "lucide-react";
import { TaxiSprite, ZestPinMark } from "@/components/BrandIcons";

export function LandingPage({ onGetStarted, onSendParcel }: { onGetStarted: () => void; onSendParcel: () => void }) {
  const reduceMotion = useReducedMotion();
  const transition = reduceMotion ? { duration: 0.01 } : undefined;

  return (
    <main className="relative flex min-h-[100svh] overflow-hidden flex-col items-center justify-center bg-[#F4A62A] px-6 pb-32 pt-14 text-[#111315]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-40 top-[12%] h-80 w-80 rounded-full border border-[#111315]/[0.07]" />
        <div className="absolute -right-36 bottom-[10%] h-[28rem] w-[28rem] rounded-full border border-[#111315]/[0.07]" />
        <div className="absolute left-[12%] top-[20%] h-2 w-2 rounded-full bg-white/50" />
        <div className="absolute right-[18%] top-[31%] h-3 w-3 rounded-full bg-[#111315]/10" />
      </div>

      <section className="relative z-10 flex w-full max-w-3xl flex-col items-center text-center">
        <motion.div
          initial={{ opacity: 0, scale: reduceMotion ? 1 : 0.75 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={transition ?? { duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="relative"
        >
          <div className="absolute -inset-6 rounded-full bg-white/20 blur-2xl" aria-hidden="true" />
          <ZestPinMark className="relative h-32 w-28 drop-shadow-[0_14px_16px_rgba(17,19,21,0.12)] sm:h-40 sm:w-36" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: reduceMotion ? 0 : 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={transition ?? { type: "spring", stiffness: 180, damping: 22, delay: 0.35 }}
          className="mt-6"
        >
          <h1 className="text-[clamp(3.5rem,10vw,6.25rem)] font-black leading-[0.88] tracking-[-0.085em]">zest</h1>
          <motion.p
            initial={{ opacity: 0, y: reduceMotion ? 0 : 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={transition ?? { duration: 0.45, delay: 0.62 }}
            className="mt-3 text-xs font-bold tracking-[0.48em] sm:text-sm"
          >
            DRIVER
          </motion.p>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: reduceMotion ? 0 : 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={transition ?? { duration: 0.5, delay: 0.78 }}
          className="mt-7 text-sm font-medium tracking-wide text-[#111315]/75 sm:text-base"
        >
          Your city. Your drive. Your earnings.
        </motion.p>
      </section>

      {!reduceMotion && (
        <motion.div
          aria-hidden="true"
          initial={{ x: "-18vw", opacity: 0, rotate: -3 }}
          animate={{ x: ["-18vw", "3vw", "0vw"], opacity: [0, 1, 1], rotate: [-3, 0, 0] }}
          transition={{ duration: 1.4, times: [0, 0.7, 1], ease: [0.22, 1, 0.36, 1], delay: 0.5 }}
          className="absolute bottom-28 right-[16%] hidden w-24 drop-shadow-[0_12px_12px_rgba(17,19,21,0.16)] sm:block lg:right-[22%]"
        >
          <TaxiSprite className="h-auto w-full" />
        </motion.div>
      )}
      {reduceMotion && (
        <div aria-hidden="true" className="absolute bottom-28 right-[16%] hidden w-24 sm:block lg:right-[22%]">
          <TaxiSprite className="h-auto w-full" />
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: reduceMotion ? 0 : 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={transition ?? { duration: 0.55, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
        className="absolute bottom-9 z-20 flex w-[min(100%-3rem,620px)] flex-col gap-3 min-[420px]:flex-row"
      >
        <motion.button
          type="button"
          onClick={onGetStarted}
          whileHover={reduceMotion ? undefined : { scale: 1.035, y: -2 }}
          whileTap={{ scale: 0.975 }}
          className="inline-flex min-h-14 flex-1 items-center justify-center gap-2 rounded-[16px] bg-[#111315] px-7 text-sm font-bold text-white shadow-[0_12px_28px_rgba(17,19,21,0.2)] transition-shadow hover:shadow-[0_16px_34px_rgba(17,19,21,0.24)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
        >
          Get Started <ArrowRight size={17} />
        </motion.button>
        <motion.button
          type="button"
          onClick={onSendParcel}
          whileHover={reduceMotion ? undefined : { scale: 1.035, y: -2 }}
          whileTap={{ scale: 0.975 }}
          className="inline-flex min-h-14 flex-1 items-center justify-center gap-2 rounded-[16px] border border-[#111315]/10 bg-white/80 px-7 text-sm font-bold text-[#111315] shadow-[0_12px_28px_rgba(17,19,21,0.12)] transition hover:bg-white hover:shadow-[0_16px_34px_rgba(17,19,21,0.18)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111315]"
        >
          <Package size={17} /> Send a Parcel <ArrowRight size={17} />
        </motion.button>
      </motion.div>
    </main>
  );
}
