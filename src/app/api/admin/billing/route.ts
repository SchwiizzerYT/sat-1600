import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession, isAdminEmail } from "@/lib/auth";
import {
  activateSubscriptionForUser,
  ensureDefaultPlans,
} from "@/lib/subscription";

export async function GET() {
  const session = await getServerSession();
  if (!session || session.role !== "ADMIN" || !isAdminEmail(session.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await ensureDefaultPlans();

  const [plans, payments] = await Promise.all([
    prisma.plan.findMany({ orderBy: { priceUzs: "asc" } }),
    prisma.payment.findMany({
      take: 50,
      orderBy: { createdAt: "desc" },
      include: {
        user: { select: { email: true, name: true } },
        plan: { select: { name: true } },
      },
    }),
  ]);

  const revenueUzs = payments
    .filter((p) => p.status === "COMPLETED")
    .reduce((sum, p) => sum + p.amountUzs, 0);

  return NextResponse.json({ plans, payments, revenueUzs });
}

export async function PATCH(req: NextRequest) {
  const session = await getServerSession();
  if (!session || session.role !== "ADMIN" || !isAdminEmail(session.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await req.json()) as {
    planId: string;
    name?: string;
    priceUzs?: number;
    durationDays?: number;
    isVisible?: boolean;
  };

  if (!body.planId) {
    return NextResponse.json({ error: "planId is required." }, { status: 400 });
  }

  const updated = await prisma.plan.update({
    where: { id: body.planId },
    data: {
      ...(body.name ? { name: body.name.trim() } : {}),
      ...(typeof body.priceUzs === "number" ? { priceUzs: body.priceUzs } : {}),
      ...(typeof body.durationDays === "number"
        ? { durationDays: body.durationDays }
        : {}),
      ...(typeof body.isVisible === "boolean"
        ? { isVisible: body.isVisible }
        : {}),
    },
  });

  return NextResponse.json({ ok: true, plan: updated });
}

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session || session.role !== "ADMIN" || !isAdminEmail(session.email)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = (await req.json()) as { email?: string; planId?: string };
  if (!body.email || !body.planId) {
    return NextResponse.json(
      { error: "email and planId are required." },
      { status: 400 }
    );
  }

  const [user, plan] = await Promise.all([
    prisma.user.findUnique({
      where: { email: body.email.trim().toLowerCase() },
    }),
    prisma.plan.findUnique({ where: { id: body.planId } }),
  ]);

  if (!user || !plan) {
    return NextResponse.json(
      { error: "User or Plan not found." },
      { status: 404 }
    );
  }

  await activateSubscriptionForUser(user.id, plan.id, plan.durationDays);

  await prisma.activityLog.create({
    data: {
      userId: user.id,
      action: "PREMIUM_GRANTED",
      detail: `Manual grant: ${plan.name} by admin (${session.email})`,
    },
  });

  return NextResponse.json({ ok: true });
}
