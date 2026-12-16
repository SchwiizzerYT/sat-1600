import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const lessons = await prisma.lesson.findMany({
      orderBy: [{ section: "asc" }, { order: "asc" }],
      include: {
        questions: {
          orderBy: { createdAt: "asc" },
        },
      },
    });
    return NextResponse.json({ lessons });
  } catch (error) {
    console.error("Lessons GET error:", error);
    return NextResponse.json({ error: "Failed to load lessons" }, { status: 500 });
  }
}
