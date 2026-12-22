import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE_NAME, getJwtSecretKey, isAdminEmail, signSessionToken } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      otpToken?: string;
      code?: string;
    };

    if (!body.otpToken || !body.code) {
      return NextResponse.json(
        { error: "Verification code is required." },
        { status: 400 }
      );
    }

    let payload;
    try {
      ({ payload } = await jwtVerify(body.otpToken, getJwtSecretKey()));
    } catch {
      return NextResponse.json(
        { error: "Verification code expired or invalid." },
        { status: 401 }
      );
    }
    const email = String(payload.email || "").toLowerCase();
    const expectedCode = String(payload.code || "");
    const name = String(payload.name || email.split("@")[0]);
    const targetLevel = String(payload.targetLevel || "1200-1400 Builder");

    if (!email || body.code.trim() !== expectedCode) {
      return NextResponse.json(
        { error: "Invalid verification code." },
        { status: 401 }
      );
    }

    const role: "ADMIN" | "STUDENT" = isAdminEmail(email) ? "ADMIN" : "STUDENT";
    const now = new Date();

    const user = await prisma.user.upsert({
      where: { email },
      update: {
        role,
        isOnline: true,
        lastLoginAt: now,
        lastActiveAt: now,
        currentTarget: "Curriculum Path",
      },
      create: {
        name,
        email,
        passwordHash: "GMAIL_OTP",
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
        detail: `Signed in via Gmail OTP (${role})`,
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
  } catch (err) {
    console.error("OTP verify DB error:", err);
    return NextResponse.json(
      { error: "Database error. Please run prisma db push on your Neon database." },
      { status: 500 }
    );
  }
}
