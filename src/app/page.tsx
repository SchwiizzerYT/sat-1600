import { prisma } from "@/lib/prisma";
import { getServerSession, isAdminEmail } from "@/lib/auth";
import { SatApp } from "@/components/SatApp";
import { DEFAULT_LESSONS, DEFAULT_QUESTIONS } from "@/lib/defaultData";
import type { LessonItem, QuestionItem, UserProfile } from "@/types/sat";

export const instant = false;

export default async function HomePage() {
  const session = await getServerSession();

  let initialUser: UserProfile | null = null;
  if (session) {
    try {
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
        },
      });
      if (dbUser) {
        initialUser = {
          ...dbUser,
          role: dbUser.role === "ADMIN" ? "ADMIN" : "STUDENT",
        };
      }
    } catch {
      // Fallback to JWT session if DB is unavailable
    }

    if (!initialUser) {
      initialUser = {
        id: session.userId,
        name: session.name,
        email: session.email,
        role: isAdminEmail(session.email) ? "ADMIN" : session.role,
        targetLevel: "1200-1400 Builder",
        xp: 0,
        streak: 1,
      };
    } else if (isAdminEmail(initialUser.email)) {
      initialUser.role = "ADMIN";
    }
  }

  let lessons: LessonItem[] = [];
  let allQuestions: QuestionItem[] = [];

  try {
    const dbLessons = await prisma.lesson.findMany({
      orderBy: [{ section: "asc" }, { order: "asc" }],
      include: {
        questions: {
          orderBy: { createdAt: "asc" },
        },
      },
    });
    lessons = dbLessons as unknown as LessonItem[];

    const dbQuestions = await prisma.question.findMany({
      orderBy: { createdAt: "asc" },
    });
    allQuestions = dbQuestions as unknown as QuestionItem[];
  } catch (err) {
    console.error("Database unavailable during render:", err);
  }

  return (
    <SatApp
      initialUser={initialUser}
      lessons={lessons.length > 0 ? lessons : DEFAULT_LESSONS}
      allQuestions={allQuestions.length > 0 ? allQuestions : DEFAULT_QUESTIONS}
    />
  );
}
