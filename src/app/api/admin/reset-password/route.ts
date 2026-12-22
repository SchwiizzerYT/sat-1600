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

    if (!body.userId || !body.newPassword || body.newPassword.length < 8) {
      return NextResponse.json(
        { error: "Valid userId and newPassword (8+ chars) are required." },
        { status: 400 }
      );
    }

    const target = await prisma.user.findUnique({
      where: { id: body.userId },
      select: { id: true, email: true, passwordHash: true },
    });

    if (!target) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    if (
      target.passwordHash === "GOOGLE_OAUTH" ||
      target.passwordHash === "GMAIL_OTP"
    ) {
      return NextResponse.json(
        {
          error:
            "This user signs in with Google/OTP only and does not use a password.",
        },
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
        detail: `One-time password reset by admin (${session.email})`,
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
