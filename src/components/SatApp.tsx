"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Flame,
  Snowflake,
  Sparkles,
  ShieldCheck,
  LogOut,
  LogIn,
  BookOpen,
  Calculator,
  Trophy,
  Play,
  User as UserIcon,
  Target,
  CreditCard,
  Menu,
  X,
} from "lucide-react";
import type { LessonItem, QuestionItem, UserProfile } from "@/types/sat";
import { useActivityTracker } from "@/hooks/useActivityTracker";
import { WinterMascot } from "./WinterMascot";
import { SnowfallOverlay } from "./SnowfallOverlay";
import { AuthModal } from "./AuthModal";
import { LessonViewer } from "./LessonViewer";
import { PracticeArena } from "./PracticeArena";
import { LandingView } from "./LandingView";

interface SatAppProps {
  initialUser: UserProfile | null;
  lessons: LessonItem[];
  allQuestions: QuestionItem[];
}

export function SatApp({ initialUser, lessons, allQuestions }: SatAppProps) {
  const [user, setUser] = useState<UserProfile | null>(initialUser);
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [view, setView] = useState<"path" | "lesson" | "arena">("path");
  const [activeLesson, setActiveLesson] = useState<LessonItem | null>(null);
  const [arenaQuestions, setArenaQuestions] = useState<QuestionItem[]>([]);
  const [currentTarget, setCurrentTarget] = useState<string>("Curriculum Path");

  const { sendHeartbeat } = useActivityTracker({
    enabled: Boolean(user),
    currentTarget,
  });

  // Days until Jan 1, 2027 New Year SAT 1600 Goal
  const daysLeft = useMemo(() => {
    const target = new Date("2027-01-01T00:00:00Z").getTime();
    const diff = Math.max(0, Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24)));
    return diff;
  }, []);

  const mathLessons = lessons.filter((l) => l.section === "MATH");
  const readingLessons = lessons.filter((l) => l.section === "READING");

  const handleOpenLesson = (lesson: LessonItem) => {
    setActiveLesson(lesson);
    setCurrentTarget(`lesson:${lesson.id}`);
    setView("lesson");
  };

  const handleStartArena = (questions: QuestionItem[], label: string) => {
    setArenaQuestions(questions);
    setCurrentTarget(label);
    setView("arena");
  };

  const handleQuestionChange = useCallback((qTarget: string) => {
    setCurrentTarget(qTarget);
  }, []);

  const handleAnswerResult = useCallback(
    (correct: boolean, questionId: string) => {
      if (correct) {
        setUser((prev) => (prev ? { ...prev, xp: prev.xp + 25 } : prev));
      }
      if (!user) return;
      void fetch("/api/practice/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          questionId,
          selectedIdx: correct ? undefined : -1,
        }),
      });
    },
    [user]
  );

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  }

  const navItemClass = (active = false) =>
    `h-[48px] w-full rounded-[16px] px-3.5 flex items-center gap-3 text-sm font-extrabold transition-all ${
      active
        ? "bg-amber-50 border-2 border-[#FF9900] text-[#111827]"
        : "text-stone-700 hover:bg-stone-100 border-2 border-transparent"
    }`;

  const renderSidebarItems = (onNavigate?: () => void) => (
    <div className="flex flex-col gap-2">
      <Link
        href="/pricing"
        onClick={onNavigate}
        className={navItemClass(false)}
      >
        <CreditCard className="w-5 h-5 text-[#FF9900] shrink-0" />
        <span>Pricing</span>
      </Link>

      <button
        type="button"
        onClick={() => setSnowEnabled((s) => !s)}
        className={navItemClass(snowEnabled)}
      >
        <Snowflake className="w-5 h-5 text-[#FF9900] shrink-0" />
        <span>{snowEnabled ? "Snow On" : "Snow Off"}</span>
      </button>

      {user?.targetLevel && (
        <div className="h-[48px] w-full rounded-[16px] px-3.5 flex items-center gap-3 text-xs font-extrabold text-stone-600 bg-stone-50 border-2 border-[#E5E5E5]">
          <Target className="w-5 h-5 text-[#FF9900] shrink-0" />
          <span className="truncate">{user.targetLevel}</span>
        </div>
      )}

      {user?.role === "ADMIN" && (
        <Link
          href="/admin"
          onClick={onNavigate}
          className={navItemClass(false)}
        >
          <ShieldCheck className="w-5 h-5 text-[#111827] shrink-0" />
          <span>Admin</span>
        </Link>
      )}

      <Link
        href="/profile"
        onClick={onNavigate}
        className={navItemClass(false)}
      >
        <UserIcon className="w-5 h-5 text-[#FF9900] shrink-0" />
        <span>Profile</span>
      </Link>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111827] relative">
      <SnowfallOverlay active={snowEnabled} />

      {/* Logged-in Desktop Left Sidebar (1024px+) */}
      {user && (
        <aside className="hidden lg:flex fixed inset-y-0 left-0 w-[240px] bg-white border-r-2 border-[#E5E5E5] flex-col justify-between p-4 z-30">
          <div className="space-y-6">
            <div className="flex items-center gap-2.5 px-2">
              <WinterMascot size={38} />
              <span className="font-extrabold text-lg tracking-tight">
                SAT 1600
              </span>
            </div>
            {renderSidebarItems()}
          </div>

          <button
            onClick={handleLogout}
            className="h-[48px] w-full rounded-[16px] px-3.5 flex items-center gap-3 text-sm font-extrabold text-stone-600 hover:bg-rose-50 hover:text-rose-700 transition-all"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            <span>Sign Out</span>
          </button>
        </aside>
      )}

      {/* Logged-out Header OR Mobile/Tablet Top Bar (<1024px) */}
      <header
        className={`sticky top-0 z-30 bg-[#FAF9F6]/90 backdrop-blur-md border-b border-stone-200 ${
          user ? "lg:hidden" : ""
        }`}
      >
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <WinterMascot size={40} />
            <div>
              <div className="font-extrabold text-base tracking-tight flex items-center gap-1.5">
                SAT 1600
                {!user && (
                  <span className="text-[11px] font-bold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                    Winter Edition
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!user ? (
              <>
                <button
                  onClick={() => setSnowEnabled((s) => !s)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition ${
                    snowEnabled
                      ? "bg-amber-50 border-amber-300 text-amber-900"
                      : "bg-white border-stone-200 text-stone-600"
                  }`}
                  title="Toggle New Year Snowfall"
                >
                  <Snowflake className="w-4 h-4" />
                  <span className="hidden sm:inline">
                    {snowEnabled ? "Snow On" : "Snow Off"}
                  </span>
                </button>
                <button
                  onClick={() => setAuthOpen(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#FF9900] hover:bg-[#ffaa22] text-[#111827] text-xs font-extrabold shadow-[0_4px_0_#C76A00] active:translate-y-0.5 transition-all"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  Sign In / Register
                </button>
              </>
            ) : (
              <>
                <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-amber-50 border border-amber-200 text-xs font-extrabold text-amber-800">
                  <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
                  {user.streak}d
                </div>
                <div className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white border border-stone-200 text-xs font-extrabold text-[#111827]">
                  <Trophy className="w-3.5 h-3.5 text-amber-500" />
                  {user.xp} XP
                </div>
                <button
                  onClick={() => setDrawerOpen(true)}
                  className="p-2 rounded-xl bg-white border border-stone-200 text-[#111827]"
                  aria-label="Open menu"
                >
                  <Menu className="w-5 h-5" />
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Drawer (<1024px) */}
      {user && drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative w-[260px] max-w-[80vw] bg-white h-full p-4 flex flex-col justify-between z-10 border-r-2 border-[#E5E5E5]">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <WinterMascot size={34} />
                  <span className="font-extrabold text-base">SAT 1600</span>
                </div>
                <button
                  onClick={() => setDrawerOpen(false)}
                  className="p-1.5 rounded-lg text-stone-500 hover:bg-stone-100"
                  aria-label="Close menu"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              {renderSidebarItems(() => setDrawerOpen(false))}
            </div>

            <button
              onClick={() => {
                setDrawerOpen(false);
                void handleLogout();
              }}
              className="h-[48px] w-full rounded-[16px] px-3.5 flex items-center gap-3 text-sm font-extrabold text-stone-600 hover:bg-rose-50 hover:text-rose-700"
            >
              <LogOut className="w-5 h-5 shrink-0" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      )}

      <div className={user ? "lg:pl-[240px]" : ""}>
        <main className="max-w-6xl mx-auto px-4 py-8 space-y-8 relative z-10">
          {/* Desktop Top-Right Stats Bar (Streak & XP) */}
          {user && (
            <div className="hidden lg:flex justify-end items-center gap-2.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-50 border-2 border-amber-200 text-xs font-extrabold text-amber-800">
                <Flame className="w-4 h-4 text-amber-500 fill-amber-500" />
                {user.streak}d Streak
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border-2 border-[#E5E5E5] text-xs font-extrabold text-[#111827]">
                <Trophy className="w-4 h-4 text-[#FF9900]" />
                {user.xp} XP
              </div>
            </div>
          )}
        {/* Unauthenticated Landing Page */}
        {!user && view === "path" ? (
          <LandingView
            onOpenAuth={(mode) => {
              setAuthMode(mode ?? "login");
              setAuthOpen(true);
            }}
          />
        ) : (
          <>
        {/* New Year SAT 1600 Goal Countdown Banner */}
        {view === "path" && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-3xl bg-[#111827] text-[#FAF9F6] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 shadow-lg border border-stone-800"
          >
            <div className="space-y-2">
              <div className="inline-flex items-center gap-1.5 text-amber-400 text-xs font-bold uppercase tracking-widest">
                <Sparkles className="w-4 h-4" />
                New Year SAT 1600 Goal
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
                {daysLeft} Days to Your 2027 Breakthrough
              </h1>
              <p className="text-sm text-stone-300 max-w-xl">
                Build an unstoppable daily streak. Complete interactive lessons,
                master KaTeX math formulas, and train in the split-screen SAT Arena.
              </p>
            </div>

            <button
              onClick={() =>
                handleStartArena(allQuestions, "Full Practice Arena")
              }
              className="shrink-0 px-6 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-[#111827] font-bold text-sm border-b-4 border-amber-700 active:border-b-0 active:translate-y-1 transition-all inline-flex items-center gap-2"
            >
              <Play className="w-4 h-4 fill-current" />
              Launch Full Arena ({allQuestions.length} Qs)
            </button>
          </motion.div>
        )}

        {/* View Switcher */}
        {view === "path" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Reading & Writing Path */}
            <section className="rounded-3xl bg-white border border-stone-200 p-6 shadow-xs space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-bold text-lg">Reading & Writing</h2>
                    <p className="text-xs text-stone-500">
                      Craft, Structure & Evidence
                    </p>
                  </div>
                </div>
                <button
                  onClick={() =>
                    handleStartArena(
                      allQuestions.filter((q) => q.section === "READING"),
                      "Reading Arena"
                    )
                  }
                  className="text-xs font-bold text-amber-700 hover:underline"
                >
                  Practice All →
                </button>
              </div>

              <div className="relative pl-6 space-y-5 before:absolute before:left-3 before:top-4 before:bottom-4 before:w-0.5 before:bg-stone-200">
                {readingLessons.map((lesson, idx) => (
                  <motion.div
                    key={lesson.id}
                    whileHover={{ x: 3 }}
                    className="relative"
                  >
                    <span className="absolute -left-6 top-4 w-6 h-6 rounded-full bg-amber-500 border-4 border-white shadow-xs flex items-center justify-center text-[10px] font-bold text-[#111827]">
                      {idx + 1}
                    </span>
                    <button
                      onClick={() => handleOpenLesson(lesson)}
                      className="w-full text-left p-4 rounded-2xl bg-[#FAF9F6] border border-stone-200 border-b-4 border-b-stone-300 hover:border-amber-400 hover:border-b-amber-600 transition-all"
                    >
                      <div className="font-bold text-sm text-[#111827]">
                        {lesson.title}
                      </div>
                      <p className="text-xs text-stone-500 mt-1">
                        {lesson.description}
                      </p>
                    </button>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* Math Path */}
            <section className="rounded-3xl bg-white border border-stone-200 p-6 shadow-xs space-y-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-2xl bg-stone-900 text-amber-400 flex items-center justify-center">
                    <Calculator className="w-5 h-5" />
                  </div>
                  <div>
                    <h2 className="font-bold text-lg">SAT Math</h2>
                    <p className="text-xs text-stone-500">
                      Algebra, Systems & Quadratics
                    </p>
                  </div>
                </div>
                <button
                  onClick={() =>
                    handleStartArena(
                      allQuestions.filter((q) => q.section === "MATH"),
                      "Math Arena"
                    )
                  }
                  className="text-xs font-bold text-amber-700 hover:underline"
                >
                  Practice All →
                </button>
              </div>

              <div className="relative pl-6 space-y-5 before:absolute before:left-3 before:top-4 before:bottom-4 before:w-0.5 before:bg-stone-200">
                {mathLessons.map((lesson, idx) => (
                  <motion.div
                    key={lesson.id}
                    whileHover={{ x: 3 }}
                    className="relative"
                  >
                    <span className="absolute -left-6 top-4 w-6 h-6 rounded-full bg-[#111827] border-4 border-white shadow-xs flex items-center justify-center text-[10px] font-bold text-amber-400">
                      {idx + 1}
                    </span>
                    <button
                      onClick={() => handleOpenLesson(lesson)}
                      className="w-full text-left p-4 rounded-2xl bg-[#FAF9F6] border border-stone-200 border-b-4 border-b-stone-300 hover:border-amber-400 hover:border-b-amber-600 transition-all"
                    >
                      <div className="font-bold text-sm text-[#111827]">
                        {lesson.title}
                      </div>
                      <p className="text-xs text-stone-500 mt-1">
                        {lesson.description}
                      </p>
                    </button>
                  </motion.div>
                ))}
              </div>
            </section>
          </div>
        )}

        {view === "lesson" && activeLesson && (
          <LessonViewer
            lesson={activeLesson}
            onBack={() => {
              setView("path");
              setCurrentTarget("Curriculum Path");
            }}
            onStartQuiz={() =>
              handleStartArena(
                activeLesson.questions.length > 0
                  ? activeLesson.questions
                  : allQuestions.filter((q) => q.section === activeLesson.section),
                `quiz:${activeLesson.id}`
              )
            }
          />
        )}

        {view === "arena" && (
          <PracticeArena
            questions={arenaQuestions}
            onQuestionChange={handleQuestionChange}
            onAnswerResult={handleAnswerResult}
            onExit={() => {
              setView("path");
              setCurrentTarget("Curriculum Path");
            }}
          />
        )}
          </>
        )}
      </main>
      </div>

      <AuthModal
        open={authOpen}
        initialMode={authMode}
        onClose={() => setAuthOpen(false)}
        onSuccess={(u) => setUser(u)}
      />
    </div>
  );
}
