import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth";
import { DEFAULT_QUESTIONS } from "@/lib/defaultData";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as {
      questionId?: string;
      selectedIdx?: number;
    };

    if (!body.questionId || typeof body.selectedIdx !== "number") {
      return NextResponse.json(
        { error: "questionId and selectedIdx are required." },
        { status: 400 }
      );
    }

    let correctIdx: number | null = null;
    const dbQuestion = await prisma.question.findUnique({
      where: { id: body.questionId },
      select: { correctIdx: true },
    });

    if (dbQuestion) {
      correctIdx = dbQuestion.correctIdx;
    } else {
      const fallback = DEFAULT_QUESTIONS.find((q) => q.id === body.questionId);
      if (fallback) {
        correctIdx = fallback.correctIdx;
      }
    }

    if (correctIdx === null) {
      return NextResponse.json({ error: "Question not found." }, { status: 404 });
    }

    const isCorrect = body.selectedIdx === correctIdx;
    const xpAwarded = isCorrect ? 25 : 0;

    const updated = await prisma.user.update({
      where: { id: session.userId },
      data: {
        isOnline: true,
        lastActiveAt: new Date(),
        currentTarget: `question:${body.questionId}`,
        ...(xpAwarded > 0 ? { xp: { increment: xpAwarded } } : {}),
      },
      select: {
        id: true,
        xp: true,
        streak: true,
      },
    });

    await prisma.activityLog.create({
      data: {
        userId: session.userId,
        action: isCorrect ? "ANSWER_CORRECT" : "ANSWER_WRONG",
        detail: isCorrect
          ? `Solved ${body.questionId} (+25 XP)`
          : `Attempted ${body.questionId}`,
      },
    });

    return NextResponse.json({
      ok: true,
      isCorrect,
      xpAwarded,
      xp: updated.xp,
      streak: updated.streak,
    });
  } catch (error) {
    console.error("Practice submit error:", error);
    return NextResponse.json(
      { error: "Failed to record answer." },
      { status: 500 }
    );
  }
}
