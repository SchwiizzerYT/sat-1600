"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Calculator,
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ArrowLeft,
  Sparkles,
} from "lucide-react";
import type { QuestionItem } from "@/types/sat";
import { MathText } from "./MathText";
import { CalculatorModal } from "./CalculatorModal";

interface PracticeArenaProps {
  questions: QuestionItem[];
  onQuestionChange: (questionId: string) => void;
  onAnswerResult: (correct: boolean, questionId: string) => void;
  onExit: () => void;
}

export function PracticeArena({
  questions,
  onQuestionChange,
  onAnswerResult,
  onExit,
}: PracticeArenaProps) {
  const [index, setIndex] = useState(0);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [calcOpen, setCalcOpen] = useState(false);

  const current = questions[index];

  useEffect(() => {
    if (current) {
      onQuestionChange(`question:${current.id}`);
    }
  }, [current, onQuestionChange]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  if (!current) {
    return (
      <div className="rounded-2xl border border-stone-200 bg-white p-8 text-center">
        <p className="text-stone-600 mb-4">No questions available in this set.</p>
        <button
          onClick={onExit}
          className="px-5 py-2.5 rounded-xl bg-[#111827] text-white font-semibold text-sm"
        >
          Back to Curriculum
        </button>
      </div>
    );
  }

  const options = JSON.parse(current.optionsJson) as string[];
  const isCorrect = selectedIdx === current.correctIdx;

  const mins = String(Math.floor(seconds / 60)).padStart(2, "0");
  const secs = String(seconds % 60).padStart(2, "0");

  function handleCheck() {
    if (selectedIdx === null || submitted) return;
    setSubmitted(true);
    onAnswerResult(selectedIdx === current.correctIdx, current.id);
  }

  function handleNext() {
    if (index + 1 < questions.length) {
      setIndex((i) => i + 1);
      setSelectedIdx(null);
      setSubmitted(false);
    } else {
      onExit();
    }
  }

  return (
    <div className="space-y-4">
      {/* Arena Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-white border border-stone-200 px-4 py-3 shadow-xs">
        <div className="flex items-center gap-3">
          <button
            onClick={onExit}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-600 hover:text-[#111827]"
          >
            <ArrowLeft className="w-4 h-4" />
            Exit Arena
          </button>
          <span className="h-4 w-px bg-stone-200" />
          <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
            {current.section} • {current.difficulty}
          </span>
          <span className="text-sm font-semibold text-stone-600">
            Question {index + 1} of {questions.length}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="inline-flex items-center gap-1.5 text-sm font-mono font-semibold text-stone-700 bg-stone-100 px-3 py-1.5 rounded-xl">
            <Clock className="w-4 h-4 text-amber-600" />
            {mins}:{secs}
          </div>
          <button
            onClick={() => setCalcOpen(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-200 border-b-3 border-b-stone-300 text-sm font-semibold hover:bg-stone-50 active:translate-y-0.5"
          >
            <Calculator className="w-4 h-4 text-amber-600" />
            Calculator
          </button>
        </div>
      </div>

      {/* Split-Screen Arena */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Left Pane: Passage / Problem */}
        <div className="rounded-2xl bg-white border border-stone-200 p-6 shadow-xs flex flex-col justify-between">
          <div>
            <div className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-3">
              {current.passage ? "Reading Passage & Prompt" : "Problem Statement"}
            </div>

            {current.passage && (
              <div className="mb-5 p-4 rounded-xl bg-[#FAF9F6] border border-stone-200 text-stone-800 leading-relaxed text-[15px]">
                {current.passage}
              </div>
            )}

            <div className="text-lg font-medium text-[#111827] leading-relaxed">
              <MathText text={current.prompt} />
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-stone-100 text-xs text-stone-400 flex items-center justify-between">
            <span>Question ID: {current.id}</span>
            <span>Digital SAT Format</span>
          </div>
        </div>

        {/* Right Pane: Interactive Options + Explanation */}
        <div className="rounded-2xl bg-white border border-stone-200 p-6 shadow-xs flex flex-col justify-between">
          <div className="space-y-3">
            <div className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2">
              Select the Best Answer
            </div>

            {options.map((opt, idx) => {
              const letter = String.fromCharCode(65 + idx);
              const isSelected = selectedIdx === idx;
              let cardStyle =
                "bg-[#FAF9F6] border-stone-200 border-b-stone-300 hover:bg-stone-100";

              if (submitted) {
                if (idx === current.correctIdx) {
                  cardStyle =
                    "bg-emerald-50 border-emerald-400 border-b-emerald-600 text-emerald-950";
                } else if (isSelected && idx !== current.correctIdx) {
                  cardStyle =
                    "bg-rose-50 border-rose-400 border-b-rose-600 text-rose-950";
                }
              } else if (isSelected) {
                cardStyle =
                  "bg-amber-50 border-amber-400 border-b-amber-600 text-[#111827]";
              }

              return (
                <motion.button
                  key={idx}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => !submitted && setSelectedIdx(idx)}
                  disabled={submitted}
                  className={`w-full text-left p-4 rounded-xl border border-b-4 transition-all flex items-center gap-3 ${cardStyle}`}
                >
                  <span className="w-7 h-7 rounded-lg bg-white border border-stone-300 flex items-center justify-center text-xs font-bold shrink-0">
                    {letter}
                  </span>
                  <span className="text-[15px] font-medium">
                    <MathText text={opt} />
                  </span>
                </motion.button>
              );
            })}

            {submitted && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-4 p-4 rounded-xl border ${
                  isCorrect
                    ? "bg-emerald-50/80 border-emerald-200"
                    : "bg-rose-50/80 border-rose-200"
                }`}
              >
                <div className="flex items-center gap-2 font-bold text-sm mb-1.5">
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                      <span className="text-emerald-900">
                        Correct! +25 XP earned
                      </span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-5 h-5 text-rose-600" />
                      <span className="text-rose-900">
                        Not quite — review the explanation below
                      </span>
                    </>
                  )}
                </div>
                <p className="text-sm text-stone-700 leading-relaxed">
                  <MathText text={current.explanation} />
                </p>
              </motion.div>
            )}
          </div>

          <div className="mt-6 pt-4 border-t border-stone-100 flex justify-end">
            {!submitted ? (
              <button
                onClick={handleCheck}
                disabled={selectedIdx === null}
                className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#111827] font-bold text-sm border-b-4 border-amber-700 active:border-b-0 active:translate-y-1 transition-all disabled:opacity-40 inline-flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                Check Answer
              </button>
            ) : (
              <button
                onClick={handleNext}
                className="px-6 py-3 rounded-xl bg-[#111827] hover:bg-stone-800 text-white font-bold text-sm border-b-4 border-black active:border-b-0 active:translate-y-1 transition-all inline-flex items-center gap-2"
              >
                {index + 1 < questions.length
                  ? "Next Question"
                  : "Finish Practice"}
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>

      <CalculatorModal open={calcOpen} onClose={() => setCalcOpen(false)} />
    </div>
  );
}
