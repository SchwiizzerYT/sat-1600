"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, ArrowRight, BookOpen, Lightbulb, Play } from "lucide-react";
import type { LessonItem, LessonSlide } from "@/types/sat";
import { MathText } from "./MathText";

interface LessonViewerProps {
  lesson: LessonItem;
  onStartQuiz: () => void;
  onBack: () => void;
}

export function LessonViewer({ lesson, onStartQuiz, onBack }: LessonViewerProps) {
  const slides = JSON.parse(lesson.slidesJson) as LessonSlide[];
  const [slideIdx, setSlideIdx] = useState(0);
  const current = slides[slideIdx];
  const isLast = slideIdx === slides.length - 1;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-stone-600 hover:text-[#111827]"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Path
        </button>
        <span className="text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-100 text-amber-800">
          {lesson.section} • Slide {slideIdx + 1} of {slides.length}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="h-2.5 w-full rounded-full bg-stone-200 overflow-hidden">
        <motion.div
          className="h-full bg-amber-500 rounded-full"
          initial={{ width: 0 }}
          animate={{ width: `${((slideIdx + 1) / slides.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {current && (
        <motion.div
          key={slideIdx}
          initial={{ opacity: 0, x: 16 }}
          animate={{ opacity: 1, x: 0 }}
          className="rounded-3xl bg-white border border-stone-200 p-8 shadow-sm space-y-6"
        >
          <div className="flex items-center gap-2 text-amber-600 text-xs font-bold uppercase tracking-wider">
            <BookOpen className="w-4 h-4" />
            <span>{lesson.title}</span>
          </div>

          <h2 className="text-2xl font-bold text-[#111827]">{current.title}</h2>

          <p className="text-stone-700 leading-relaxed text-base">
            <MathText text={current.content} />
          </p>

          {current.formula && (
            <div className="p-5 rounded-2xl bg-[#FAF9F6] border border-stone-200 text-center">
              <MathText text={current.formula} block />
            </div>
          )}

          {current.tip && (
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-amber-50 border border-amber-200">
              <Lightbulb className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="text-sm text-amber-950 font-medium">
                <span className="font-bold">SAT Pro Tip: </span>
                <MathText text={current.tip} />
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
            <button
              onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
              disabled={slideIdx === 0}
              className="px-4 py-2.5 rounded-xl border border-stone-200 border-b-3 border-b-stone-300 text-sm font-semibold text-stone-700 disabled:opacity-40 hover:bg-stone-50"
            >
              Previous
            </button>

            {!isLast ? (
              <button
                onClick={() => setSlideIdx((i) => i + 1)}
                className="px-6 py-2.5 rounded-xl bg-[#111827] text-white text-sm font-bold border-b-4 border-black active:border-b-0 active:translate-y-1 transition-all inline-flex items-center gap-2"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                onClick={onStartQuiz}
                className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#111827] text-sm font-bold border-b-4 border-amber-700 active:border-b-0 active:translate-y-1 transition-all inline-flex items-center gap-2"
              >
                <Play className="w-4 h-4 fill-current" />
                Start Practice Quiz ({lesson.questions.length} Qs)
              </button>
            )}
          </div>
        </motion.div>
      )}
    </div>
  );
}
