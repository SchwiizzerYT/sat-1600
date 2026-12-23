"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  X,
  Sparkles,
  Lock,
  Mail,
  User,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
} from "lucide-react";
import type { UserProfile } from "@/types/sat";

interface AuthModalProps {
  open: boolean;
  initialMode?: "login" | "register";
  onClose: () => void;
  onSuccess: (user: UserProfile) => void;
}

const TARGET_LEVELS = [
  { id: "1000-1200 Starter", label: "🌱 1000–1200 Starter", desc: "Build core foundations" },
  { id: "1200-1400 Builder", label: "🚀 1200–1400 Builder", desc: "Accelerate accuracy & speed" },
  { id: "1400-1600 Master", label: "👑 1400–1600 Master", desc: "Elite top-1% mastery" },
];

export function AuthModal({
  open,
  initialMode = "login",
  onClose,
  onSuccess,
}: AuthModalProps) {
  const [mode, setMode] = useState<"otp" | "login" | "register">(
    initialMode === "register" ? "register" : "otp"
  );
  const [step, setStep] = useState<1 | 2>(1);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpToken, setOtpToken] = useState<string | null>(null);
  const [targetLevel, setTargetLevel] = useState("1200-1400 Builder");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      setMode(initialMode === "register" ? "register" : "otp");
      setStep(1);
      setOtpToken(null);
      setOtpCode("");
      setError(null);
    }
  }, [open, initialMode]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (mode === "otp") {
      setLoading(true);
      try {
        if (!otpToken) {
          const res = await fetch("/api/auth/otp/send", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, name, targetLevel }),
          });
          const data = (await res.json()) as {
            ok?: boolean;
            otpToken?: string;
            error?: string;
          };
          if (!res.ok || !data.otpToken) {
            setError(data.error || "Failed to send verification code.");
            return;
          }
          setOtpToken(data.otpToken);
        } else {
          const res = await fetch("/api/auth/otp/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ otpToken, code: otpCode }),
          });
          const data = (await res.json()) as {
            user?: UserProfile;
            error?: string;
          };
          if (!res.ok || !data.user) {
            setError(data.error || "Invalid verification code.");
            return;
          }
          onSuccess(data.user);
          onClose();
        }
      } catch {
        setError("Network error. Please try again.");
      } finally {
        setLoading(false);
      }
      return;
    }

    if (mode === "register" && step === 1) {
      if (!name.trim() || !email.trim() || password.length < 6) {
        setError("Please enter your name, valid email, and 6+ character password.");
        return;
      }
      setStep(2);
      return;
    }

    setLoading(true);
    try {
      const endpoint =
        mode === "login" ? "/api/auth/login" : "/api/auth/register";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "login"
            ? { email, password }
            : { name, email, password, targetLevel }
        ),
      });
      const data = (await res.json()) as {
        user?: UserProfile;
        error?: string;
      };
      if (!res.ok || !data.user) {
        setError(data.error || "Authentication failed.");
        return;
      }
      onSuccess(data.user);
      onClose();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4"
        >
          <motion.div
            initial={{ scale: 0.95, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 12 }}
            className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-[20px] bg-[#FAF9F6] border-2 border-[#E5E5E5] shadow-2xl p-6 relative"
          >
            <button
              onClick={onClose}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-stone-500 hover:bg-stone-200/60"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-amber-600 font-semibold text-sm mb-1">
              <Sparkles className="w-4 h-4" />
              <span>SAT 1600 New Year Edition</span>
            </div>
            <h2 className="text-2xl font-extrabold text-[#111827] mb-4">
              {mode === "otp"
                ? "Sign in with Gmail Code"
                : mode === "login"
                ? "Welcome back"
                : step === 1
                ? "Step 1: Your SAT Goal"
                : "Step 2: Confirm & Launch"}
            </h2>

            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-stone-200/70 mb-4">
              <button
                type="button"
                onClick={() => {
                  setMode("otp");
                  setOtpToken(null);
                  setOtpCode("");
                  setError(null);
                }}
                className={`py-2 rounded-lg text-xs font-semibold transition ${
                  mode === "otp"
                    ? "bg-white text-[#111827] shadow-sm"
                    : "text-stone-600 hover:text-[#111827]"
                }`}
              >
                Gmail Code
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("login");
                  setStep(1);
                  setError(null);
                }}
                className={`py-2 rounded-lg text-xs font-semibold transition ${
                  mode === "login"
                    ? "bg-white text-[#111827] shadow-sm"
                    : "text-stone-600 hover:text-[#111827]"
                }`}
              >
                Password
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode("register");
                  setStep(1);
                  setError(null);
                }}
                className={`py-2 rounded-lg text-xs font-semibold transition ${
                  mode === "register"
                    ? "bg-white text-[#111827] shadow-sm"
                    : "text-stone-600 hover:text-[#111827]"
                }`}
              >
                Register
              </button>
            </div>

            <a
              href="/api/auth/google"
              className="w-full mb-4 py-2.5 px-4 rounded-xl bg-white hover:bg-stone-50 border border-stone-300 border-b-3 border-b-stone-300 text-sm font-bold text-[#111827] flex items-center justify-center gap-2.5 transition active:translate-y-0.5"
            >
              <svg className="w-4 h-4" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                />
              </svg>
              Continue with Google
            </a>

            <div className="relative flex items-center justify-center mb-4">
              <span className="w-full border-t border-stone-200" />
              <span className="px-2.5 text-[11px] font-semibold uppercase text-stone-400 bg-[#FAF9F6]">
                or
              </span>
              <span className="w-full border-t border-stone-200" />
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {mode === "otp" ? (
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1">
                      Gmail Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-3.5" />
                      <input
                        type="email"
                        required
                        disabled={Boolean(otpToken)}
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@gmail.com"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 disabled:bg-stone-100"
                      />
                    </div>
                  </div>

                  {otpToken && (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1">
                        6-Digit Verification Code
                      </label>
                      <input
                        type="text"
                        required
                        maxLength={6}
                        value={otpCode}
                        onChange={(e) => setOtpCode(e.target.value)}
                        placeholder="123456"
                        className="w-full px-3 py-2.5 rounded-xl border border-amber-400 bg-white text-center text-lg font-mono font-bold tracking-widest focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                      <p className="text-[11px] text-stone-500 mt-1">
                        Code sent from javalaradash@gmail.com to {email}
                      </p>
                    </div>
                  )}

                  {error && (
                    <div className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#111827] font-bold text-sm border-b-4 border-amber-700 active:border-b-0 active:translate-y-1 transition-all disabled:opacity-60"
                  >
                    {loading
                      ? "Please wait..."
                      : otpToken
                      ? "Verify Code & Sign In"
                      : "Send 6-Digit Code to Gmail"}
                  </button>
                </div>
              ) : mode === "register" && step === 2 ? (
                <motion.div
                  key="step2"
                  initial={{ opacity: 0, x: 14 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-4"
                >
                  <div className="rounded-2xl bg-white border border-stone-200 p-4 space-y-2.5 text-sm">
                    <div className="flex items-center gap-2 font-bold text-emerald-700">
                      <CheckCircle2 className="w-4 h-4" />
                      Ready to create your account
                    </div>
                    <div className="text-stone-600">
                      <span className="font-semibold text-[#111827]">Name:</span>{" "}
                      {name}
                    </div>
                    <div className="text-stone-600">
                      <span className="font-semibold text-[#111827]">Email:</span>{" "}
                      {email}
                    </div>
                    <div className="text-stone-600">
                      <span className="font-semibold text-[#111827]">
                        Target Level:
                      </span>{" "}
                      <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-semibold text-xs">
                        {targetLevel}
                      </span>
                    </div>
                  </div>

                  {error && (
                    <div className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                      {error}
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="px-4 py-3 rounded-xl bg-white border border-stone-200 border-b-3 border-b-stone-300 text-sm font-semibold inline-flex items-center gap-1"
                    >
                      <ArrowLeft className="w-4 h-4" />
                      Back
                    </button>
                    <button
                      type="submit"
                      disabled={loading}
                      className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#111827] font-bold text-sm border-b-4 border-amber-700 active:border-b-0 active:translate-y-1 transition-all disabled:opacity-60"
                    >
                      {loading ? "Creating Account..." : "Confirm & Start Studying"}
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="step1"
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="space-y-3.5"
                >
                  {mode === "register" && (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1">
                        Full Name
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-stone-400 absolute left-3 top-3.5" />
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="Alex Rivera"
                          className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-3.5" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-3.5" />
                      <input
                        type="password"
                        required
                        minLength={6}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-stone-300 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  </div>

                  {mode === "register" && (
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-stone-500 mb-1.5">
                        SAT Target Level
                      </label>
                      <div className="grid grid-cols-1 gap-2">
                        {TARGET_LEVELS.map((lvl) => (
                          <button
                            key={lvl.id}
                            type="button"
                            onClick={() => setTargetLevel(lvl.id)}
                            className={`p-2.5 rounded-xl border text-left transition flex items-center justify-between ${
                              targetLevel === lvl.id
                                ? "bg-amber-50 border-amber-400 text-[#111827]"
                                : "bg-white border-stone-200 text-stone-600 hover:bg-stone-50"
                            }`}
                          >
                            <span className="text-xs font-bold">{lvl.label}</span>
                            <span className="text-[11px] text-stone-500">
                              {lvl.desc}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {error && (
                    <div className="text-xs font-medium text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                      {error}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#111827] font-bold text-sm border-b-4 border-amber-700 active:border-b-0 active:translate-y-1 transition-all disabled:opacity-60 inline-flex items-center justify-center gap-2"
                  >
                    {loading
                      ? "Signing In..."
                      : mode === "login"
                      ? "Sign In & Start Studying"
                      : "Continue to Step 2"}
                    {mode === "register" && <ArrowRight className="w-4 h-4" />}
                  </button>
                </motion.div>
              )}
            </form>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
