import { prisma } from "@/lib/prisma";

export async function ensureDefaultPlans() {
  const count = await prisma.plan.count();
  if (count > 0) return;

  await prisma.plan.createMany({
    data: [
      {
        slug: "free",
        name: "Free",
        priceUzs: 0,
        durationDays: 3650,
        featuresJson: JSON.stringify([
          "Interactive SAT Math & Reading lessons",
          "Daily XP & streak tracking",
          "10+ core Digital SAT practice questions",
          "Built-in calculator & timer",
        ]),
        isVisible: true,
      },
      {
        slug: "premium-monthly",
        name: "Premium Monthly",
        priceUzs: 99000,
        durationDays: 30,
        featuresJson: JSON.stringify([
          "Full Digital SAT question bank access",
          "Unlimited adaptive practice modules",
          "Mistake review & weak-area insights",
          "Priority support",
        ]),
        isVisible: false, // Hidden until real prices are set in Admin
      },
      {
        slug: "premium-3-months",
        name: "Premium 3 Months",
        priceUzs: 249000,
        durationDays: 90,
        featuresJson: JSON.stringify([
          "Everything in Premium Monthly",
          "3-month full SAT exam prep cycle",
          "Save 16% compared to monthly billing",
        ]),
        isVisible: false, // Hidden until real prices are set in Admin
      },
    ],
  });
}

export async function getActiveSubscription(userId: string) {
  const now = new Date();
  return prisma.subscription.findFirst({
    where: {
      userId,
      status: "ACTIVE",
      expiresAt: { gt: now },
    },
    include: { plan: true },
    orderBy: { expiresAt: "desc" },
  });
}

export async function hasActivePremium(userId: string): Promise<boolean> {
  const sub = await getActiveSubscription(userId);
  return Boolean(sub && sub.plan.slug !== "free");
}

export async function activateSubscriptionForUser(
  userId: string,
  planId: string,
  durationDays: number
) {
  const now = new Date();
  const existing = await prisma.subscription.findFirst({
    where: { userId, status: "ACTIVE", expiresAt: { gt: now } },
    orderBy: { expiresAt: "desc" },
  });

  const baseDate = existing ? existing.expiresAt : now;
  const expiresAt = new Date(
    baseDate.getTime() + durationDays * 24 * 60 * 60 * 1000
  );

  return prisma.subscription.create({
    data: {
      userId,
      planId,
      status: "ACTIVE",
      startsAt: now,
      expiresAt,
    },
  });
}
