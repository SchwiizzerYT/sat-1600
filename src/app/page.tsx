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

  const lessons = await prisma.lesson.findMany({
    orderBy: [{ section: "asc" }, { order: "asc" }],
    include: {
      questions: {
        orderBy: { createdAt: "asc" },
      },
    },
  });

  const allQuestions = await prisma.question.findMany({
    orderBy: { createdAt: "asc" },
  });

  return (
    <SatApp
      initialUser={initialUser}
      lessons={lessons as unknown as LessonItem[]}
      allQuestions={allQuestions as unknown as QuestionItem[]}
    />
  );
}
