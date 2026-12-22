import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE_NAME, isAdminEmail, signSessionToken } from "@/lib/auth";
import { checkRateLimit } from "@/lib/rateLimit";

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
    const rl = checkRateLimit(`register:${ip}`, 10, 15 * 60 * 1000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: `Too many registration attempts. Try again in ${rl.retryAfterSec}s.` },
        { status: 429 }
      );
    }
    const body = (await req.json()) as {
      name?: string;
      email?: string;
      password?: string;
      targetLevel?: string;
    };

    const name = body.name?.trim();
    const email = body.email?.trim().toLowerCase();
    const password = body.password;
    const targetLevel = body.targetLevel?.trim() || "1200-1400 Builder";

    if (!name || !email || !password || password.length < 6) {
      return NextResponse.json(
        { error: "Name, valid email, and password (6+ chars) are required." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const role: "ADMIN" | "STUDENT" = isAdminEmail(email) ? "ADMIN" : "STUDENT";
    const now = new Date();

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role,
        targetLevel,
        isOnline: true,
        lastLoginAt: now,
        lastActiveAt: now,
        currentTarget: "Curriculum Path",
      },
    });

    await prisma.activityLog.create({
      data: {
        userId: user.id,
        action: "LOGIN",
        detail: `Registered and signed in as ${role}`,
      },
    });

    const token = await signSessionToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role,
    });

    const res = NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role,
        targetLevel: user.targetLevel,
        xp: user.xp,
        streak: user.streak,
      },
    });

    res.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
