import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE_NAME, getServerSession } from "@/lib/auth";

export async function PATCH(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = (await req.json()) as {
      name?: string;
      targetLevel?: string;
      currentPassword?: string;
      newPassword?: string;
    };

    const user = await prisma.user.findUnique({
      where: { id: session.userId },
      select: { id: true, passwordHash: true },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    const updates: { name?: string; targetLevel?: string; passwordHash?: string } = {};

    if (body.name !== undefined) {
      const trimmed = body.name.trim();
      if (trimmed.length < 2 || trimmed.length > 60) {
        return NextResponse.json(
          { error: "Name must be between 2 and 60 characters." },
          { status: 400 }
        );
      }
      updates.name = trimmed;
    }

    if (body.targetLevel !== undefined) {
      const allowed = [
        "1000-1200 Starter",
        "1200-1400 Builder",
        "1400-1600 Master",
      ];
      if (!allowed.includes(body.targetLevel)) {
        return NextResponse.json(
          { error: "Invalid target level." },
          { status: 400 }
        );
      }
      updates.targetLevel = body.targetLevel;
    }

    if (body.newPassword !== undefined) {
      if (
        user.passwordHash === "GOOGLE_OAUTH" ||
        user.passwordHash === "GMAIL_OTP"
      ) {
        return NextResponse.json(
          {
            error:
              "Google and Gmail Code accounts do not use a password.",
          },
          { status: 400 }
        );
      }
      if (!body.currentPassword || body.newPassword.length < 8) {
        return NextResponse.json(
          {
            error:
              "Current password and new password (8+ characters) are required.",
          },
          { status: 400 }
        );
      }
      const valid = await bcrypt.compare(
        body.currentPassword,
        user.passwordHash
      );
      if (!valid) {
        return NextResponse.json(
          { error: "Current password is incorrect." },
          { status: 400 }
        );
      }
      updates.passwordHash = await bcrypt.hash(body.newPassword, 10);
    }

    const updated = await prisma.user.update({
      where: { id: session.userId },
      data: updates,
      select: {
        id: true,
        name: true,
        email: true,
        targetLevel: true,
      },
    });

    return NextResponse.json({ ok: true, user: updated });
  } catch (error) {
    console.error("Profile PATCH error:", error);
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    await prisma.user.delete({ where: { id: session.userId } });
    const res = NextResponse.json({ ok: true });
    res.cookies.set(AUTH_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return res;
  } catch (error) {
    console.error("Profile DELETE error:", error);
    return NextResponse.json(
      { error: "Failed to delete account." },
      { status: 500 }
    );
  }
}
