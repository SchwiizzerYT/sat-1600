import { redirect } from "next/navigation";
import { getServerSession, isAdminEmail } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProfileClient } from "@/components/ProfileClient";

export const instant = false;

export default async function ProfilePage() {
  const session = await getServerSession();
  if (!session) {
    redirect("/?auth=required");
  }

  const dbUser = await prisma.user.findUnique({
    where: { id: session.userId },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      targetLevel: true,
      xp: true,
      streak: true,
      createdAt: true,
      passwordHash: true,
    },
  });

  if (!dbUser) {
    redirect("/?auth=required");
  }

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
  sevenDaysAgo.setHours(0, 0, 0, 0);

  const [correctCount, wrongCount, recentCorrect] = await Promise.all([
    prisma.activityLog.count({
      where: { userId: dbUser.id, action: "ANSWER_CORRECT" },
    }),
    prisma.activityLog.count({
      where: { userId: dbUser.id, action: "ANSWER_WRONG" },
    }),
    prisma.activityLog.findMany({
      where: {
        userId: dbUser.id,
        action: "ANSWER_CORRECT",
        createdAt: { gte: sevenDaysAgo },
      },
      select: { createdAt: true },
    }),
  ]);

  const totalAttempts = correctCount + wrongCount;
  const accuracy =
    totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : null;

  const dayMap = new Map<string, number>();
  const weeklyXp: { day: string; xp: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString("en-US", { weekday: "short" });
    dayMap.set(key, 0);
    weeklyXp.push({ day: label, xp: 0 });
  }

  for (const log of recentCorrect) {
    const key = log.createdAt.toISOString().slice(0, 10);
    if (dayMap.has(key)) {
      dayMap.set(key, (dayMap.get(key) ?? 0) + 25);
    }
  }

  const keys = Array.from(dayMap.keys());
  keys.forEach((k, idx) => {
    weeklyXp[idx].xp = dayMap.get(k) ?? 0;
  });

  const authType =
    dbUser.passwordHash === "GOOGLE_OAUTH"
      ? "GOOGLE_OAUTH"
      : dbUser.passwordHash === "GMAIL_OTP"
      ? "GMAIL_OTP"
      : "PASSWORD";

  return (
    <ProfileClient
      user={{
        id: dbUser.id,
        name: dbUser.name,
        email: dbUser.email,
        role: isAdminEmail(dbUser.email) ? "ADMIN" : (dbUser.role as "ADMIN" | "STUDENT"),
        targetLevel: dbUser.targetLevel,
        xp: dbUser.xp,
        streak: dbUser.streak,
        createdAt: dbUser.createdAt.toISOString(),
        authType,
      }}
      stats={{
        questionsSolved: correctCount,
        accuracy,
        weeklyXp,
      }}
    />
  );
}
