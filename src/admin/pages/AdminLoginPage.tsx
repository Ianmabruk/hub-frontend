import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export function AdminLoginPage() {
  const { loginAdmin, sessionExpired, user, accessToken } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await loginAdmin(email.trim(), password);
      navigate("/admin/overview", { replace: true });
    } catch (loginError) {
      setError(loginError instanceof Error ? loginError.message : "Administrator sign-in failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <main className="flex min-h-[100svh] items-center justify-center bg-[#F6F7F9] px-4 py-10">
      <section className="w-full max-w-md rounded-[24px] border border-[#E7E9ED] bg-white p-6 shadow-[0_16px_50px_rgba(17,19,21,0.08)] sm:p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FFF3D9] text-[#9B6500]">
          <ShieldCheck size={23} />
        </div>
        <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-[#9B6500]">Driver’s Hub · Secure access</p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#111315]">Administrator sign in</h1>
        <p className="mt-2 text-sm leading-6 text-[#737B86]">Use your administrator account to open the operations console.</p>

        {sessionExpired && (
          <p role="status" className="mt-5 rounded-xl border border-[#F2D9A9] bg-[#FFFCF5] p-3 text-xs text-[#78520E]">
            Your session expired. Sign in again to continue.
          </p>
        )}
        {accessToken && user && !String(user.role).includes("admin") && (
          <p role="status" className="mt-5 rounded-xl border border-[#F2D9A9] bg-[#FFFCF5] p-3 text-xs text-[#78520E]">
            The account currently signed in does not have administrator access. Sign in with an administrator account.
          </p>
        )}

        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[#414852]">Administrator email</span>
            <input
              type="email"
              autoComplete="username"
              required
              maxLength={255}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="input-field w-full"
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-[#414852]">Password</span>
            <input
              type="password"
              autoComplete="current-password"
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="input-field w-full"
            />
          </label>
          {error && <p role="alert" className="rounded-xl bg-red-50 p-3 text-xs text-red-700">{error}</p>}
          <button type="submit" disabled={isSubmitting} className="brand-btn min-h-11 w-full disabled:opacity-60">
            <LockKeyhole size={15} />
            {isSubmitting ? "Signing in…" : "Sign in securely"}
          </button>
        </form>
        <p className="mt-5 text-center text-[10px] leading-5 text-[#8E95A2]">
          Administrator access is restricted and sign-in attempts are audited.
        </p>
      </section>
    </main>
  );
}
