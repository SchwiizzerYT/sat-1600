import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await req.json()) as {
      currentTarget?: string;
      action?: string;
      detail?: string;
      xpDelta?: number;
    };

    const now = new Date();
    const xpIncrement =
      typeof body.xpDelta === "number" && body.xpDelta > 0 && body.xpDelta <= 100
        ? body.xpDelta
        : 0;

    const updated = await prisma.user.update({
      where: { id: session.userId },
      data: {
        isOnline: true,
        lastActiveAt: now,
        ...(body.currentTarget !== undefined
          ? { currentTarget: body.currentTarget }
          : {}),
        ...(xpIncrement > 0 ? { xp: { increment: xpIncrement } } : {}),
      },
      select: {
        id: true,
        xp: true,
        streak: true,
        currentTarget: true,
      },
    });

    if (body.action) {
      await prisma.activityLog.create({
        data: {
          userId: session.userId,
          action: body.action,
          detail: body.detail ?? body.currentTarget ?? null,
        },
      });
    }

    return NextResponse.json({ ok: true, user: updated });
  } catch (error) {
    console.error("Heartbeat error:", error);
    return NextResponse.json({ error: "Heartbeat failed" }, { status: 500 });
  }
}
