import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyClickSignature } from "@/lib/click";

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
    const amount = String(data.amount || "");
    const action = String(data.action || "");
    const signTime = String(data.sign_time || "");
    const signString = String(data.sign_string || "");

    const validSig = verifyClickSignature({
      clickTransId,
      serviceId,
      merchantTransId,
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

    if (action !== "0") {
      return NextResponse.json({
        error: -3,
        error_note: "Action not found",
      });
    }

    const payment = await prisma.payment.findUnique({
      where: { merchantTransId },
    });

    if (!payment) {
      return NextResponse.json({
        error: -5,
        error_note: "User/Order does not exist",
      });
    }

    if (payment.status === "COMPLETED") {
      return NextResponse.json({
        error: -4,
        error_note: "Already paid",
      });
    }

    if (payment.status === "CANCELLED") {
      return NextResponse.json({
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

    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: "PREPARED",
        clickTransId,
      },
    });

    return NextResponse.json({
      click_trans_id: clickTransId,
      merchant_trans_id: merchantTransId,
      merchant_prepare_id: payment.id,
      error: 0,
      error_note: "Success",
    });
  } catch (error) {
    console.error("Click prepare error:", error);
    return NextResponse.json({
      error: -7,
      error_note: "Failed to update user",
    });
  }
}
