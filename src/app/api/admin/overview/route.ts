import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession, isAdminEmail } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession();
  if (!session || session.role !== "ADMIN" || !isAdminEmail(session.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
    await prisma.user.updateMany({
      where: {
        isOnline: true,
        lastActiveAt: { lt: twoMinutesAgo },
      },
      data: { isOnline: false },
    });

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const [users, logs, lessons, questions, activeToday, answersToday] =
      await Promise.all([
        prisma.user.findMany({
          orderBy: [{ isOnline: "desc" }, { lastActiveAt: "desc" }],
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
            isBlocked: true,
            targetLevel: true,
            xp: true,
            streak: true,
            isOnline: true,
            lastLoginAt: true,
            lastLogoutAt: true,
            lastActiveAt: true,
            currentTarget: true,
            passwordHash: true,
            createdAt: true,
          },
        }),
        prisma.activityLog.findMany({
          take: 50,
          orderBy: { createdAt: "desc" },
          include: {
            user: {
              select: { name: true, email: true, role: true },
            },
          },
        }),
        prisma.lesson.findMany({
          orderBy: [{ section: "asc" }, { order: "asc" }],
          select: {
            id: true,
            title: true,
            section: true,
            description: true,
            order: true,
            slidesJson: true,
          },
        }),
        prisma.question.findMany({
          orderBy: { createdAt: "desc" },
          select: {
            id: true,
            lessonId: true,
            section: true,
            topic: true,
            difficulty: true,
            passage: true,
            prompt: true,
            optionsJson: true,
            correctIdx: true,
            explanation: true,
          },
        }),
        prisma.user.count({
          where: { lastActiveAt: { gte: startOfDay } },
        }),
        prisma.activityLog.count({
          where: {
            createdAt: { gte: startOfDay },
            action: { in: ["ANSWER_CORRECT", "ANSWER_WRONG"] },
          },
        }),
      ]);

    const lessonMap = new Map(lessons.map((l) => [l.id, l.title]));

    const formatTarget = (target: string | null): string | null => {
      if (!target) return null;
      if (target.startsWith("lesson:")) {
        const id = target.replace("lesson:", "");
        return `Lesson: ${lessonMap.get(id) ?? id}`;
      }
      if (target.startsWith("quiz:")) {
        const id = target.replace("quiz:", "");
        return `Quiz: ${lessonMap.get(id) ?? id}`;
      }
      return target;
    };

    const safeUsers = users.map((u) => {
      const authType =
        u.passwordHash === "GOOGLE_OAUTH"
          ? "GOOGLE_OAUTH"
          : u.passwordHash === "GMAIL_OTP"
          ? "GMAIL_OTP"
          : "PASSWORD";

      return {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        isBlocked: u.isBlocked,
        authType,
        targetLevel: u.targetLevel,
        xp: u.xp,
        streak: u.streak,
        isOnline: u.isOnline,
        lastLoginAt: u.lastLoginAt,
        lastLogoutAt: u.lastLogoutAt,
        lastActiveAt: u.lastActiveAt,
        currentTarget: formatTarget(u.currentTarget),
        createdAt: u.createdAt,
      };
    });

    return NextResponse.json({
      users: safeUsers,
      logs,
      lessons,
      questions,
      stats: {
        totalUsers: users.length,
        activeToday,
        totalQuestions: questions.length,
        answersToday,
      },
    });
  } catch (err) {
    console.error("Admin overview error:", err);
    return NextResponse.json(
      { error: "Failed to load admin overview from database." },
      { status: 500 }
    );
  }
}
