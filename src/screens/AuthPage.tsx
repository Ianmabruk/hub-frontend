import { useState, type FormEventHandler, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, LockKeyhole, Mail, Package, Phone, UserRound } from "lucide-react";
import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { DriversHubMark } from "@/components/BrandIcons";
import { CityMapCanvas } from "@/components/CityMapCanvas";
import { authApi } from "@/api/auth";
import { useAuth } from "@/hooks/useAuth";

const loginSchema = z.object({
  email: z.string().email("Enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});
const registerSchema = loginSchema.extend({
  full_name: z.string().min(2, "Enter your full name"),
  phone_number: z.string().optional(),
});

type LoginValues = z.infer<typeof loginSchema>;
type RegisterValues = z.infer<typeof registerSchema>;
type AuthMode = "login" | "register" | "forgot";

export function AuthPage({
  initialMode = "login",
  accountType = "driver",
  onLogin,
}: {
  initialMode?: "login" | "register";
  accountType?: "driver" | "customer";
  onLogin: (role?: string) => void;
}) {
  const { login, register: createAccount, hydrated } = useAuth();
  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loginForm = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });
  const registerForm = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { email: "", password: "", full_name: "", phone_number: "" },
  });

  const submitLogin = loginForm.handleSubmit(async (values) => {
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      const result = await login(values.email, values.password);
      onLogin(result.user?.role);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to sign in. Please try again.");
    } finally {
      setSubmitting(false);
    }
  });

  const submitRegister = registerForm.handleSubmit(async (values) => {
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      const result = await createAccount({ ...values, role: accountType });
      onLogin(result.user?.role);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to create your account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  });

  const sendReset = async (email: string) => {
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      await authApi.forgotPassword({ email });
      setNotice("If an account exists for this email, reset instructions will be sent.");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to request a password reset.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!hydrated) return null;

  return (
    <main className="grid min-h-[100svh] bg-[#F8F9FB] lg:grid-cols-[minmax(0,1.1fr)_minmax(480px,0.9fr)]">
      <section className="relative hidden min-h-[100svh] overflow-hidden bg-[#F4A62A] p-10 lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="relative z-10 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/40">
            <DriversHubMark className="h-9 w-8" />
          </span>
          <span className="text-xl font-black tracking-tight">DRIVER'S HUB <span className="ml-1 text-[10px] tracking-[0.3em]">{accountType === "customer" ? "DELIVERY" : "DRIVER"}</span></span>
        </div>
        <div className="relative z-10 max-w-2xl pb-12">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-[#111315]/65">{accountType === "customer" ? "Your city. Your delivery." : "Your city. Your drive."}</p>
          <h1 className="mt-4 max-w-xl text-5xl font-black leading-[1.02] tracking-[-0.06em] xl:text-6xl">{accountType === "customer" ? "Send it across town. We’ll take it from here." : "Get out there. We’ll take it from here."}</h1>
          <p className="mt-5 max-w-md text-base leading-7 text-[#111315]/70">{accountType === "customer" ? "Book a parcel delivery, see its route and price, and keep up with every status update." : "Sign in to manage trips, track your earnings, and stay connected on the road."}</p>
          {accountType === "customer" ? (
            <div className="mt-9 flex h-[250px] items-center gap-5 rounded-[26px] border border-white/50 bg-white/30 p-6 shadow-[0_20px_50px_rgba(17,19,21,0.1)] xl:h-[310px]">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[20px] bg-[#F5A623] text-[#111315] shadow-[0_8px_20px_rgba(17,19,21,0.12)]"><Package size={28} /></span>
              <div>
                <p className="text-sm font-extrabold text-[#111315]">Pickup to doorstep</p>
                <p className="mt-2 max-w-xs text-xs leading-5 text-[#111315]/65">Choose your locations, review the real driving route, and confirm the delivery fee before placing an order.</p>
              </div>
            </div>
          ) : (
            <div className="mt-9 h-[250px] overflow-hidden rounded-[26px] border border-white/50 bg-white/30 shadow-[0_20px_50px_rgba(17,19,21,0.1)] xl:h-[310px]">
              <CityMapCanvas className="h-full w-full" compact />
            </div>
          )}
        </div>
        <p className="relative z-10 text-[10px] font-medium tracking-wide text-[#111315]/55">{accountType === "customer" ? "Send parcels with Driver's Hub" : "Drive with Driver's Hub"}</p>
        <div aria-hidden="true" className="absolute -bottom-28 -right-20 h-[480px] w-[480px] rounded-full border border-[#111315]/10" />
      </section>

      <section className="flex min-h-[100svh] flex-col justify-center px-5 py-8 sm:px-10 lg:px-12 xl:px-16">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto w-full max-w-[460px]"
        >
          <header className="mb-8 flex items-center justify-between gap-3 lg:mb-10">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5A623]/15 lg:hidden">
                <DriversHubMark className="h-7 w-6" />
              </span>
              <span className="text-[11px] font-extrabold tracking-[0.18em] text-[#111315] lg:hidden">{accountType === "customer" ? "DRIVER'S HUB DELIVERY" : "DRIVER'S HUB"}</span>
            </div>
            <div className="flex rounded-full bg-[#F3F4F6] p-1">
              <ModeButton active={mode === "login"} onClick={() => { setMode("login"); setError(null); }}>
                Log in
              </ModeButton>
              <ModeButton active={mode === "register"} onClick={() => { setMode("register"); setError(null); }}>
                Sign up
              </ModeButton>
            </div>
          </header>

          <h1 className="text-[30px] font-extrabold leading-tight tracking-[-0.04em] text-[#111315] sm:text-[34px]">
            {mode === "forgot" ? "Reset your password" : mode === "login" ? "Welcome back" : accountType === "customer" ? "Create your customer account" : "Create your driver account"}
          </h1>
          <p className="mt-2 text-sm leading-6 text-[#737B86]">
            {mode === "forgot"
              ? "Enter the email on your account to request a password reset."
              : mode === "login"
                ? accountType === "customer" ? "Log in to book a delivery or check your parcel’s progress." : "Log in to get back on the road."
                : accountType === "customer" ? "Create an account to book and track your deliveries." : "A few details and you’ll be ready to get started."}
          </p>

          <AnimatePresence mode="wait" initial={false}>
            {mode === "login" && (
              <motion.div key="login" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                <LoginPanel
                  form={loginForm}
                  onSubmit={submitLogin}
                  showPassword={showPassword}
                  setShowPassword={setShowPassword}
                  submitting={submitting}
                  onForgot={() => { setMode("forgot"); setError(null); }}
                />
              </motion.div>
            )}
            {mode === "register" && (
              <motion.div key="register" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                <RegisterPanel
                  form={registerForm}
                  onSubmit={submitRegister}
                  showPassword={showPassword}
                  setShowPassword={setShowPassword}
                  submitting={submitting}
                  customer={accountType === "customer"}
                />
              </motion.div>
            )}
            {mode === "forgot" && (
              <motion.div key="forgot" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>
                <ForgotPanel
                  submitting={submitting}
                  onSubmit={sendReset}
                  onBack={() => { setMode("login"); setError(null); }}
                />
              </motion.div>
            )}
          </AnimatePresence>

          {error && <p role="alert" className="mt-4 rounded-xl border border-red-100 bg-red-50 px-3 py-2.5 text-xs font-medium text-red-700">{error}</p>}
          {notice && <p role="status" className="mt-4 rounded-xl border border-green-100 bg-green-50 px-3 py-2.5 text-xs font-medium text-green-700">{notice}</p>}

          <p className="mt-7 text-center text-xs text-[#737B86]">
            {mode === "register" ? "Already have an account?" : accountType === "customer" ? "New to Driver's Hub delivery?" : "New to driving with Driver's Hub?"}{" "}
            <button
              type="button"
              onClick={() => { setMode(mode === "register" ? "login" : "register"); setError(null); }}
              className="font-bold text-[#A06C11] hover:underline"
            >
              {mode === "register" ? "Log in" : "Sign up"}
            </button>
          </p>
        </motion.div>
      </section>
    </main>
  );
}

function ModeButton({ active, onClick, children }: { active: boolean; onClick: () => void; children: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-full px-3 py-1.5 text-[10px] font-semibold transition ${active ? "bg-white text-[#111315] shadow-sm" : "text-[#737B86]"}`}
    >
      {children}
    </button>
  );
}

function LoginPanel({
  form,
  onSubmit,
  showPassword,
  setShowPassword,
  submitting,
  onForgot,
}: {
  form: UseFormReturn<LoginValues>;
  onSubmit: FormEventHandler<HTMLFormElement>;
  showPassword: boolean;
  setShowPassword: (show: boolean) => void;
  submitting: boolean;
  onForgot: () => void;
}) {
  return (
    <form onSubmit={onSubmit} className="mt-6 space-y-4">
      <Field label="Email address" icon={<Mail size={16} />}>
        <input {...form.register("email")} autoComplete="email" type="email" className="auth-input" placeholder="you@example.com" />
      </Field>
      {form.formState.errors.email && <FieldError message={form.formState.errors.email.message} />}
      <Field label="Password" icon={<LockKeyhole size={16} />}>
        <input
          {...form.register("password")}
          autoComplete="current-password"
          type={showPassword ? "text" : "password"}
          className="auth-input pr-11"
          placeholder="Enter your password"
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#9299A3] hover:text-[#111315]"
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </Field>
      {form.formState.errors.password && <FieldError message={form.formState.errors.password.message} />}
      <div className="flex items-center justify-between pt-0.5">
        <label className="flex items-center gap-2 text-[11px] text-[#68707C]">
          <input type="checkbox" className="h-4 w-4 rounded border-[#D1D5DB] accent-[#F5A623]" /> Remember me
        </label>
        <button type="button" onClick={onForgot} className="text-[11px] font-semibold text-[#A06C11] hover:underline">
          Forgot Password?
        </button>
      </div>
      <button type="submit" disabled={submitting} className="brand-btn mt-1 w-full">
        {submitting ? "Signing in…" : "Log in"}
      </button>
    </form>
  );
}

function RegisterPanel({
  form,
  onSubmit,
  showPassword,
  setShowPassword,
  submitting,
  customer,
}: {
  form: UseFormReturn<RegisterValues>;
  onSubmit: FormEventHandler<HTMLFormElement>;
  showPassword: boolean;
  setShowPassword: (show: boolean) => void;
  submitting: boolean;
  customer: boolean;
}) {
  return (
    <form onSubmit={onSubmit} className="mt-5 space-y-3">
      <Field label="Full name" icon={<UserRound size={16} />}>
        <input {...form.register("full_name")} autoComplete="name" className="auth-input" placeholder="Your full name" />
      </Field>
      {form.formState.errors.full_name && <FieldError message={form.formState.errors.full_name.message} />}
      <Field label="Email address" icon={<Mail size={16} />}>
        <input {...form.register("email")} autoComplete="email" type="email" className="auth-input" placeholder="you@example.com" />
      </Field>
      {form.formState.errors.email && <FieldError message={form.formState.errors.email.message} />}
      <Field label="Phone number" icon={<Phone size={16} />}>
        <input {...form.register("phone_number")} autoComplete="tel" type="tel" className="auth-input" placeholder={customer ? "+254 7XX XXX XXX" : "+1 555 000 0000"} />
      </Field>
      <Field label="Password" icon={<LockKeyhole size={16} />}>
        <input
          {...form.register("password")}
          autoComplete="new-password"
          type={showPassword ? "text" : "password"}
          className="auth-input pr-11"
          placeholder="At least 6 characters"
        />
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#9299A3] hover:text-[#111315]"
          aria-label={showPassword ? "Hide password" : "Show password"}
        >
          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </Field>
      {form.formState.errors.password && <FieldError message={form.formState.errors.password.message} />}
      <button type="submit" disabled={submitting} className="brand-btn mt-1 w-full">
        {submitting ? "Creating account…" : customer ? "Create account" : "Sign Up to Drive"}
      </button>
    </form>
  );
}

function ForgotPanel({
  submitting,
  onSubmit,
  onBack,
}: {
  submitting: boolean;
  onSubmit: (email: string) => void;
  onBack: () => void;
}) {
  const [email, setEmail] = useState("");

  return (
    <form
      className="mt-6 space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit(email);
      }}
    >
      <Field label="Email address" icon={<Mail size={16} />}>
        <input value={email} onChange={(event) => setEmail(event.target.value)} required type="email" className="auth-input" placeholder="you@example.com" />
      </Field>
      <button type="submit" disabled={submitting} className="brand-btn w-full">
        {submitting ? "Sending…" : "Send reset link"}
      </button>
      <button type="button" onClick={onBack} className="w-full py-2 text-xs font-semibold text-[#A06C11]">
        Back to log in
      </button>
    </form>
  );
}

function Field({ label, icon, children }: { label: string; icon: ReactNode; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-[11px] font-semibold text-[#424954]">{label}</span>
      <span className="relative flex items-center">
        <span className="pointer-events-none absolute left-3 text-[#9299A3]">{icon}</span>
        {children}
      </span>
    </label>
  );
}

function FieldError({ message }: { message?: string }) {
  return message ? <p className="-mt-2 text-[10px] font-medium text-red-600">{message}</p> : null;
}
