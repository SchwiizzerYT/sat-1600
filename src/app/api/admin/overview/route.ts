import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession, isAdminEmail } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession();
  if (!session || session.role !== "ADMIN" || !isAdminEmail(session.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  // Mark users inactive for > 2 minutes as offline
  const twoMinutesAgo = new Date(Date.now() - 2 * 60 * 1000);
  await prisma.user.updateMany({
    where: {
      isOnline: true,
      lastActiveAt: { lt: twoMinutesAgo },
    },
    data: { isOnline: false },
  });

  const users = await prisma.user.findMany({
    orderBy: [{ isOnline: "desc" }, { lastActiveAt: "desc" }],
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      targetLevel: true,
      xp: true,
      streak: true,
      isOnline: true,
      lastLoginAt: true,
      lastLogoutAt: true,
      lastActiveAt: true,
      currentTarget: true,
      passwordHash: true,
      createdAt: true,
    },
  });

  const safeUsers = users.map((u) => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    targetLevel: u.targetLevel,
    xp: u.xp,
    streak: u.streak,
    isOnline: u.isOnline,
    lastLoginAt: u.lastLoginAt,
    lastLogoutAt: u.lastLogoutAt,
    lastActiveAt: u.lastActiveAt,
    currentTarget: u.currentTarget,
    hasPasswordHash: Boolean(u.passwordHash && u.passwordHash.length > 20),
    hashPreview: u.passwordHash ? `${u.passwordHash.slice(0, 12)}…` : "None",
    createdAt: u.createdAt,
  }));

  const logs = await prisma.activityLog.findMany({
    take: 40,
    orderBy: { createdAt: "desc" },
    include: {
      user: {
        select: { name: true, email: true, role: true },
      },
    },
  });

  return NextResponse.json({ users: safeUsers, logs });
}
