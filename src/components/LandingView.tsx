"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  BookOpen,
  Compass,
  Activity,
  CheckCircle2,
  ArrowRight,
  GraduationCap,
  Lock,
  Check,
} from "lucide-react";
import { MathText } from "./MathText";
import { WinterMascot } from "./WinterMascot";

interface LandingViewProps {
  onOpenAuth: (defaultMode?: "login" | "register") => void;
}

export function LandingView({ onOpenAuth }: LandingViewProps) {
  const [previewSelected, setPreviewSelected] = useState<number | null>(1);

  const previewOptions = ["$x = 2$", "$x = 3$", "$x = 4$", "$x = 6$"];

  const pathNodes = [
    { num: 1, state: "completed" as const, offset: "translate-y-0" },
    { num: 2, state: "completed" as const, offset: "translate-y-3" },
    { num: 3, state: "current" as const, offset: "-translate-y-1" },
    { num: 4, state: "locked" as const, offset: "translate-y-3" },
    { num: 5, state: "locked" as const, offset: "translate-y-0" },
  ];

  return (
    <div className="max-w-[1280px] mx-auto space-y-14 py-4">
      {/* b) Hero, two columns */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        <div className="lg:col-span-7 space-y-6">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-100 border-2 border-[#E5E5E5] text-[#111827] text-xs font-extrabold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-[#FF9900]" />
            New Year 2027 SAT Prep • Winter Edition
          </div>

          <h1 className="text-[40px] lg:text-[60px] font-extrabold tracking-tight text-[#111827] leading-[1.08]">
            Master SAT Math with tactile precision.
          </h1>

          <p className="text-[16px] sm:text-[17px] text-stone-600 max-w-xl leading-relaxed font-semibold">
            Built for ambitious students aiming for 1400–1600. Bite-sized
            interactive lessons, KaTeX math drills, and instant step-by-step
            explanations in one workspace.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 pt-2">
            <button
              onClick={() => onOpenAuth("register")}
              className="min-h-[48px] px-7 py-3 rounded-[16px] bg-[#FF9900] hover:bg-[#ffaa22] text-[#111827] font-extrabold text-sm shadow-[0_5px_0_#C76A00] active:translate-y-[4px] active:shadow-[0_1px_0_#C76A00] transition-all inline-flex items-center justify-center gap-2"
            >
              Start Free 2-Step Setup
              <ArrowRight className="w-4 h-4" />
            </button>

            <button
              onClick={() => onOpenAuth("login")}
              className="min-h-[48px] px-6 py-3 rounded-[16px] bg-white hover:bg-stone-50 text-[#111827] font-extrabold text-sm border-2 border-[#E5E5E5] shadow-[0_5px_0_#E5E5E5] active:translate-y-[4px] active:shadow-[0_1px_0_#E5E5E5] transition-all inline-flex items-center justify-center"
            >
              I Already Have an Account
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-4 pt-1 text-xs font-bold text-stone-500">
            <span className="flex items-center gap-1.5">
              <GraduationCap className="w-4 h-4 text-[#FF9900]" />
              Digital SAT Aligned
            </span>
            <span>•</span>
            <span>Interactive Math & Reading Paths</span>
            <span>•</span>
            <span>100% Free to Start</span>
          </div>
        </div>

        {/* Right: Interactive Demo Question */}
        <div className="lg:col-span-5 rounded-[20px] bg-white border-2 border-[#E5E5E5] border-b-[6px] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full bg-stone-100 text-[#111827]">
              Live AI Feedback Preview
            </span>
            <WinterMascot size={34} />
          </div>

          <div className="p-4 rounded-[16px] bg-[#FAF9F6] border-2 border-[#E5E5E5] text-base font-bold text-[#111827]">
            <MathText text="If $2x + 5 = 11$, what is the value of $x$?" />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {previewOptions.map((opt, idx) => {
              const selected = previewSelected === idx;
              const isCorrect = idx === 1;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPreviewSelected(idx)}
                  className={`min-h-[48px] p-2.5 rounded-[16px] border-2 text-xs font-extrabold transition-all text-left flex items-center gap-2 ${
                    selected
                      ? isCorrect
                        ? "bg-emerald-50 border-[#58CC02] shadow-[0_4px_0_#46A302] text-emerald-950"
                        : "bg-rose-50 border-rose-400 shadow-[0_4px_0_#e11d48] text-rose-950"
                      : "bg-white border-[#E5E5E5] shadow-[0_4px_0_#E5E5E5] hover:bg-stone-50"
                  }`}
                >
                  <span className="w-6 h-6 rounded-lg bg-stone-100 flex items-center justify-center text-[11px] font-extrabold">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <MathText text={opt} />
                </button>
              );
            })}
          </div>

          {previewSelected !== null && (
            <div className="p-3.5 rounded-[16px] bg-emerald-50 border-2 border-[#58CC02]/40 text-xs text-emerald-950 space-y-1">
              <div className="font-extrabold flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#58CC02]" />
                Instant Step-by-Step Explanation
              </div>
              <p className="text-stone-700 font-semibold leading-relaxed">
                <MathText text="Subtract $5$ from both sides: $2x = 6$. Divide by $2$ to get $x = 3$." />
              </p>
            </div>
          )}
        </div>
      </section>

      {/* c) Three feature cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="rounded-[20px] bg-white border-2 border-[#E5E5E5] border-b-[6px] p-6 space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-amber-100 text-[#C76A00] flex items-center justify-center">
            <BookOpen className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-[22px] text-[#111827]">
            Interactive Lessons
          </h3>
          <p className="text-[16px] text-stone-600 font-semibold leading-relaxed">
            Visual slides with formulas and pro tips before any timed question.
          </p>
        </div>

        <div className="rounded-[20px] bg-white border-2 border-[#E5E5E5] border-b-[6px] p-6 space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-[#111827] text-[#FFC800] flex items-center justify-center">
            <Compass className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-[22px] text-[#111827]">
            Adaptive SAT Path
          </h3>
          <p className="text-[16px] text-stone-600 font-semibold leading-relaxed">
            Structured Reading & Writing and Math nodes for your target tier.
          </p>
        </div>

        <div className="rounded-[20px] bg-white border-2 border-[#E5E5E5] border-b-[6px] p-6 space-y-3">
          <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-[#46A302] flex items-center justify-center">
            <Activity className="w-5 h-5" />
          </div>
          <h3 className="font-extrabold text-[22px] text-[#111827]">
            Real-Time Progress
          </h3>
          <p className="text-[16px] text-stone-600 font-semibold leading-relaxed">
            XP, daily streaks, a split-screen arena, calculator and timer.
          </p>
        </div>
      </section>

      {/* d) Learning path nodes (56px circles in zigzag) */}
      <section className="flex items-center justify-center gap-4 sm:gap-6 py-4">
        {pathNodes.map((node) => {
          const style =
            node.state === "completed"
              ? "bg-[#58CC02] text-white shadow-[0_5px_0_#46A302]"
              : node.state === "current"
              ? "bg-[#FFC800] text-[#111827] shadow-[0_5px_0_#D7A700]"
              : "bg-[#E5E5E5] text-stone-500 shadow-[0_5px_0_#AFAFAF]";
          return (
            <div
              key={node.num}
              className={`w-[56px] h-[56px] rounded-full flex items-center justify-center font-extrabold text-base ${style} ${node.offset}`}
            >
              {node.state === "completed" ? (
                <Check className="w-6 h-6 stroke-[3]" />
              ) : node.state === "locked" ? (
                <Lock className="w-5 h-5" />
              ) : (
                node.num
              )}
            </div>
          );
        })}
      </section>

      {/* e) Two course cards */}
      <section className="space-y-6">
        <h2 className="text-[28px] font-extrabold text-[#111827]">
          Structured Courses for Every Section
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-[20px] bg-white border-2 border-[#E5E5E5] border-b-[6px] p-6 space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-[#111827] text-[#FFC800] text-xs font-extrabold">
              SAT MATH
            </span>
            <h3 className="text-[22px] font-extrabold text-[#111827]">
              Linear Equations, Systems & Functions
            </h3>
            <p className="text-[16px] text-stone-600 font-semibold leading-relaxed">
              Master slope-intercept shortcuts, quadratics, and exponential
              models with interactive KaTeX slides.
            </p>
            <button
              onClick={() => onOpenAuth("register")}
              className="w-full min-h-[48px] rounded-[16px] bg-[#111827] text-white font-extrabold text-sm shadow-[0_5px_0_#000000] active:translate-y-[4px] active:shadow-[0_1px_0_#000000] transition-all"
            >
              Unlock Math Track
            </button>
          </div>

          <div className="rounded-[20px] bg-white border-2 border-[#E5E5E5] border-b-[6px] p-6 space-y-4">
            <span className="inline-block px-3 py-1 rounded-full bg-amber-100 text-[#C76A00] text-xs font-extrabold">
              READING & WRITING
            </span>
            <h3 className="text-[22px] font-extrabold text-[#111827]">
              Craft, Structure & Textual Evidence
            </h3>
            <p className="text-[16px] text-stone-600 font-semibold leading-relaxed">
              Eliminate trap answers, decode vocabulary in context, and master
              rhetorical synthesis.
            </p>
            <button
              onClick={() => onOpenAuth("register")}
              className="w-full min-h-[48px] rounded-[16px] bg-[#111827] text-white font-extrabold text-sm shadow-[0_5px_0_#000000] active:translate-y-[4px] active:shadow-[0_1px_0_#000000] transition-all"
            >
              Unlock Reading Track
            </button>
          </div>
        </div>
      </section>

      {/* f) Final CTA */}
      <section className="rounded-[20px] bg-white border-2 border-[#E5E5E5] border-b-[6px] p-8 sm:p-10 text-center space-y-4">
        <h2 className="text-[28px] font-extrabold text-[#111827]">
          Ready to hit your 2027 SAT Goal?
        </h2>
        <p className="text-[16px] text-stone-600 font-semibold max-w-lg mx-auto">
          Pick your target score tier and start your first interactive lesson.
        </p>
        <button
          onClick={() => onOpenAuth("register")}
          className="min-h-[48px] px-8 py-3 rounded-[16px] bg-[#FF9900] hover:bg-[#ffaa22] text-[#111827] font-extrabold text-sm shadow-[0_5px_0_#C76A00] active:translate-y-[4px] active:shadow-[0_1px_0_#C76A00] transition-all inline-flex items-center justify-center gap-2"
        >
          Create Free Account
          <ArrowRight className="w-4 h-4" />
        </button>
      </section>

      {/* g) Footer */}
      <footer className="pt-6 border-t-2 border-[#E5E5E5] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs font-semibold text-stone-500">
        <p>
          SAT® is a trademark registered by the College Board, which is not
          affiliated with and does not endorse this site.
        </p>
        <div className="flex items-center gap-4">
          <Link href="/privacy" className="hover:text-[#111827]">
            Privacy
          </Link>
          <Link href="/terms" className="hover:text-[#111827]">
            Terms
          </Link>
          <Link href="/refund" className="hover:text-[#111827]">
            Refund Policy
          </Link>
          <a href="mailto:javalaradash@gmail.com" className="hover:text-[#111827]">
            Contact
          </a>
        </div>
      </footer>
    </div>
  );
}
