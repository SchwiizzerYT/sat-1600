import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Flame, Mail, ShieldCheck, Trophy, User } from "lucide-react";
import { getServerSession, isAdminEmail } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export const instant = false;

export default async function ProfilePage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/?auth=required");
  }

  let name = session.name;
  let email = session.email;
  let role = isAdminEmail(session.email) ? "ADMIN" : session.role;
  let targetLevel = "1200-1400 Builder";
  let xp = 0;
  let streak = 1;

  try {
    const dbUser = await prisma.user.findUnique({
      where: { id: session.userId },
      select: {
        name: true,
        email: true,
        role: true,
        targetLevel: true,
        xp: true,
        streak: true,
      },
    });
    if (dbUser) {
      name = dbUser.name;
      email = dbUser.email;
      role = isAdminEmail(dbUser.email) ? "ADMIN" : (dbUser.role as "ADMIN" | "STUDENT");
      targetLevel = dbUser.targetLevel;
      xp = dbUser.xp;
      streak = dbUser.streak;
    }
  } catch {
    // Fallback to JWT session on serverless read-only DB
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#111827] p-6 sm:p-10">
      <div className="max-w-2xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm font-semibold text-stone-600 hover:text-[#111827]"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to SAT 1600
          </Link>
          {role === "ADMIN" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#111827] text-white text-xs font-bold hover:bg-stone-800"
            >
              <ShieldCheck className="w-4 h-4 text-amber-400" />
              Open Admin Panel
            </Link>
          )}
        </div>

        <div className="rounded-3xl bg-white border border-stone-200 p-8 shadow-sm space-y-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center">
              <User className="w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#111827]">{name}</h1>
              <div className="flex items-center gap-1.5 text-sm text-stone-500 mt-0.5">
                <Mail className="w-4 h-4" />
                {email}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
              Role: {role}
            </span>
            <span className="px-3 py-1 rounded-full bg-stone-100 text-stone-700 text-xs font-bold">
              Target: {targetLevel}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-2">
            <div className="rounded-2xl bg-[#FAF9F6] border border-stone-200 p-4 flex items-center gap-3">
              <Trophy className="w-6 h-6 text-amber-500" />
              <div>
                <div className="text-xs text-stone-500 font-semibold">Total XP</div>
                <div className="text-xl font-extrabold">{xp} XP</div>
              </div>
            </div>
            <div className="rounded-2xl bg-[#FAF9F6] border border-stone-200 p-4 flex items-center gap-3">
              <Flame className="w-6 h-6 text-amber-500 fill-amber-500" />
              <div>
                <div className="text-xs text-stone-500 font-semibold">Daily Streak</div>
                <div className="text-xl font-extrabold">{streak} Days</div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
