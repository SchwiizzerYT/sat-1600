import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession, isAdminEmail } from "@/lib/auth";

export async function PATCH(req: NextRequest) {
  const session = await getServerSession();
  if (!session || session.role !== "ADMIN" || !isAdminEmail(session.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      userId?: string;
      isBlocked?: boolean;
    };

    if (!body.userId || typeof body.isBlocked !== "boolean") {
      return NextResponse.json(
        { error: "userId and isBlocked are required." },
        { status: 400 }
      );
    }

    if (body.userId === session.userId) {
      return NextResponse.json(
        { error: "Admins cannot block or demote themselves." },
        { status: 400 }
      );
    }

    const updated = await prisma.user.update({
      where: { id: body.userId },
      data: {
        isBlocked: body.isBlocked,
        ...(body.isBlocked ? { isOnline: false } : {}),
      },
      select: { id: true, email: true, isBlocked: true },
    });

    await prisma.activityLog.create({
      data: {
        userId: updated.id,
        action: body.isBlocked ? "USER_BLOCKED" : "USER_UNBLOCKED",
        detail: `${body.isBlocked ? "Blocked" : "Unblocked"} by admin (${session.email})`,
      },
    });

    return NextResponse.json({ ok: true, user: updated });
  } catch (error) {
    console.error("Admin user block error:", error);
    return NextResponse.json(
      { error: "Failed to update user status." },
      { status: 500 }
    );
  }
}
