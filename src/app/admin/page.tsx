"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  KeyRound,
  PlusCircle,
  RefreshCw,
  ShieldCheck,
  Users,
  Activity,
  X,
} from "lucide-react";
import type { ActivityLogRow, AdminUserRow } from "@/types/sat";

export default function AdminDashboardPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [logs, setLogs] = useState<ActivityLogRow[]>([]);
  const [loading, setLoading] = useState(true);

  // Password reset modal state
  const [resetTarget, setResetTarget] = useState<AdminUserRow | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [resetMsg, setResetMsg] = useState<string | null>(null);

  // Content Manager state
  const [contentType, setContentType] = useState<"LESSON" | "QUESTION">("QUESTION");
  const [section, setSection] = useState<"MATH" | "READING">("MATH");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [prompt, setPrompt] = useState("");
  const [passage, setPassage] = useState("");
  const [optA, setOptA] = useState("");
  const [optB, setOptB] = useState("");
  const [optC, setOptC] = useState("");
  const [optD, setOptD] = useState("");
  const [correctIdx, setCorrectIdx] = useState(0);
  const [explanation, setExplanation] = useState("");
  const [contentStatus, setContentStatus] = useState<string | null>(null);

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/overview");
      if (res.ok) {
        const data = (await res.json()) as {
          users: AdminUserRow[];
          logs: ActivityLogRow[];
        };
        setUsers(data.users);
        setLogs(data.logs);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchOverview();
    const id = window.setInterval(() => {
      void fetchOverview();
    }, 15000);
    return () => window.clearInterval(id);
  }, [fetchOverview]);

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!resetTarget) return;
    setResetMsg(null);
    const res = await fetch("/api/admin/reset-password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ userId: resetTarget.id, newPassword }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (res.ok && data.ok) {
      setResetMsg("Password updated successfully.");
      setNewPassword("");
      void fetchOverview();
    } else {
      setResetMsg(data.error || "Failed to reset password.");
    }
  }

  async function handleCreateContent(e: React.FormEvent) {
    e.preventDefault();
    setContentStatus(null);
    const payload =
      contentType === "LESSON"
        ? { type: "LESSON", section, title, description }
        : {
            type: "QUESTION",
            section,
            passage: passage || undefined,
            prompt,
            options: [optA, optB, optC, optD],
            correctIdx,
            explanation,
          };

    const res = await fetch("/api/admin/content", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setContentStatus(
        contentType === "LESSON"
          ? "Lesson created!"
          : "SAT Question added to database!"
      );
      setTitle("");
      setDescription("");
      setPrompt("");
      setPassage("");
      setOptA("");
      setOptB("");
      setOptC("");
      setOptD("");
      setExplanation("");
    } else {
      setContentStatus("Failed to save content. Check all required fields.");
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111827] p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2.5 rounded-xl bg-white border border-stone-200 hover:bg-stone-100"
              aria-label="Back to app"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <div className="flex items-center gap-2 text-amber-600 text-xs font-bold uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                Admin Command Center
              </div>
              <h1 className="text-2xl font-bold tracking-tight">
                Live Users, Presence & Content
              </h1>
            </div>
          </div>

          <button
            onClick={() => void fetchOverview()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-stone-200 border-b-3 border-b-stone-300 text-sm font-semibold hover:bg-stone-50"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {/* Live User Table */}
        <section className="rounded-3xl bg-white border border-stone-200 shadow-xs overflow-hidden">
          <div className="px-6 py-4 border-b border-stone-200 flex items-center gap-2 font-bold">
            <Users className="w-5 h-5 text-amber-600" />
            Live User Table ({users.length})
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Gmail / Email</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Current Problem / Lesson</th>
                  <th className="px-4 py-3">Last Login / Logout</th>
                  <th className="px-4 py-3">Password Hash</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-stone-50/60">
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#111827]">{u.name}</div>
                      <div className="text-xs text-stone-500">
                        <span className="font-semibold text-amber-700">
                          {u.role}
                        </span>
                        {u.targetLevel && (
                          <span className="ml-1.5 px-1.5 py-0.5 rounded bg-stone-100 text-stone-700 font-medium">
                            {u.targetLevel}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-stone-700">
                      {u.email}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold ${
                          u.isOnline
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-stone-100 text-stone-600"
                        }`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${
                            u.isOnline ? "bg-emerald-500" : "bg-stone-400"
                          }`}
                        />
                        {u.isOnline ? "ONLINE" : "OFFLINE"}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-stone-700">
                      {u.currentTarget || "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-stone-500">
                      <div>
                        In:{" "}
                        {u.lastLoginAt
                          ? new Date(u.lastLoginAt).toLocaleString()
                          : "—"}
                      </div>
                      <div>
                        Out:{" "}
                        {u.lastLogoutAt
                          ? new Date(u.lastLogoutAt).toLocaleString()
                          : "—"}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-mono">
                      <span className="px-2 py-1 rounded-lg bg-stone-100 text-stone-700">
                        {u.hasPasswordHash ? `BCrypt (${u.hashPreview})` : "Missing"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => {
                          setResetTarget(u);
                          setResetMsg(null);
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 text-xs font-bold"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        Reset Password
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Bottom Grid: Activity Logs + Content Manager */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Activity Logs */}
          <section className="rounded-3xl bg-white border border-stone-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center gap-2 font-bold">
              <Activity className="w-5 h-5 text-amber-600" />
              Real-Time Activity Feed
            </div>
            <div className="space-y-2.5 max-h-96 overflow-y-auto pr-1">
              {logs.map((log) => (
                <div
                  key={log.id}
                  className="p-3 rounded-xl bg-[#FAF9F6] border border-stone-200 text-xs flex items-start justify-between gap-3"
                >
                  <div>
                    <span className="font-bold text-[#111827]">
                      {log.user.name}
                    </span>{" "}
                    <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-semibold">
                      {log.action}
                    </span>
                    {log.detail && (
                      <p className="text-stone-600 mt-1">{log.detail}</p>
                    )}
                  </div>
                  <span className="text-stone-400 shrink-0">
                    {new Date(log.createdAt).toLocaleTimeString()}
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* Content Manager */}
          <section className="rounded-3xl bg-white border border-stone-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold">
                <PlusCircle className="w-5 h-5 text-amber-600" />
                Content Manager
              </div>
              <div className="flex gap-1 bg-stone-100 p-1 rounded-xl text-xs font-bold">
                <button
                  type="button"
                  onClick={() => setContentType("QUESTION")}
                  className={`px-3 py-1 rounded-lg ${
                    contentType === "QUESTION" ? "bg-white shadow-xs" : "text-stone-500"
                  }`}
                >
                  Add Question
                </button>
                <button
                  type="button"
                  onClick={() => setContentType("LESSON")}
                  className={`px-3 py-1 rounded-lg ${
                    contentType === "LESSON" ? "bg-white shadow-xs" : "text-stone-500"
                  }`}
                >
                  Add Lesson
                </button>
              </div>
            </div>

            <form onSubmit={handleCreateContent} className="space-y-3 text-sm">
              <select
                value={section}
                onChange={(e) =>
                  setSection(e.target.value as "MATH" | "READING")
                }
                className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-[#FAF9F6] font-semibold"
              >
                <option value="MATH">SAT Math</option>
                <option value="READING">Reading & Writing</option>
              </select>

              {contentType === "LESSON" ? (
                <>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Lesson Title"
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                  <textarea
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Lesson Description"
                    rows={3}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                </>
              ) : (
                <>
                  <textarea
                    value={passage}
                    onChange={(e) => setPassage(e.target.value)}
                    placeholder="Optional Reading Passage"
                    rows={2}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                  <input
                    required
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Question Prompt (supports $LaTeX$)"
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      required
                      value={optA}
                      onChange={(e) => setOptA(e.target.value)}
                      placeholder="Option A"
                      className="px-3 py-2 rounded-xl border border-stone-300"
                    />
                    <input
                      required
                      value={optB}
                      onChange={(e) => setOptB(e.target.value)}
                      placeholder="Option B"
                      className="px-3 py-2 rounded-xl border border-stone-300"
                    />
                    <input
                      required
                      value={optC}
                      onChange={(e) => setOptC(e.target.value)}
                      placeholder="Option C"
                      className="px-3 py-2 rounded-xl border border-stone-300"
                    />
                    <input
                      required
                      value={optD}
                      onChange={(e) => setOptD(e.target.value)}
                      placeholder="Option D"
                      className="px-3 py-2 rounded-xl border border-stone-300"
                    />
                  </div>
                  <select
                    value={correctIdx}
                    onChange={(e) => setCorrectIdx(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300 bg-[#FAF9F6]"
                  >
                    <option value={0}>Correct: Option A</option>
                    <option value={1}>Correct: Option B</option>
                    <option value={2}>Correct: Option C</option>
                    <option value={3}>Correct: Option D</option>
                  </select>
                  <textarea
                    required
                    value={explanation}
                    onChange={(e) => setExplanation(e.target.value)}
                    placeholder="Step-by-step explanation"
                    rows={2}
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
                </>
              )}

              {contentStatus && (
                <div className="text-xs font-semibold text-amber-800 bg-amber-50 px-3 py-2 rounded-xl">
                  {contentStatus}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-[#111827] text-white font-bold border-b-4 border-black active:border-b-0 active:translate-y-1 transition-all"
              >
                Save to Database
              </button>
            </form>
          </section>
        </div>
      </div>

      {/* 1-Click Password Reset Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white border border-stone-200 p-6 shadow-2xl relative space-y-4">
            <button
              onClick={() => setResetTarget(null)}
              className="absolute right-4 top-4 text-stone-400 hover:text-stone-700"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-bold text-lg">Reset Password</h3>
            <p className="text-xs text-stone-500">
              Setting a new password for <strong>{resetTarget.email}</strong>
            </p>
            <form onSubmit={handleResetPassword} className="space-y-3">
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (6+ chars)"
                className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm"
              />
              {resetMsg && (
                <div className="text-xs font-semibold text-emerald-700 bg-emerald-50 px-3 py-2 rounded-xl">
                  {resetMsg}
                </div>
              )}
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-amber-500 text-[#111827] font-bold text-sm border-b-4 border-amber-700"
              >
                Confirm Password Reset
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
