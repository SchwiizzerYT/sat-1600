import { NextRequest, NextResponse } from "next/server";
import { jwtVerify } from "jose";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE_NAME, isAdminEmail, signSessionToken } from "@/lib/auth";

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET || "super-secret-sat-key-2027";
  return new TextEncoder().encode(secret);
}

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

    const { payload } = await jwtVerify(body.otpToken, getSecretKey());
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

    let userId = `otp-${email}`;
    let userName = name;
    let xp = 0;
    let streak = 1;

    try {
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
      userId = user.id;
      userName = user.name;
      xp = user.xp;
      streak = user.streak;

      await prisma.activityLog.create({
        data: {
          userId: user.id,
          action: "LOGIN",
          detail: `Signed in via Gmail OTP (${role})`,
        },
      });
    } catch (dbErr) {
      console.error("OTP DB upsert skipped:", dbErr);
    }

    const token = await signSessionToken({
      userId,
      email,
      name: userName,
      role,
    });

    const res = NextResponse.json({
      user: {
        id: userId,
        name: userName,
        email,
        role,
        targetLevel,
        xp,
        streak,
      },
    });

    res.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return res;
  } catch {
    return NextResponse.json(
      { error: "Verification code expired or invalid." },
      { status: 401 }
    );
  }
}
