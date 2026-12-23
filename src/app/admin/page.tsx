"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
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
  Search,
  Ban,
  CheckCircle,
  Trash2,
  Eye,
  BookOpen,
  HelpCircle,
} from "lucide-react";
import type {
  ActivityLogRow,
  AdminStats,
  AdminUserRow,
  LessonItem,
  QuestionItem,
} from "@/types/sat";
import { MathText } from "@/components/MathText";
import { AdminBillingPanel } from "@/components/AdminBillingPanel";

const ACTION_LABELS: Record<string, string> = {
  LOGIN: "Signed In",
  LOGOUT: "Signed Out",
  HEARTBEAT: "Active",
  ANSWER_CORRECT: "Solved Question (+25 XP)",
  ANSWER_WRONG: "Attempted Question",
  LESSON_COMPLETE: "Completed Lesson",
  PASSWORD_RESET: "Password Reset",
  USER_BLOCKED: "User Blocked",
  USER_UNBLOCKED: "User Unblocked",
};

export default function AdminDashboardPage() {
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [logs, setLogs] = useState<ActivityLogRow[]>([]);
  const [lessons, setLessons] = useState<LessonItem[]>([]);
  const [questions, setQuestions] = useState<(QuestionItem & { topic?: string })[]>([]);
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    activeToday: 0,
    totalQuestions: 0,
    answersToday: 0,
  });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // User filters & pagination
  const [userSearch, setUserSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "ADMIN" | "STUDENT">("ALL");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "ONLINE" | "OFFLINE" | "BLOCKED"
  >("ALL");
  const [page, setPage] = useState(1);
  const pageSize = 10;

  // Modals
  const [detailUser, setDetailUser] = useState<AdminUserRow | null>(null);
  const [resetTarget, setResetTarget] = useState<AdminUserRow | null>(null);
  const [newPassword, setNewPassword] = useState("");
  const [confirmReset, setConfirmReset] = useState(false);
  const [resetMsg, setResetMsg] = useState<string | null>(null);

  const [blockTarget, setBlockTarget] = useState<AdminUserRow | null>(null);

  // Content Manager state
  const [contentType, setContentType] = useState<"LESSON" | "QUESTION">("QUESTION");
  const [section, setSection] = useState<"MATH" | "READING">("MATH");
  const [topic, setTopic] = useState("Linear Equations");
  const [difficulty, setDifficulty] = useState<"EASY" | "MEDIUM" | "HARD">("MEDIUM");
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
  const [contentStatus, setContentStatus] = useState<{
    ok: boolean;
    msg: string;
  } | null>(null);

  // Content list search & delete confirmation
  const [contentSearch, setContentSearch] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{
    type: "QUESTION" | "LESSON";
    id: string;
    label: string;
  } | null>(null);

  const fetchOverview = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch("/api/admin/overview");
      if (!res.ok) {
        const err = (await res.json()) as { error?: string };
        setLoadError(err.error || "Failed to load admin data.");
        return;
      }
      const data = (await res.json()) as {
        users: AdminUserRow[];
        logs: ActivityLogRow[];
        lessons: LessonItem[];
        questions: (QuestionItem & { topic?: string })[];
        stats: AdminStats;
      };
      setUsers(data.users);
      setLogs(data.logs);
      setLessons(data.lessons ?? []);
      setQuestions(data.questions ?? []);
      if (data.stats) setStats(data.stats);
    } catch {
      setLoadError("Network error loading admin overview.");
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

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const q = userSearch.trim().toLowerCase();
      const matchesSearch =
        !q ||
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q);
      const matchesRole = roleFilter === "ALL" || u.role === roleFilter;
      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ONLINE" && u.isOnline && !u.isBlocked) ||
        (statusFilter === "OFFLINE" && !u.isOnline && !u.isBlocked) ||
        (statusFilter === "BLOCKED" && u.isBlocked);
      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [users, userSearch, roleFilter, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / pageSize));
  const pagedUsers = filteredUsers.slice((page - 1) * pageSize, page * pageSize);

  const filteredQuestions = useMemo(() => {
    const q = contentSearch.trim().toLowerCase();
    return questions.filter(
      (item) =>
        !q ||
        item.prompt.toLowerCase().includes(q) ||
        (item.topic || "").toLowerCase().includes(q) ||
        item.section.toLowerCase().includes(q)
    );
  }, [questions, contentSearch]);

  const filteredLessons = useMemo(() => {
    const q = contentSearch.trim().toLowerCase();
    return lessons.filter(
      (item) =>
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.section.toLowerCase().includes(q)
    );
  }, [lessons, contentSearch]);

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!resetTarget || !confirmReset) return;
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
      setConfirmReset(false);
      void fetchOverview();
    } else {
      setResetMsg(data.error || "Failed to reset password.");
    }
  }

  async function handleToggleBlock() {
    if (!blockTarget) return;
    const res = await fetch("/api/admin/users", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId: blockTarget.id,
        isBlocked: !blockTarget.isBlocked,
      }),
    });
    if (res.ok) {
      setBlockTarget(null);
      void fetchOverview();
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
            topic,
            difficulty,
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
    const data = (await res.json()) as { ok?: boolean; error?: string };

    if (res.ok && data.ok) {
      setContentStatus({
        ok: true,
        msg:
          contentType === "LESSON"
            ? "Lesson saved to PostgreSQL!"
            : "SAT Question saved to PostgreSQL!",
      });
      setTitle("");
      setDescription("");
      setPrompt("");
      setPassage("");
      setOptA("");
      setOptB("");
      setOptC("");
      setOptD("");
      setExplanation("");
      void fetchOverview();
    } else {
      setContentStatus({
        ok: false,
        msg: data.error || "Failed to save content. Check all required fields.",
      });
    }
  }

  async function handleDeleteContent() {
    if (!deleteTarget) return;
    const res = await fetch(
      `/api/admin/content?type=${deleteTarget.type}&id=${encodeURIComponent(
        deleteTarget.id
      )}`,
      { method: "DELETE" }
    );
    if (res.ok) {
      setDeleteTarget(null);
      void fetchOverview();
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111827] p-4 sm:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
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
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                Users, Content & Live Activity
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

        {loadError && (
          <div className="rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 text-sm font-medium">
            {loadError}
          </div>
        )}

        {/* Summary Cards (Real Data Only) */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-2xl bg-white border border-stone-200 p-4 shadow-xs">
            <div className="text-xs font-semibold text-stone-500 uppercase">
              Total Users
            </div>
            <div className="text-2xl font-extrabold text-[#111827] mt-1">
              {stats.totalUsers}
            </div>
          </div>
          <div className="rounded-2xl bg-white border border-stone-200 p-4 shadow-xs">
            <div className="text-xs font-semibold text-stone-500 uppercase">
              Active Today
            </div>
            <div className="text-2xl font-extrabold text-emerald-700 mt-1">
              {stats.activeToday}
            </div>
          </div>
          <div className="rounded-2xl bg-white border border-stone-200 p-4 shadow-xs">
            <div className="text-xs font-semibold text-stone-500 uppercase">
              Questions
            </div>
            <div className="text-2xl font-extrabold text-amber-600 mt-1">
              {stats.totalQuestions}
            </div>
          </div>
          <div className="rounded-2xl bg-white border border-stone-200 p-4 shadow-xs">
            <div className="text-xs font-semibold text-stone-500 uppercase">
              Answers Today
            </div>
            <div className="text-2xl font-extrabold text-[#111827] mt-1">
              {stats.answersToday}
            </div>
          </div>
        </div>

        {/* Live User Table */}
        <section className="rounded-3xl bg-white border border-stone-200 shadow-xs overflow-hidden">
          <div className="px-4 sm:px-6 py-4 border-b border-stone-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-bold">
              <Users className="w-5 h-5 text-amber-600" />
              Users ({filteredUsers.length})
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
                <input
                  value={userSearch}
                  onChange={(e) => {
                    setUserSearch(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search name or email..."
                  className="pl-8 pr-3 py-1.5 rounded-xl border border-stone-300 text-xs bg-[#FAF9F6] focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value as "ALL" | "ADMIN" | "STUDENT");
                  setPage(1);
                }}
                className="px-2.5 py-1.5 rounded-xl border border-stone-300 text-xs font-semibold bg-[#FAF9F6]"
              >
                <option value="ALL">All Roles</option>
                <option value="ADMIN">ADMIN</option>
                <option value="STUDENT">STUDENT</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(
                    e.target.value as "ALL" | "ONLINE" | "OFFLINE" | "BLOCKED"
                  );
                  setPage(1);
                }}
                className="px-2.5 py-1.5 rounded-xl border border-stone-300 text-xs font-semibold bg-[#FAF9F6]"
              >
                <option value="ALL">All Status</option>
                <option value="ONLINE">ONLINE</option>
                <option value="OFFLINE">OFFLINE</option>
                <option value="BLOCKED">BLOCKED</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-stone-50 text-xs uppercase text-stone-500 border-b border-stone-200">
                <tr>
                  <th className="px-4 py-3">User</th>
                  <th className="px-4 py-3">Gmail / Email</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Current Activity</th>
                  <th className="px-4 py-3">Last Login / Logout</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {pagedUsers.map((u) => (
                  <tr key={u.id} className="hover:bg-stone-50/60">
                    <td className="px-4 py-3">
                      <div className="font-bold text-[#111827]">{u.name}</div>
                      <div className="flex flex-wrap items-center gap-1.5 mt-0.5 text-xs">
                        <span className="font-semibold text-amber-700">
                          {u.role}
                        </span>
                        <span className="px-1.5 py-0.5 rounded bg-stone-100 text-stone-700 font-medium whitespace-nowrap">
                          {u.targetLevel}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-xs font-medium text-stone-700">
                      {u.email}
                    </td>
                    <td className="px-4 py-3">
                      {u.isBlocked ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 whitespace-nowrap">
                          BLOCKED
                        </span>
                      ) : (
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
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
                      )}
                    </td>
                    <td className="px-4 py-3 text-xs text-stone-700">
                      {u.currentTarget || "—"}
                    </td>
                    <td className="px-4 py-3 text-xs text-stone-500 whitespace-nowrap">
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
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => setDetailUser(u)}
                          className="p-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700"
                          title="View Details"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => {
                            setResetTarget(u);
                            setConfirmReset(false);
                            setResetMsg(null);
                          }}
                          className="p-1.5 rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-900"
                          title="Reset Password"
                        >
                          <KeyRound className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setBlockTarget(u)}
                          className={`p-1.5 rounded-lg ${
                            u.isBlocked
                              ? "bg-emerald-100 hover:bg-emerald-200 text-emerald-800"
                              : "bg-rose-100 hover:bg-rose-200 text-rose-800"
                          }`}
                          title={u.isBlocked ? "Unblock User" : "Block User"}
                        >
                          {u.isBlocked ? (
                            <CheckCircle className="w-3.5 h-3.5" />
                          ) : (
                            <Ban className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className="px-6 py-3 border-t border-stone-200 flex items-center justify-between text-xs">
              <span className="text-stone-500">
                Page {page} of {totalPages}
              </span>
              <div className="flex gap-2">
                <button
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="px-3 py-1 rounded-lg border border-stone-200 disabled:opacity-40"
                >
                  Prev
                </button>
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage((p) => p + 1)}
                  className="px-3 py-1 rounded-lg border border-stone-200 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Bottom Grid: Activity Logs + Content Manager */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Activity Logs */}
          <section className="rounded-3xl bg-white border border-stone-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold">
                <Activity className="w-5 h-5 text-amber-600" />
                Real-Time Activity Feed
              </div>
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                Live (15s)
              </span>
            </div>
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto pr-1">
              {logs.length === 0 ? (
                <p className="text-xs text-stone-500">No activity logs yet.</p>
              ) : (
                logs.map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl bg-[#FAF9F6] border border-stone-200 text-xs flex items-start justify-between gap-3"
                  >
                    <div>
                      <span className="font-bold text-[#111827]">
                        {log.user.name}
                      </span>{" "}
                      <span className="px-1.5 py-0.5 rounded bg-amber-100 text-amber-900 font-semibold">
                        {ACTION_LABELS[log.action] || log.action}
                      </span>
                      {log.detail && (
                        <p className="text-stone-600 mt-1">{log.detail}</p>
                      )}
                    </div>
                    <span className="text-stone-400 shrink-0 text-right">
                      {new Date(log.createdAt).toLocaleString()}
                    </span>
                  </div>
                ))
              )}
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
                    contentType === "QUESTION"
                      ? "bg-white shadow-xs"
                      : "text-stone-500"
                  }`}
                >
                  Add Question
                </button>
                <button
                  type="button"
                  onClick={() => setContentType("LESSON")}
                  className={`px-3 py-1 rounded-lg ${
                    contentType === "LESSON"
                      ? "bg-white shadow-xs"
                      : "text-stone-500"
                  }`}
                >
                  Add Lesson
                </button>
              </div>
            </div>

            <form onSubmit={handleCreateContent} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={section}
                  onChange={(e) =>
                    setSection(e.target.value as "MATH" | "READING")
                  }
                  className="px-3 py-2 rounded-xl border border-stone-300 bg-[#FAF9F6] font-semibold"
                >
                  <option value="MATH">SAT Math</option>
                  <option value="READING">Reading & Writing</option>
                </select>

                {contentType === "QUESTION" && (
                  <select
                    value={difficulty}
                    onChange={(e) =>
                      setDifficulty(
                        e.target.value as "EASY" | "MEDIUM" | "HARD"
                      )
                    }
                    className="px-3 py-2 rounded-xl border border-stone-300 bg-[#FAF9F6] font-semibold"
                  >
                    <option value="EASY">Easy</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HARD">Hard</option>
                  </select>
                )}
              </div>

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
                  <input
                    required
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="Topic (e.g. Linear Equations, Transitions)"
                    className="w-full px-3 py-2 rounded-xl border border-stone-300"
                  />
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
                  {prompt && (
                    <div className="p-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200 text-xs">
                      <span className="font-bold text-stone-400 uppercase mr-2">
                        Preview:
                      </span>
                      <MathText text={prompt} />
                    </div>
                  )}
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
                <div
                  className={`text-xs font-semibold px-3 py-2 rounded-xl ${
                    contentStatus.ok
                      ? "text-emerald-800 bg-emerald-50"
                      : "text-rose-800 bg-rose-50"
                  }`}
                >
                  {contentStatus.msg}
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

        {/* Billing, Plans & Click Payments */}
        <AdminBillingPanel />

        {/* Existing Content List (Search & Delete) */}
        <section className="rounded-3xl bg-white border border-stone-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="font-bold flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-amber-600" />
              Saved Lessons ({filteredLessons.length}) & Questions ({filteredQuestions.length})
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-2.5" />
              <input
                value={contentSearch}
                onChange={(e) => setContentSearch(e.target.value)}
                placeholder="Search questions or lessons..."
                className="pl-8 pr-3 py-1.5 rounded-xl border border-stone-300 text-xs bg-[#FAF9F6]"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto pr-1">
            {filteredLessons.map((l) => (
              <div
                key={l.id}
                className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-stone-200 flex items-start justify-between gap-3 text-xs"
              >
                <div>
                  <span className="px-2 py-0.5 rounded bg-stone-200 text-stone-800 font-bold">
                    LESSON • {l.section}
                  </span>
                  <div className="font-bold text-sm mt-1">{l.title}</div>
                  <p className="text-stone-500 mt-0.5">{l.description}</p>
                </div>
                <button
                  onClick={() =>
                    setDeleteTarget({
                      type: "LESSON",
                      id: l.id,
                      label: l.title,
                    })
                  }
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                  title="Delete Lesson"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}

            {filteredQuestions.map((q) => (
              <div
                key={q.id}
                className="p-3.5 rounded-2xl bg-[#FAF9F6] border border-stone-200 flex items-start justify-between gap-3 text-xs"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <HelpCircle className="w-3.5 h-3.5 text-amber-600" />
                    <span className="font-bold text-amber-800">
                      {q.section} • {q.topic || "General"} • {q.difficulty}
                    </span>
                  </div>
                  <div className="mt-1 text-stone-800 font-medium">
                    <MathText text={q.prompt} />
                  </div>
                </div>
                <button
                  onClick={() =>
                    setDeleteTarget({
                      type: "QUESTION",
                      id: q.id,
                      label: q.prompt.slice(0, 40) + "...",
                    })
                  }
                  className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 shrink-0"
                  title="Delete Question"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* User Detail Modal */}
      {detailUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-stone-200 p-6 shadow-2xl relative space-y-3 text-sm">
            <button
              onClick={() => setDetailUser(null)}
              className="absolute right-4 top-4 text-stone-400 hover:text-stone-700"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-bold text-lg">{detailUser.name}</h3>
            <p className="text-xs text-stone-500">{detailUser.email}</p>
            <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
              <div className="p-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200">
                <span className="text-stone-400">Role:</span>{" "}
                <strong>{detailUser.role}</strong>
              </div>
              <div className="p-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200">
                <span className="text-stone-400">Auth:</span>{" "}
                <strong>{detailUser.authType}</strong>
              </div>
              <div className="p-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200">
                <span className="text-stone-400">XP:</span>{" "}
                <strong>{detailUser.xp}</strong>
              </div>
              <div className="p-2.5 rounded-xl bg-[#FAF9F6] border border-stone-200">
                <span className="text-stone-400">Streak:</span>{" "}
                <strong>{detailUser.streak}d</strong>
              </div>
            </div>
            <div className="text-xs text-stone-600 pt-1">
              Target Level: <strong>{detailUser.targetLevel}</strong>
            </div>
            <div className="text-xs text-stone-600">
              Current Activity: <strong>{detailUser.currentTarget || "—"}</strong>
            </div>
          </div>
        </div>
      )}

      {/* 1-Click Password Reset Modal with Confirmation */}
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
              User: <strong>{resetTarget.email}</strong> ({resetTarget.authType})
            </p>
            {resetTarget.authType !== "PASSWORD" ? (
              <div className="text-xs text-amber-800 bg-amber-50 p-3 rounded-xl border border-amber-200">
                This user signs in via Google/OTP only and does not have a
                password to reset.
              </div>
            ) : (
              <form onSubmit={handleResetPassword} className="space-y-3">
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="New one-time password (8+ chars)"
                  className="w-full px-3 py-2.5 rounded-xl border border-stone-300 text-sm"
                />
                <label className="flex items-center gap-2 text-xs text-stone-600">
                  <input
                    type="checkbox"
                    checked={confirmReset}
                    onChange={(e) => setConfirmReset(e.target.checked)}
                    required
                  />
                  Confirm one-time password reset (logged in audit feed)
                </label>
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
            )}
          </div>
        </div>
      )}

      {/* Block / Unblock Confirmation Modal */}
      {blockTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white border border-stone-200 p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-lg">
              {blockTarget.isBlocked ? "Unblock User?" : "Block User?"}
            </h3>
            <p className="text-xs text-stone-600">
              Are you sure you want to{" "}
              {blockTarget.isBlocked ? "unblock" : "block"}{" "}
              <strong>{blockTarget.email}</strong>?
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setBlockTarget(null)}
                className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => void handleToggleBlock()}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Content Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white border border-stone-200 p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-lg">Delete {deleteTarget.type}?</h3>
            <p className="text-xs text-stone-600">
              This will permanently remove <strong>{deleteTarget.label}</strong>{" "}
              from PostgreSQL.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-stone-200 text-xs font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={() => void handleDeleteContent()}
                className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
