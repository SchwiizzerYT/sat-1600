"use client";

import { useState } from "react";
import { X, Delete } from "lucide-react";

export function CalculatorModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [expr, setExpr] = useState("");
  const [result, setResult] = useState<string>("0");

  if (!open) return null;

  function append(val: string) {
    setExpr((prev) => prev + val);
  }

  function evaluate() {
    try {
      // Safe arithmetic evaluation for basic SAT calculator
      const sanitized = expr.replace(/[^0-9+\-*/().\s]/g, "");
      if (!sanitized) return;
      const fn = new Function(`return (${sanitized})`) as () => number;
      const out = fn();
      if (typeof out === "number" && Number.isFinite(out)) {
        setResult(String(Number(out.toFixed(6))));
      } else {
        setResult("Error");
      }
    } catch {
      setResult("Error");
    }
  }

  const buttons = [
    "7",
    "8",
    "9",
    "/",
    "4",
    "5",
    "6",
    "*",
    "1",
    "2",
    "3",
    "-",
    "0",
    ".",
    "(",
    ")",
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-xs p-4">
      <div className="w-full max-w-xs rounded-2xl bg-[#FAF9F6] border border-stone-300 shadow-2xl p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-bold uppercase tracking-wider text-stone-500">
            SAT Calculator
          </span>
          <button
            onClick={onClose}
            className="p-1 rounded-lg hover:bg-stone-200 text-stone-500"
            aria-label="Close calculator"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-xl bg-[#111827] text-[#FAF9F6] p-3 mb-3 text-right font-mono">
          <div className="text-xs text-stone-400 min-h-4 truncate">
            {expr || "0"}
          </div>
          <div className="text-2xl font-bold truncate">{result}</div>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {buttons.map((b) => (
            <button
              key={b}
              onClick={() => append(b)}
              className="py-2.5 rounded-xl bg-white border border-stone-200 border-b-3 border-b-stone-300 font-semibold text-sm hover:bg-stone-50 active:translate-y-0.5"
            >
              {b}
            </button>
          ))}
          <button
            onClick={() => {
              setExpr("");
              setResult("0");
            }}
            className="py-2.5 rounded-xl bg-rose-100 text-rose-800 border border-rose-200 border-b-3 border-b-rose-300 font-semibold text-sm"
          >
            AC
          </button>
          <button
            onClick={() => setExpr((p) => p.slice(0, -1))}
            className="py-2.5 rounded-xl bg-stone-200 text-stone-800 border border-stone-300 border-b-3 border-b-stone-400 font-semibold text-sm flex items-center justify-center"
            aria-label="Backspace"
          >
            <Delete className="w-4 h-4" />
          </button>
          <button
            onClick={() => append("+")}
            className="py-2.5 rounded-xl bg-white border border-stone-200 border-b-3 border-b-stone-300 font-semibold text-sm"
          >
            +
          </button>
          <button
            onClick={evaluate}
            className="py-2.5 rounded-xl bg-amber-500 text-[#111827] border-b-3 border-amber-700 font-bold text-sm"
          >
            =
          </button>
        </div>
      </div>
    </div>
  );
}
