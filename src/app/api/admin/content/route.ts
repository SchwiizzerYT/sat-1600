import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession, isAdminEmail } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session || session.role !== "ADMIN" || !isAdminEmail(session.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      type: "LESSON" | "QUESTION";
      title?: string;
      section: "MATH" | "READING";
      description?: string;
      order?: number;
      slideTitle?: string;
      slideContent?: string;
      slideFormula?: string;
      lessonId?: string;
      difficulty?: "EASY" | "MEDIUM" | "HARD";
      passage?: string;
      prompt?: string;
      options?: string[];
      correctIdx?: number;
      explanation?: string;
    };

    if (body.type === "LESSON") {
      if (!body.title || !body.description) {
        return NextResponse.json(
          { error: "Title and description are required." },
          { status: 400 }
        );
      }

      const lesson = await prisma.lesson.create({
        data: {
          title: body.title.trim(),
          section: body.section,
          description: body.description.trim(),
          order: body.order ?? 2,
          slidesJson: JSON.stringify([
            {
              title: body.slideTitle?.trim() || body.title.trim(),
              content: body.slideContent?.trim() || body.description.trim(),
              formula: body.slideFormula?.trim() || undefined,
            },
          ]),
        },
      });

      return NextResponse.json({ ok: true, lesson });
    }

    if (body.type === "QUESTION") {
      if (
        !body.prompt ||
        !body.options ||
        body.options.length !== 4 ||
        typeof body.correctIdx !== "number" ||
        !body.explanation
      ) {
        return NextResponse.json(
          { error: "Prompt, 4 options, correctIdx (0-3), and explanation are required." },
          { status: 400 }
        );
      }

      const question = await prisma.question.create({
        data: {
          lessonId: body.lessonId || null,
          section: body.section,
          difficulty: body.difficulty ?? "MEDIUM",
          passage: body.passage?.trim() || null,
          prompt: body.prompt.trim(),
          optionsJson: JSON.stringify(body.options.map((o) => o.trim())),
          correctIdx: body.correctIdx,
          explanation: body.explanation.trim(),
        },
      });

      return NextResponse.json({ ok: true, question });
    }

    return NextResponse.json({ error: "Invalid content type." }, { status: 400 });
  } catch (error) {
    console.error("Admin content POST error:", error);
    return NextResponse.json(
      { error: "Failed to create content." },
      { status: 500 }
    );
  }
}
