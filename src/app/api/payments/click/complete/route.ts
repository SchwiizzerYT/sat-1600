import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyClickSignature } from "@/lib/click";
import { activateSubscriptionForUser } from "@/lib/subscription";

async function parseClickBody(req: NextRequest): Promise<Record<string, string>> {
  const contentType = req.headers.get("content-type") || "";
  if (contentType.includes("application/x-www-form-urlencoded")) {
    const form = await req.formData();
    const out: Record<string, string> = {};
    form.forEach((val, key) => {
      out[key] = String(val);
    });
    return out;
  }
  return (await req.json()) as Record<string, string>;
}

export async function POST(req: NextRequest) {
  try {
    const data = await parseClickBody(req);
    const clickTransId = String(data.click_trans_id || "");
    const serviceId = String(data.service_id || "");
    const merchantTransId = String(data.merchant_trans_id || "");
    const merchantPrepareId = String(data.merchant_prepare_id || "");
    const amount = String(data.amount || "");
    const action = String(data.action || "");
    const signTime = String(data.sign_time || "");
    const signString = String(data.sign_string || "");
    const clickError = Number(data.error ?? 0);

    const validSig = verifyClickSignature({
      clickTransId,
      serviceId,
      merchantTransId,
      merchantPrepareId,
      amount,
      action,
      signTime,
      signString,
    });

    if (!validSig) {
      return NextResponse.json({
        error: -1,
        error_note: "SIGN CHECK FAILED!",
      });
    }

    if (action !== "1") {
      return NextResponse.json({
        error: -3,
        error_note: "Action not found",
      });
    }

    const payment = await prisma.payment.findUnique({
      where: { merchantTransId },
      include: { plan: true },
    });

    if (!payment || payment.id !== merchantPrepareId) {
      return NextResponse.json({
        error: -6,
        error_note: "Transaction does not exist",
      });
    }

    // Prevent duplicate activation
    if (payment.status === "COMPLETED") {
      return NextResponse.json({
        error: -4,
        error_note: "Already paid",
      });
    }

    // Handle cancellation from Click
    if (clickError < 0) {
      await prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: "CANCELLED",
          errorNote: String(data.error_note || "Cancelled by Click"),
        },
      });
      return NextResponse.json({
        click_trans_id: clickTransId,
        merchant_trans_id: merchantTransId,
        merchant_confirm_id: payment.id,
        error: -9,
        error_note: "Transaction cancelled",
      });
    }

    if (Number(amount) !== payment.amountUzs) {
      return NextResponse.json({
        error: -2,
        error_note: "Incorrect parameter amount",
      });
    }

    // Atomically mark payment COMPLETED and activate Premium subscription
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "COMPLETED",
        clickTransId,
      },
    });

    await activateSubscriptionForUser(
      payment.userId,
      payment.planId,
      payment.plan.durationDays
    );

    await prisma.activityLog.create({
      data: {
        userId: payment.userId,
        action: "PREMIUM_GRANTED",
        detail: `Activated ${payment.plan.name} via Click (${payment.amountUzs} UZS)`,
      },
    });

    return NextResponse.json({
      click_trans_id: clickTransId,
      merchant_trans_id: merchantTransId,
      merchant_confirm_id: payment.id,
      error: 0,
      error_note: "Success",
    });
  } catch (error) {
    console.error("Click complete error:", error);
    return NextResponse.json({
      error: -7,
      error_note: "Failed to update user",
    });
  }
}
