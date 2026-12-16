import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AUTH_COOKIE_NAME, getServerSession } from "@/lib/auth";

export async function POST() {
  try {
    const session = await getServerSession();
    if (session) {
      await prisma.user.update({
        where: { id: session.userId },
        data: {
          isOnline: false,
          lastLogoutAt: new Date(),
          currentTarget: null,
        },
      });

      await prisma.activityLog.create({
        data: {
          userId: session.userId,
          action: "LOGOUT",
          detail: "Signed out",
        },
      });
    }

    const res = NextResponse.json({ ok: true });
    res.cookies.set(AUTH_COOKIE_NAME, "", {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 0,
    });
    return res;
  } catch (error) {
    console.error("Logout error:", error);
    return NextResponse.json({ ok: true });
  }
}
