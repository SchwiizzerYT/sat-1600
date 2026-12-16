"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Sparkles,
  BookOpen,
  Compass,
  Activity,
  CheckCircle2,
  ArrowRight,
  GraduationCap,
} from "lucide-react";
import { MathText } from "./MathText";
import { WinterMascot } from "./WinterMascot";

interface LandingViewProps {
  onOpenAuth: (defaultMode?: "login" | "register") => void;
}

const PHRASES = ["SAT Math", "Reading & Writing", "1600 Score"];

export function LandingView({ onOpenAuth }: LandingViewProps) {
  const [phraseIdx, setPhraseIdx] = useState(0);
  const [charIdx, setCharIdx] = useState(0);
  const [deleting, setDeleting] = useState(false);

  // Interactive AI Feedback Preview state
  const [previewSelected, setPreviewSelected] = useState<number | null>(1);

  useEffect(() => {
    const current = PHRASES[phraseIdx];
    const timeout = window.setTimeout(
      () => {
        if (!deleting && charIdx < current.length) {
          setCharIdx((c) => c + 1);
        } else if (!deleting && charIdx === current.length) {
          setDeleting(true);
        } else if (deleting && charIdx > 0) {
          setCharIdx((c) => c - 1);
        } else {
          setDeleting(false);
          setPhraseIdx((p) => (p + 1) % PHRASES.length);
        }
      },
      deleting ? 45 : charIdx === current.length ? 1400 : 85
    );
    return () => window.clearTimeout(timeout);
  }, [charIdx, deleting, phraseIdx]);

  const typedText = PHRASES[phraseIdx].slice(0, charIdx);

  const previewOptions = [
    "$x = 2$",
    "$x = 3$",
    "$x = 4$",
    "$x = 6$",
  ];

  return (
    <div className="space-y-16 py-4">
      {/* Hero Section */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100/90 border border-amber-200 text-amber-900 text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            New Year 2027 SAT Prep • Winter Edition
          </div>

          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[#111827] leading-[1.12]">
            Master{" "}
            <span className="text-amber-600 inline-block min-w-[220px]">
              {typedText}
              <span className="animate-pulse text-[#111827]">|</span>
            </span>
            <br />
            with tactile precision.
          </h1>

          <p className="text-base sm:text-lg text-stone-600 max-w-xl leading-relaxed">
            Built for ambitious students aiming for 1400–1600. Combine
            bite-sized interactive lessons, KaTeX math drills, and instant
            step-by-step explanations in one distraction-free workspace.
          </p>

          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              onClick={() => onOpenAuth("register")}
              className="px-7 py-3.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-[#111827] font-bold text-sm border-b-4 border-amber-700 active:border-b-0 active:translate-y-1 transition-all inline-flex items-center gap-2"
            >
              Start Free 2-Step Setup
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onOpenAuth("login")}
              className="px-6 py-3.5 rounded-2xl bg-white hover:bg-stone-50 text-[#111827] font-bold text-sm border border-stone-200 border-b-4 border-b-stone-300 active:border-b-0 active:translate-y-1 transition-all"
            >
              I Already Have an Account
            </button>
          </div>

          <div className="flex items-center gap-6 pt-2 text-xs font-semibold text-stone-500">
            <span className="flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-amber-600" />
              Digital SAT Aligned
            </span>
            <span>•</span>
            <span>Interactive Math & Reading Paths</span>
            <span>•</span>
            <span>100% Free to Start</span>
          </div>
        </div>

        {/* Interactive AI Feedback Preview Card */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-5 rounded-3xl bg-white border border-stone-200 shadow-xl p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-stone-100 text-stone-700">
              Live AI Feedback Preview
            </span>
            <WinterMascot size={34} />
          </div>

          <div className="p-4 rounded-2xl bg-[#FAF9F6] border border-stone-200 text-sm font-medium text-[#111827]">
            <MathText text="If $2x + 5 = 11$, what is the value of $x$?" />
          </div>

          <div className="grid grid-cols-2 gap-2">
            {previewOptions.map((opt, idx) => {
              const selected = previewSelected === idx;
              const isCorrect = idx === 1;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPreviewSelected(idx)}
                  className={`p-2.5 rounded-xl border border-b-3 text-xs font-bold transition-all text-left flex items-center gap-2 ${
                    selected
                      ? isCorrect
                        ? "bg-emerald-50 border-emerald-400 border-b-emerald-600 text-emerald-950"
                        : "bg-rose-50 border-rose-400 border-b-rose-600 text-rose-950"
                      : "bg-white border-stone-200 border-b-stone-300 hover:bg-stone-50"
                  }`}
                >
                  <span className="w-5 h-5 rounded-md bg-stone-100 flex items-center justify-center text-[10px]">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <MathText text={opt} />
                </button>
              );
            })}
          </div>

          {previewSelected !== null && (
            <div className="p-3.5 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-950 space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Instant Step-by-Step Explanation
              </div>
              <p className="text-stone-700 leading-relaxed">
                <MathText text="Subtract $5$ from both sides: $2x = 6$. Divide by $2$ to get $x = 3$." />
              </p>
            </div>
          )}
        </motion.div>
      </section>

      {/* 3-Column Minimalist Value Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-3xl bg-white border border-stone-200 p-6 space-y-3 shadow-xs">
          <div className="w-11 h-11 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-lg text-[#111827]">
            Interactive Lessons
          </h3>
          <p className="text-sm text-stone-600 leading-relaxed">
            Bite-sized visual slides with KaTeX math formulas and pro tips
            before you ever touch a timed question.
          </p>
        </div>

        <div className="rounded-3xl bg-white border border-stone-200 p-6 space-y-3 shadow-xs">
          <div className="w-11 h-11 rounded-2xl bg-[#111827] text-amber-400 flex items-center justify-center">
            <Compass className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-lg text-[#111827]">
            Adaptive SAT Path
          </h3>
          <p className="text-sm text-stone-600 leading-relaxed">
            Structured Duolingo-style nodes for both Reading & Writing and SAT
            Math, tailored to your target score tier.
          </p>
        </div>

        <div className="rounded-3xl bg-white border border-stone-200 p-6 space-y-3 shadow-xs">
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
          <h3 className="font-bold text-lg text-[#111827]">
            Real-Time Progress
          </h3>
          <p className="text-sm text-stone-600 leading-relaxed">
            Earn XP, build daily streaks, and practice in a split-screen arena
            with a built-in calculator and live timer.
          </p>
        </div>
      </section>

      {/* Social Proof / Stats Strip */}
      <section className="rounded-3xl bg-[#111827] text-[#FAF9F6] p-8 grid grid-cols-2 md:grid-cols-4 gap-6 text-center shadow-lg">
        <div>
          <div className="text-3xl font-extrabold text-amber-400">1600</div>
          <div className="text-xs text-stone-300 mt-1 uppercase tracking-wider font-semibold">
            Target Score System
          </div>
        </div>
        <div>
          <div className="text-3xl font-extrabold text-amber-400">+240</div>
          <div className="text-xs text-stone-300 mt-1 uppercase tracking-wider font-semibold">
            Avg. Point Increase
          </div>
        </div>
        <div>
          <div className="text-3xl font-extrabold text-amber-400">24/7</div>
          <div className="text-xs text-stone-300 mt-1 uppercase tracking-wider font-semibold">
            Instant Explanations
          </div>
        </div>
        <div>
          <div className="text-3xl font-extrabold text-amber-400">100%</div>
          <div className="text-xs text-stone-300 mt-1 uppercase tracking-wider font-semibold">
            Digital SAT Aligned
          </div>
        </div>
      </section>

      {/* Featured Courses & Classes */}
      <section className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
              Curriculum & Classes
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold text-[#111827] mt-1">
              Structured Courses for Every Section
            </h2>
          </div>
          <button
            onClick={() => onOpenAuth("register")}
            className="text-sm font-bold text-amber-700 hover:underline"
          >
            Enroll for Free →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-3xl bg-white border border-stone-200 p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-stone-900 text-amber-400 text-xs font-bold">
                SAT MATH
              </span>
              <span className="text-xs font-semibold text-stone-500">
                Algebra • Quadratics • Systems
              </span>
            </div>
            <h3 className="text-xl font-bold text-[#111827]">
              Linear Equations, Systems & Functions
            </h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              Master slope-intercept shortcuts, parallel/perpendicular rules,
              and no-solution system ratios with interactive KaTeX slides and
              built-in calculator drills.
            </p>
            <button
              onClick={() => onOpenAuth("register")}
              className="px-5 py-2.5 rounded-xl bg-[#FAF9F6] hover:bg-stone-100 text-[#111827] font-bold text-xs border border-stone-200 border-b-3 border-b-stone-300"
            >
              Unlock Math Track →
            </button>
          </div>

          <div className="rounded-3xl bg-white border border-stone-200 p-6 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                READING & WRITING
              </span>
              <span className="text-xs font-semibold text-stone-500">
                Craft • Evidence • Transitions
              </span>
            </div>
            <h3 className="text-xl font-bold text-[#111827]">
              Craft, Structure & Textual Evidence
            </h3>
            <p className="text-sm text-stone-600 leading-relaxed">
              Learn how to eliminate trap answers, decode vocabulary in context,
              and pinpoint the exact evidence that supports or weakens a
              researcher&apos;s claim.
            </p>
            <button
              onClick={() => onOpenAuth("register")}
              className="px-5 py-2.5 rounded-xl bg-[#FAF9F6] hover:bg-stone-100 text-[#111827] font-bold text-xs border border-stone-200 border-b-3 border-b-stone-300"
            >
              Unlock Reading Track →
            </button>
          </div>
        </div>
      </section>

      {/* Student Score Gains / Testimonials */}
      <section className="space-y-6">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-amber-600">
            Student Results
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-[#111827]">
            Built for Real Score Jumps
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              name: "Maya L.",
              jump: "1180 → 1490",
              quote:
                "The split-screen arena with instant step-by-step math explanations made every mistake click immediately.",
            },
            {
              name: "Daniel K.",
              jump: "1290 → 1560",
              quote:
                "Daily XP streaks kept me consistent through December. The Reading & Writing transitions guide is gold.",
            },
            {
              name: "Sofia R.",
              jump: "1120 → 1440",
              quote:
                "Cleanest SAT prep I've ever used—no clutter, just focused lessons and realistic Digital SAT questions.",
            },
          ].map((t) => (
            <div
              key={t.name}
              className="rounded-3xl bg-white border border-stone-200 p-6 space-y-3 shadow-xs"
            >
              <div className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                {t.jump}
              </div>
              <p className="text-sm text-stone-600 leading-relaxed">
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="text-xs font-bold text-[#111827] pt-1">
                — {t.name}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom New Year CTA Banner */}
      <section className="rounded-3xl bg-amber-100/80 border border-amber-300 p-8 sm:p-10 text-center space-y-4">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#111827]">
          Ready to hit your 2027 SAT Goal?
        </h2>
        <p className="text-sm sm:text-base text-stone-700 max-w-lg mx-auto">
          Pick your target score tier in 30 seconds and start your first
          interactive SAT lesson right now.
        </p>
        <button
          onClick={() => onOpenAuth("register")}
          className="px-8 py-4 rounded-2xl bg-amber-500 hover:bg-amber-400 text-[#111827] font-bold text-sm border-b-4 border-amber-700 active:border-b-0 active:translate-y-1 transition-all inline-flex items-center gap-2"
        >
          Create Free Account
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>
    </div>
  );
}
