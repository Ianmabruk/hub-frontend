import { useState, type FormEventHandler, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Eye, EyeOff, LockKeyhole, Mail, Phone, UserRound } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useForm, type UseFormReturn } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { AppleGlyph, FacebookGlyph, GoogleGlyph, HubPinMark } from "@/components/BrandIcons";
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

export function AuthSheetScreen({ onLogin }: { onLogin: () => void }) {
  const [searchParams] = useSearchParams();
  const { login, register: createAccount, hydrated } = useAuth();
  const [mode, setMode] = useState<AuthMode>(() => searchParams.get("mode") === "register" ? "register" : "login");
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
      await login(values.email, values.password);
      onLogin();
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
      await createAccount(values);
      onLogin();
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
      setMode("login");
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Unable to request a password reset.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!hydrated) return null;

  return (
    <div className="relative flex h-full flex-col overflow-hidden bg-[#F8F9FB]">
      <div className="absolute inset-x-0 top-0 h-[38%]">
        <CityMapCanvas className="h-full w-full" compact />
      </div>
      <motion.main
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        className="phone-scroll relative z-10 mt-[25dvh] flex min-h-0 flex-1 flex-col overflow-y-auto rounded-t-[30px] border-t border-white bg-white px-6 pb-7 pt-6 shadow-[0_-8px_32px_rgba(17,19,21,0.07)]"
      >
        <div className="mx-auto w-full max-w-[360px]">
          <header className="mb-6 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#F5A623]/15">
                <HubPinMark className="h-7 w-6" />
              </span>
              <span className="text-[11px] font-extrabold tracking-[0.18em] text-[#111315]">THE HUB</span>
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

          <h1 className="text-[26px] font-extrabold leading-tight tracking-[-0.035em] text-[#111315]">
            {mode === "forgot" ? "Reset your password" : mode === "login" ? "Ready to drive?" : "Join The Hub"}
          </h1>
          <p className="mt-1.5 text-sm text-[#737B86]">
            {mode === "forgot"
              ? "We’ll send password reset instructions to your email."
              : mode === "login"
                ? "Log in to get back on the road."
                : "Create your driver account to get started."}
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

          {mode !== "forgot" && (
            <>
              <div className="my-5 flex items-center gap-3">
                <span className="h-px flex-1 bg-[#ECEEF2]" />
                <span className="text-[10px] font-medium text-[#9299A3]">or continue with</span>
                <span className="h-px flex-1 bg-[#ECEEF2]" />
              </div>
              <div className="flex justify-center gap-3">
                <SocialButton label="Google" icon={<GoogleGlyph />} />
                <SocialButton label="Facebook" icon={<FacebookGlyph />} />
                <SocialButton label="Apple" icon={<AppleGlyph />} />
              </div>
              <p className="mt-3 text-center text-[10px] text-[#9299A3]">Social sign-in isn’t configured yet.</p>
            </>
          )}
        </div>
      </motion.main>
    </div>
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
}: {
  form: UseFormReturn<RegisterValues>;
  onSubmit: FormEventHandler<HTMLFormElement>;
  showPassword: boolean;
  setShowPassword: (show: boolean) => void;
  submitting: boolean;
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
        <input {...form.register("phone_number")} autoComplete="tel" type="tel" className="auth-input" placeholder="+1 555 000 0000" />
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
        {submitting ? "Creating account…" : "Sign Up to Drive"}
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

function SocialButton({ label, icon }: { label: string; icon: ReactNode }) {
  return (
    <button
      type="button"
      disabled
      title={`${label} sign-in is not configured`}
      aria-label={`${label} sign-in is not configured`}
      className="flex h-12 w-12 cursor-not-allowed items-center justify-center rounded-[15px] border border-[#ECEEF2] bg-white opacity-70"
    >
      <span className="h-5 w-5">{icon}</span>
    </button>
  );
}
