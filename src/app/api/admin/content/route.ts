import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession, isAdminEmail } from "@/lib/auth";

function sanitizeText(input: string): string {
  return input
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "")
    .replace(/<\/?[^>]+(>|$)/g, "")
    .trim();
}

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
      topic?: string;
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
      if (!body.title?.trim() || !body.description?.trim()) {
        return NextResponse.json(
          { error: "Title and description are required." },
          { status: 400 }
        );
      }

      const lesson = await prisma.lesson.create({
        data: {
          title: sanitizeText(body.title),
          section: body.section,
          description: sanitizeText(body.description),
          order: body.order ?? 2,
          slidesJson: JSON.stringify([
            {
              title: sanitizeText(body.slideTitle || body.title),
              content: sanitizeText(body.slideContent || body.description),
              formula: body.slideFormula?.trim() || undefined,
            },
          ]),
        },
      });

      return NextResponse.json({ ok: true, lesson });
    }

    if (body.type === "QUESTION") {
      if (
        !body.prompt?.trim() ||
        !body.options ||
        body.options.length !== 4 ||
        body.options.some((o) => !o.trim()) ||
        typeof body.correctIdx !== "number" ||
        body.correctIdx < 0 ||
        body.correctIdx > 3 ||
        !body.explanation?.trim()
      ) {
        return NextResponse.json(
          {
            error:
              "Prompt, 4 non-empty options, correctIdx (0-3), and explanation are required.",
          },
          { status: 400 }
        );
      }

      const question = await prisma.question.create({
        data: {
          lessonId: body.lessonId || null,
          section: body.section,
          topic: sanitizeText(body.topic || "General"),
          difficulty: body.difficulty ?? "MEDIUM",
          passage: body.passage?.trim() ? sanitizeText(body.passage) : null,
          prompt: sanitizeText(body.prompt),
          optionsJson: JSON.stringify(body.options.map((o) => sanitizeText(o))),
          correctIdx: body.correctIdx,
          explanation: sanitizeText(body.explanation),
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

export async function PATCH(req: NextRequest) {
  const session = await getServerSession();
  if (!session || session.role !== "ADMIN" || !isAdminEmail(session.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      type: "QUESTION" | "LESSON";
      id: string;
      prompt?: string;
      topic?: string;
      difficulty?: "EASY" | "MEDIUM" | "HARD";
      explanation?: string;
      title?: string;
      description?: string;
    };

    if (!body.id) {
      return NextResponse.json({ error: "ID is required." }, { status: 400 });
    }

    if (body.type === "QUESTION") {
      const updated = await prisma.question.update({
        where: { id: body.id },
        data: {
          ...(body.prompt ? { prompt: sanitizeText(body.prompt) } : {}),
          ...(body.topic ? { topic: sanitizeText(body.topic) } : {}),
          ...(body.difficulty ? { difficulty: body.difficulty } : {}),
          ...(body.explanation
            ? { explanation: sanitizeText(body.explanation) }
            : {}),
        },
      });
      return NextResponse.json({ ok: true, question: updated });
    }

    if (body.type === "LESSON") {
      const updated = await prisma.lesson.update({
        where: { id: body.id },
        data: {
          ...(body.title ? { title: sanitizeText(body.title) } : {}),
          ...(body.description
            ? { description: sanitizeText(body.description) }
            : {}),
        },
      });
      return NextResponse.json({ ok: true, lesson: updated });
    }

    return NextResponse.json({ error: "Invalid type." }, { status: 400 });
  } catch (error) {
    console.error("Admin content PATCH error:", error);
    return NextResponse.json(
      { error: "Failed to update content." },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const session = await getServerSession();
  if (!session || session.role !== "ADMIN" || !isAdminEmail(session.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const type = searchParams.get("type");
    const id = searchParams.get("id");

    if (!type || !id) {
      return NextResponse.json(
        { error: "type and id are required." },
        { status: 400 }
      );
    }

    if (type === "QUESTION") {
      await prisma.question.delete({ where: { id } });
      return NextResponse.json({ ok: true });
    }

    if (type === "LESSON") {
      await prisma.lesson.delete({ where: { id } });
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: "Invalid type." }, { status: 400 });
  } catch (error) {
    console.error("Admin content DELETE error:", error);
    return NextResponse.json(
      { error: "Failed to delete content." },
      { status: 500 }
    );
  }
}
