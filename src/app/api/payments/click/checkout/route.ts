import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getServerSession } from "@/lib/auth";
import { getClickConfig, isClickTestMode } from "@/lib/click";

export async function POST(req: NextRequest) {
  const session = await getServerSession();
  if (!session) {
    return NextResponse.json({ error: "Please sign in first." }, { status: 401 });
  }

  try {
    const body = (await req.json()) as { planId?: string };
    if (!body.planId) {
      return NextResponse.json({ error: "planId is required." }, { status: 400 });
    }

    const plan = await prisma.plan.findUnique({ where: { id: body.planId } });
    if (!plan || !plan.isVisible || plan.priceUzs <= 0) {
      return NextResponse.json(
        { error: "This plan is not available for purchase." },
        { status: 400 }
      );
    }

    const testMode = isClickTestMode();
    const { serviceId, merchantId } = getClickConfig();

    if (!testMode && (!serviceId || !merchantId)) {
      return NextResponse.json(
        {
          error:
            "Click merchant keys are not configured yet. Please contact support.",
        },
        { status: 503 }
      );
    }

    const merchantTransId = `sat_${Date.now()}_${Math.random()
      .toString(36)
      .slice(2, 8)}`;

    const payment = await prisma.payment.create({
      data: {
        userId: session.userId,
        planId: plan.id,
        amountUzs: plan.priceUzs,
        provider: testMode ? "TEST" : "CLICK",
        status: "PENDING",
        merchantTransId,
      },
    });

    if (testMode) {
      return NextResponse.json({
        testMode: true,
        paymentId: payment.id,
        checkoutUrl: `/pricing?test_payment=${payment.id}`,
      });
    }

    const origin = req.nextUrl.origin;
    const params = new URLSearchParams({
      service_id: serviceId,
      merchant_id: merchantId,
      amount: String(plan.priceUzs),
      transaction_param: merchantTransId,
      return_url: `${origin}/pricing?payment=pending`,
    });

    return NextResponse.json({
      testMode: false,
      paymentId: payment.id,
      checkoutUrl: `https://my.click.uz/services/pay?${params.toString()}`,
    });
  } catch (error) {
    console.error("Click checkout error:", error);
    return NextResponse.json(
      { error: "Failed to initiate checkout." },
      { status: 500 }
    );
  }
}
