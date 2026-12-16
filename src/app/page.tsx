import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth";
import { SatApp } from "@/components/SatApp";
import type { LessonItem, QuestionItem, UserProfile } from "@/types/sat";

export const instant = false;

export default async function HomePage() {
  const session = await getServerSession();

  let initialUser: UserProfile | null = null;
  if (session) {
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
      lessons={lessons}
      allQuestions={allQuestions}
    />
  );
}
