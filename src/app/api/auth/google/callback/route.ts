import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE_NAME, isAdminEmail, signSessionToken } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;

  if (!code || !clientId || !clientSecret) {
    return NextResponse.redirect(new URL("/?auth=google_failed", req.url));
  }

  try {
    const redirectUri = `${req.nextUrl.origin}/api/auth/google/callback`;

    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uri: redirectUri,
        grant_type: "authorization_code",
      }),
    });

    const tokenData = (await tokenRes.json()) as { access_token?: string };
    if (!tokenRes.ok || !tokenData.access_token) {
      return NextResponse.redirect(new URL("/?auth=google_failed", req.url));
    }

    const userRes = await fetch(
      "https://www.googleapis.com/oauth2/v2/userinfo",
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }
    );
    const profile = (await userRes.json()) as {
      email?: string;
      name?: string;
    };

    if (!profile.email) {
      return NextResponse.redirect(new URL("/?auth=google_failed", req.url));
    }

    const email = profile.email.trim().toLowerCase();
    const name = profile.name?.trim() || email.split("@")[0];
    const role: "ADMIN" | "STUDENT" = isAdminEmail(email) ? "ADMIN" : "STUDENT";
    const now = new Date();

    let userId = `google-${email}`;
    let userName = name;

    try {
      const user = await prisma.user.upsert({
        where: { email },
        update: {
          name,
          role,
          isOnline: true,
          lastLoginAt: now,
          lastActiveAt: now,
          currentTarget: "Curriculum Path",
        },
        create: {
          name,
          email,
          passwordHash: "GOOGLE_OAUTH",
          role,
          targetLevel: "1200-1400 Builder",
          isOnline: true,
          lastLoginAt: now,
          lastActiveAt: now,
          currentTarget: "Curriculum Path",
        },
      });
      userId = user.id;
      userName = user.name;

      await prisma.activityLog.create({
        data: {
          userId: user.id,
          action: "LOGIN",
          detail: `Signed in with Google (${role})`,
        },
      });
    } catch (dbErr) {
      console.error("Google OAuth DB upsert skipped (read-only/unavailable):", dbErr);
    }

    const token = await signSessionToken({
      userId,
      email,
      name: userName,
      role,
    });

    const res = NextResponse.redirect(new URL("/", req.url));
    res.cookies.set(AUTH_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (error) {
    console.error("Google OAuth callback error:", error);
    return NextResponse.redirect(new URL("/?auth=google_failed", req.url));
  }
}
