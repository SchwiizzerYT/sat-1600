"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Award,
  BarChart3,
  Camera,
  CheckCircle2,
  Flame,
  Lock,
  LogOut,
  Mail,
  ShieldCheck,
  Target,
  Trash2,
  Trophy,
} from "lucide-react";

interface ProfileProps {
  user: {
    id: string;
    name: string;
    email: string;
    role: "ADMIN" | "STUDENT";
    targetLevel: string;
    xp: number;
    streak: number;
    createdAt: string;
    authType: "PASSWORD" | "GOOGLE_OAUTH" | "GMAIL_OTP";
  };
  stats: {
    questionsSolved: number;
    accuracy: number | null;
    weeklyXp: { day: string; xp: number }[];
  };
}

const TARGET_LEVELS = [
  "1000-1200 Starter",
  "1200-1400 Builder",
  "1400-1600 Master",
];

export function ProfileClient({ user: initialUser, stats }: ProfileProps) {
  const router = useRouter();
  const [name, setName] = useState(initialUser.name);
  const [targetLevel, setTargetLevel] = useState(initialUser.targetLevel);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [statusMsg, setStatusMsg] = useState<{
    ok: boolean;
    text: string;
  } | null>(null);
  const [deleteOpen, setDeleteOpen] = useState(false);

  const initials = name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const daysLeft = Math.max(
    0,
    Math.ceil(
      (new Date("2027-01-01T00:00:00Z").getTime() - Date.now()) /
        (1000 * 60 * 60 * 24)
    )
  );

  const targetScoreNum = targetLevel.includes("1400-1600")
    ? 1600
    : targetLevel.includes("1200-1400")
    ? 1400
    : 1200;

  const maxWeekly = Math.max(25, ...stats.weeklyXp.map((d) => d.xp));

  const achievements = [
    {
      title: "First Step",
      desc: "Solve your first SAT question",
      unlocked: stats.questionsSolved >= 1,
    },
    {
      title: "XP Hunter",
      desc: "Earn 100+ total XP",
      unlocked: initialUser.xp >= 100,
    },
    {
      title: "3-Day Streak",
      desc: "Study 3 days in a row",
      unlocked: initialUser.streak >= 3,
    },
    {
      title: "Sharp Shooter",
      desc: "Reach 80%+ accuracy",
      unlocked: stats.accuracy !== null && stats.accuracy >= 80,
    },
  ];

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, targetLevel }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (res.ok && data.ok) {
      setStatusMsg({ ok: true, text: "Profile updated." });
      router.refresh();
    } else {
      setStatusMsg({ ok: false, text: data.error || "Update failed." });
    }
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    setStatusMsg(null);
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (res.ok && data.ok) {
      setStatusMsg({ ok: true, text: "Password changed successfully." });
      setCurrentPassword("");
      setNewPassword("");
    } else {
      setStatusMsg({ ok: false, text: data.error || "Password change failed." });
    }
  }

  async function handleSignOut() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  async function handleDeleteAccount() {
    const res = await fetch("/api/profile", { method: "DELETE" });
    if (res.ok) {
      router.push("/");
      router.refresh();
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111827] p-4 sm:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Top Bar */}
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-extrabold text-stone-600 hover:text-[#111827]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to SAT 1600
          </Link>

          {initialUser.role === "ADMIN" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[16px] bg-[#111827] text-white text-xs font-extrabold shadow-[0_4px_0_#000000]"
            >
              <ShieldCheck className="w-4 h-4 text-[#FFC800]" />
              Open Admin Panel
            </Link>
          )}
        </div>

        {/* 1. Header Card */}
        <section className="rounded-[20px] bg-white border-2 border-[#E5E5E5] border-b-[6px] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <label className="relative w-16 h-16 rounded-2xl bg-amber-100 border-2 border-[#FF9900] text-[#111827] flex items-center justify-center font-extrabold text-xl cursor-pointer overflow-hidden shrink-0">
              {avatarPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarPreview}
                  alt={name}
                  className="w-full h-full object-cover"
                />
              ) : (
                initials || "S"
              )}
              <span className="absolute bottom-0 right-0 p-1 bg-white rounded-tl-lg border-t border-l border-stone-200">
                <Camera className="w-3 h-3 text-stone-600" />
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setAvatarPreview(URL.createObjectURL(file));
                  }
                }}
              />
            </label>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-extrabold">{name}</h1>
                {initialUser.role === "ADMIN" && (
                  <span className="px-2.5 py-0.5 rounded-full bg-[#111827] text-[#FFC800] text-xs font-extrabold">
                    ADMIN
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-stone-500 mt-0.5">
                <Mail className="w-3.5 h-3.5" />
                {initialUser.email}
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-2 text-xs font-bold text-stone-600">
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-[#C76A00]">
                  {targetLevel}
                </span>
                <span>
                  Member since{" "}
                  {new Date(initialUser.createdAt).toLocaleDateString()}
                </span>
              </div>
            </div>
          </div>

          <a
            href="#settings"
            className="px-5 py-2.5 rounded-[16px] bg-white border-2 border-[#E5E5E5] shadow-[0_4px_0_#E5E5E5] text-xs font-extrabold hover:bg-stone-50"
          >
            Edit Profile
          </a>
        </section>

        {/* 2. Stats Grid (4 cards) */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-[20px] bg-white border-2 border-[#E5E5E5] border-b-[6px] p-4 flex items-center gap-3">
            <Trophy className="w-6 h-6 text-[#FF9900] shrink-0" />
            <div>
              <div className="text-xs font-bold text-stone-500">Total XP</div>
              <div className="text-xl font-extrabold">{initialUser.xp} XP</div>
            </div>
          </div>

          <div className="rounded-[20px] bg-white border-2 border-[#E5E5E5] border-b-[6px] p-4 flex items-center gap-3">
            <Flame className="w-6 h-6 text-[#FF9900] fill-[#FF9900] shrink-0" />
            <div>
              <div className="text-xs font-bold text-stone-500">Day Streak</div>
              <div className="text-xl font-extrabold">
                {initialUser.streak}{" "}
                {initialUser.streak === 1 ? "Day" : "Days"}
              </div>
            </div>
          </div>

          <div className="rounded-[20px] bg-white border-2 border-[#E5E5E5] border-b-[6px] p-4 flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-[#58CC02] shrink-0" />
            <div>
              <div className="text-xs font-bold text-stone-500">
                Questions Solved
              </div>
              <div className="text-xl font-extrabold">
                {stats.questionsSolved}
              </div>
            </div>
          </div>

          <div className="rounded-[20px] bg-white border-2 border-[#E5E5E5] border-b-[6px] p-4 flex items-center gap-3">
            <Target className="w-6 h-6 text-[#111827] shrink-0" />
            <div>
              <div className="text-xs font-bold text-stone-500">Accuracy</div>
              <div className="text-xl font-extrabold">
                {stats.accuracy !== null ? `${stats.accuracy}%` : "—"}
              </div>
            </div>
          </div>
        </section>

        {/* Two-column desktop layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* 3. Score Goal & 4. Weekly Activity */}
          <div className="space-y-6">
            <section className="rounded-[20px] bg-white border-2 border-[#E5E5E5] border-b-[6px] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold">Score Goal</h2>
                <span className="text-xs font-extrabold px-2.5 py-1 rounded-full bg-amber-100 text-[#C76A00]">
                  {daysLeft} Days Left
                </span>
              </div>
              <div className="flex justify-between text-xs font-bold text-stone-600">
                <span>Target: {targetScoreNum}</span>
                <span>Exam: Jan 1, 2027</span>
              </div>
              <div className="h-3 w-full rounded-full bg-[#E5E5E5] overflow-hidden">
                <div
                  className="h-full bg-[#58CC02] rounded-full"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(8, Math.round((initialUser.xp / 500) * 100))
                    )}%`,
                  }}
                />
              </div>
            </section>

            <section className="rounded-[20px] bg-white border-2 border-[#E5E5E5] border-b-[6px] p-6 space-y-4">
              <div className="flex items-center gap-2 font-extrabold text-lg">
                <BarChart3 className="w-5 h-5 text-[#FF9900]" />
                Weekly Activity (Last 7 Days)
              </div>
              {stats.weeklyXp.every((d) => d.xp === 0) ? (
                <p className="text-xs font-semibold text-stone-500">
                  No XP earned in the last 7 days yet. Solve a question to start
                  your chart!
                </p>
              ) : (
                <div className="grid grid-cols-7 gap-2 items-end h-32 pt-4">
                  {stats.weeklyXp.map((d) => (
                    <div
                      key={d.day}
                      className="flex flex-col items-center gap-1.5 h-full justify-end"
                    >
                      <div
                        className="w-full rounded-t-lg bg-[#FF9900] transition-all"
                        style={{
                          height: `${Math.max(
                            6,
                            Math.round((d.xp / maxWeekly) * 100)
                          )}%`,
                        }}
                        title={`${d.xp} XP`}
                      />
                      <span className="text-[10px] font-bold text-stone-500">
                        {d.day}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* 6. Achievements */}
            <section className="rounded-[20px] bg-white border-2 border-[#E5E5E5] border-b-[6px] p-6 space-y-4">
              <div className="flex items-center gap-2 font-extrabold text-lg">
                <Award className="w-5 h-5 text-[#FFC800]" />
                Achievements
              </div>
              <div className="grid grid-cols-2 gap-3">
                {achievements.map((a) => (
                  <div
                    key={a.title}
                    className={`p-3 rounded-2xl border-2 text-xs space-y-1 ${
                      a.unlocked
                        ? "bg-amber-50 border-[#FFC800] text-[#111827]"
                        : "bg-stone-50 border-[#E5E5E5] text-stone-400"
                    }`}
                  >
                    <div className="font-extrabold flex items-center gap-1.5">
                      {a.unlocked ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#58CC02]" />
                      ) : (
                        <Lock className="w-3.5 h-3.5" />
                      )}
                      {a.title}
                    </div>
                    <p className="font-semibold">{a.desc}</p>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* 7. Settings */}
          <section
            id="settings"
            className="rounded-[20px] bg-white border-2 border-[#E5E5E5] border-b-[6px] p-6 space-y-6 h-fit"
          >
            <h2 className="text-lg font-extrabold">Account Settings</h2>

            {statusMsg && (
              <div
                className={`p-3 rounded-xl text-xs font-bold ${
                  statusMsg.ok
                    ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                    : "bg-rose-50 text-rose-800 border border-rose-200"
                }`}
              >
                {statusMsg.text}
              </div>
            )}

            <form onSubmit={handleSaveProfile} className="space-y-3 text-sm">
              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase mb-1">
                  Display Name
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-[52px] px-4 rounded-[16px] border-2 border-[#E5E5E5] focus:outline-none focus:border-[#FF9900] font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-500 uppercase mb-1">
                  Target Level
                </label>
                <select
                  value={targetLevel}
                  onChange={(e) => setTargetLevel(e.target.value)}
                  className="w-full h-[52px] px-4 rounded-[16px] border-2 border-[#E5E5E5] bg-white focus:outline-none focus:border-[#FF9900] font-semibold"
                >
                  {TARGET_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full min-h-[48px] rounded-[16px] bg-[#FF9900] hover:bg-[#ffaa22] text-[#111827] font-extrabold text-sm shadow-[0_5px_0_#C76A00] active:translate-y-[4px] active:shadow-[0_1px_0_#C76A00] transition-all"
              >
                Save Changes
              </button>
            </form>

            <div className="pt-4 border-t-2 border-[#E5E5E5] space-y-3">
              <h3 className="text-sm font-extrabold">Change Password</h3>
              {initialUser.authType !== "PASSWORD" ? (
                <p className="text-xs font-semibold text-stone-500 bg-stone-50 p-3 rounded-xl border border-stone-200">
                  You sign in with{" "}
                  <strong>
                    {initialUser.authType === "GOOGLE_OAUTH"
                      ? "Google"
                      : "Gmail Code"}
                  </strong>
                  , so your account does not use a password.
                </p>
              ) : (
                <form onSubmit={handleChangePassword} className="space-y-2.5">
                  <input
                    type="password"
                    required
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Current password"
                    className="w-full h-[52px] px-4 rounded-[16px] border-2 border-[#E5E5E5] text-sm"
                  />
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New password (8+ chars)"
                    className="w-full h-[52px] px-4 rounded-[16px] border-2 border-[#E5E5E5] text-sm"
                  />
                  <button
                    type="submit"
                    className="w-full min-h-[48px] rounded-[16px] bg-[#111827] text-white font-extrabold text-sm shadow-[0_5px_0_#000000]"
                  >
                    Update Password
                  </button>
                </form>
              )}
            </div>

            <div className="pt-4 border-t-2 border-[#E5E5E5] flex flex-wrap gap-3 justify-between">
              <button
                onClick={() => void handleSignOut()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[16px] bg-white border-2 border-[#E5E5E5] text-xs font-extrabold text-stone-700 hover:bg-stone-50"
              >
                <LogOut className="w-4 h-4" />
                Sign Out
              </button>

              <button
                onClick={() => setDeleteOpen(true)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[16px] bg-rose-50 border-2 border-rose-200 text-xs font-extrabold text-rose-700 hover:bg-rose-100"
              >
                <Trash2 className="w-4 h-4" />
                Delete Account
              </button>
            </div>
          </section>
        </div>
      </div>

      {deleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-sm rounded-[20px] bg-white border-2 border-[#E5E5E5] p-6 space-y-4">
            <h3 className="font-extrabold text-lg">Delete Account?</h3>
            <p className="text-xs font-semibold text-stone-600">
              This permanently deletes your SAT 1600 account, XP, and progress.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteOpen(false)}
                className="px-4 py-2 rounded-xl border-2 border-[#E5E5E5] text-xs font-bold"
              >
                Cancel
              </button>
              <button
                onClick={() => void handleDeleteAccount()}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
              >
                Delete Forever
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
