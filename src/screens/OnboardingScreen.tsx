import { motion } from "framer-motion";
import { ArrowRight, Clock3, MapPin, WalletCards } from "lucide-react";
import { DriverCarScene } from "@/components/BrandIcons";

type AuthMode = "login" | "register";

export function OnboardingScreen({ onFinish }: { onFinish: (mode: AuthMode) => void }) {
  const perks = [
    { label: "Your hours", icon: Clock3 },
    { label: "Nearby trips", icon: MapPin },
    { label: "Fast payouts", icon: WalletCards },
  ];

  return (
    <main className="flex h-full flex-col overflow-y-auto bg-[#FFFDF8] px-6 pb-8 pt-12 text-[#111315] phone-scroll">
      <header className="flex items-center justify-center gap-2">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F5A623]/15">
          <span className="h-3 w-3 rounded-full bg-[#F5A623]" />
        </span>
        <span className="text-xl font-extrabold tracking-tight">The Hub</span>
        <span className="ml-1 rounded-full bg-[#111315] px-2.5 py-1 text-[9px] font-bold tracking-[0.18em] text-white">DRIVER</span>
      </header>

      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto mt-3 w-full max-w-[340px]"
      >
        <DriverCarScene className="mx-auto h-auto w-full max-w-[340px] drop-shadow-[0_12px_18px_rgba(17,19,21,0.06)]" />
      </motion.div>

      <section className="mx-auto -mt-2 w-full max-w-[350px] text-center">
        <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A06C11]">Your next trip starts here</p>
        <h1 className="mt-2 text-[32px] font-extrabold leading-[1.05] tracking-[-0.04em]">Drive &amp; earn</h1>
        <p className="mx-auto mt-3 max-w-[290px] text-sm leading-6 text-[#68707C]">
          Set your own pace, take trips nearby, and see every payout in one place.
        </p>
      </section>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {perks.map(({ label, icon: Icon }) => (
          <span
            key={label}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#ECEEF2] bg-white px-3 py-2 text-[11px] font-semibold text-[#414852] shadow-[0_3px_10px_rgba(17,19,21,0.04)]"
          >
            <Icon size={13} className="text-[#D78C12]" />
            {label}
          </span>
        ))}
      </div>

      <div className="mx-auto mt-auto flex w-full max-w-[350px] flex-col gap-3 pt-8">
        <button onClick={() => onFinish("register")} className="brand-btn w-full py-3.5">
          Sign Up to Drive <ArrowRight size={17} />
        </button>
        <button
          onClick={() => onFinish("login")}
          className="w-full rounded-[14px] border border-[#ECEEF2] bg-white px-5 py-3.5 text-sm font-semibold text-[#111315] transition hover:bg-[#F8F9FB]"
        >
          Log in
        </button>
        <p className="pt-1 text-center text-[10px] text-[#8E95A2]">Flexible driving, on your terms.</p>
      </div>
    </main>
  );
}
