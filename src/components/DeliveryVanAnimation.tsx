import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";
import deliveryVan from "@/assets/delivery-van.webp";

export function DeliveryVanAnimation({
  confirmationText,
  travelDuration = 1.65,
}: {
  confirmationText?: string;
  travelDuration?: number;
}) {
  const reduceMotion = useReducedMotion();
  const confirmationDelay = travelDuration > 1.65 ? travelDuration : 1.45;
  const travelEase = travelDuration > 1.65 ? [0.45, 0, 0.55, 1] as const : [0.22, 1, 0.36, 1] as const;

  return (
    <div className="pointer-events-none w-full">
      <div aria-hidden="true" className="relative h-[72px] w-full overflow-hidden sm:h-24 lg:h-32">
        <motion.div
          initial={reduceMotion ? false : { x: "-110vw", opacity: 0 }}
          animate={{ x: "58vw", opacity: 1 }}
          transition={reduceMotion ? { duration: 0.01 } : { duration: travelDuration, ease: travelEase }}
          className="absolute inset-y-0 left-0 flex items-center"
        >
          <img
            src={deliveryVan}
            alt=""
            draggable={false}
            loading="eager"
            decoding="async"
            className="h-auto w-28 select-none drop-shadow-[0_8px_7px_rgba(17,19,21,0.2)] sm:w-40 lg:w-52"
          />
        </motion.div>
        <motion.span
          initial={reduceMotion ? false : { opacity: 0, scale: 0.7 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={reduceMotion ? { duration: 0.01 } : { duration: 0.3, delay: confirmationDelay, ease: [0.22, 1, 0.36, 1] }}
          className="absolute inset-y-0 right-[3%] flex items-center sm:right-[13%]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-emerald-700 shadow-[0_4px_12px_rgba(17,19,21,0.18)] sm:h-9 sm:w-9">
            <Check size={19} strokeWidth={3} />
          </span>
        </motion.span>
      </div>
      {confirmationText && (
        <motion.p
          role="status"
          aria-live="polite"
          initial={reduceMotion ? false : { opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={reduceMotion ? { duration: 0.01 } : { duration: 0.25, delay: 1.55 }}
          className="mt-2 text-center text-lg font-extrabold tracking-tight text-[#111315] sm:text-xl"
        >
          {confirmationText}
        </motion.p>
      )}
    </div>
  );
}
