import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getServerSession, isAdminEmail } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session || session.role !== "ADMIN" || !isAdminEmail(session.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const body = (await req.json()) as {
      userId?: string;
      newPassword?: string;
    };

    if (!body.userId || !body.newPassword || body.newPassword.length < 6) {
      return NextResponse.json(
        { error: "Valid userId and newPassword (6+ chars) are required." },
        { status: 400 }
      );
    }

    const passwordHash = await bcrypt.hash(body.newPassword, 10);
    const updated = await prisma.user.update({
      where: { id: body.userId },
      data: { passwordHash },
      select: { id: true, email: true, name: true },
    });

    await prisma.activityLog.create({
      data: {
        userId: updated.id,
        action: "PASSWORD_RESET",
        detail: `Password reset by admin (${session.email})`,
      },
    });

    return NextResponse.json({ ok: true, user: updated });
  } catch (error) {
    console.error("Admin password reset error:", error);
    return NextResponse.json(
      { error: "Failed to reset password." },
      { status: 500 }
    );
  }
}
