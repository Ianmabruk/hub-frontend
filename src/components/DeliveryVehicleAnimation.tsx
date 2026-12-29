import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check } from "lucide-react";

export function DeliveryVehicleAnimation({
  bookingId,
  confirmed,
  agreedPriceKsh,
}: {
  bookingId: number;
  confirmed: boolean;
  agreedPriceKsh: number | null;
}) {
  const reduceMotion = useReducedMotion();
  const startedFor = useRef<number | null>(null);
  const [shouldPlay, setShouldPlay] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!confirmed || startedFor.current === bookingId) return;
    startedFor.current = bookingId;
    setFinished(false);
    setShouldPlay(false);
    let alreadyPlayed = false;
    try {
      const key = `drivers-hub-delivery-confirmed-${bookingId}`;
      alreadyPlayed = sessionStorage.getItem(key) === "played";
      if (!alreadyPlayed) sessionStorage.setItem(key, "played");
    } catch {
      alreadyPlayed = false;
    }
    if (alreadyPlayed) {
      setFinished(true);
      return;
    }
    setShouldPlay(true);
    if (reduceMotion) setFinished(true);
  }, [bookingId, confirmed, reduceMotion]);

  if (!confirmed) return null;

  return (
    <section aria-live="polite" className="overflow-hidden rounded-[20px] border border-[#F2D9A9] bg-[#FFFCF5] p-4">
      <p className="flex items-center gap-2 text-xs font-extrabold text-[#78520E]">
        <Check size={15} /> Booking confirmed · {agreedPriceKsh == null ? "agreed price recorded" : `KSh ${agreedPriceKsh.toLocaleString("en-KE")}`}
      </p>
      {shouldPlay && (
        <div className="mt-3 overflow-hidden rounded-xl bg-[#FFF3D9] px-2 py-3">
          <motion.div
            initial={reduceMotion ? false : { x: "-135%" }}
            animate={reduceMotion ? { x: 0 } : { x: "135%" }}
            transition={reduceMotion ? { duration: 0 } : { duration: 2.4, ease: [0.22, 1, 0.36, 1] }}
            onAnimationComplete={() => setFinished(true)}
            className="w-fit"
          >
            <svg width="158" height="72" viewBox="0 0 158 72" role="img" aria-label="Driver's Hub delivery van driving">
              <motion.g
                animate={reduceMotion ? undefined : { y: [0, -1.5, 0, 1, 0] }}
                transition={{ duration: 0.35, repeat: reduceMotion ? 0 : Infinity }}
              >
                <path d="M14 18h82a7 7 0 0 1 7 7v28H14a6 6 0 0 1-6-6V24a6 6 0 0 1 6-6Z" fill="#F4A62A" stroke="#111315" strokeWidth="3" />
                <path d="M103 32h23l18 17v4h-41V32Z" fill="#F4A62A" stroke="#111315" strokeWidth="3" strokeLinejoin="round" />
                <path d="M109 36h15l11 11h-26V36Z" fill="#EAF4FF" stroke="#111315" strokeWidth="2" strokeLinejoin="round" />
                <path d="M20 26h18v13H20z" fill="#111315" />
                <path d="M43 26h18v13H43z" fill="#111315" />
                <text x="66" y="36" fill="#111315" fontSize="6" fontWeight="800">DRIVER'S HUB</text>
                {[37, 122].map((cx) => (
                  <motion.g
                    key={cx}
                    animate={reduceMotion ? undefined : { rotate: 360 }}
                    style={{ transformOrigin: `${cx}px 54px` }}
                    transition={{ duration: 0.55, repeat: reduceMotion ? 0 : Infinity, ease: "linear" }}
                  >
                    <circle cx={cx} cy="54" r="10" fill="#111315" />
                    <path d={`M${cx} 46v16M${cx - 8} 54h16`} stroke="#FFF3D9" strokeWidth="2" />
                    <circle cx={cx} cy="54" r="3" fill="#F4A62A" />
                  </motion.g>
                ))}
              </motion.g>
            </svg>
          </motion.div>
        </div>
      )}
      <p className="mt-2 text-[10px] text-[#78520E]">
        {finished ? "Your confirmed delivery details are ready." : "Preparing your confirmed delivery…"}
      </p>
    </section>
  );
}
