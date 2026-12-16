import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const section = searchParams.get("section");
    const lessonId = searchParams.get("lessonId");

    const questions = await prisma.question.findMany({
      where: {
        ...(section ? { section } : {}),
        ...(lessonId ? { lessonId } : {}),
      },
      orderBy: { createdAt: "asc" },
    });

    return NextResponse.json({ questions });
  } catch (error) {
    console.error("Questions GET error:", error);
    return NextResponse.json({ error: "Failed to load questions" }, { status: 500 });
  }
}
