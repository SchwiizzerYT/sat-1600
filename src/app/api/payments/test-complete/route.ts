import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth";
import { isClickTestMode } from "@/lib/click";
import { activateSubscriptionForUser } from "@/lib/subscription";

export async function POST(req: NextRequest) {
  // Test mode can NEVER run in production
  if (!isClickTestMode()) {
    return NextResponse.json(
      { error: "Test mode is disabled in production." },
      { status: 403 }
    );
  }

  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await req.json()) as { paymentId?: string; cancel?: boolean };
  if (!body.paymentId) {
    return NextResponse.json({ error: "paymentId is required." }, { status: 400 });
  }

  const payment = await prisma.payment.findUnique({
    where: { id: body.paymentId },
    include: { plan: true },
  });

  if (!payment || payment.userId !== session.userId) {
    return NextResponse.json({ error: "Payment not found." }, { status: 404 });
  }

  if (payment.status === "COMPLETED") {
    return NextResponse.json({ ok: true, alreadyCompleted: true });
  }

  if (body.cancel) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: { status: "CANCELLED", errorNote: "Cancelled in Test Mode" },
    });
    return NextResponse.json({ ok: true, cancelled: true });
  }

  await prisma.payment.update({
    where: { id: payment.id },
    data: { status: "COMPLETED" },
  });

  await activateSubscriptionForUser(
    payment.userId,
    payment.planId,
    payment.plan.durationDays
  );

  return NextResponse.json({ ok: true, completed: true });
}
