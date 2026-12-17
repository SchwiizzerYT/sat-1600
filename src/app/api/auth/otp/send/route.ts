import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { SignJWT } from "jose";

function getSecretKey(): Uint8Array {
  const secret = process.env.JWT_SECRET || "super-secret-sat-key-2027";
  return new TextEncoder().encode(secret);
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      email?: string;
      name?: string;
      targetLevel?: string;
    };

    const email = body.email?.trim().toLowerCase();
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Please enter a valid Gmail address." },
        { status: 400 }
      );
    }

    const smtpUser = process.env.SMTP_USER || "javalaradash@gmail.com";
    const smtpPass = process.env.SMTP_PASS;

    if (!smtpPass) {
      return NextResponse.json(
        {
          error:
            "SMTP_PASS is not configured. Add your Gmail App Password to .env / Vercel.",
        },
        { status: 500 }
      );
    }

    const code = String(Math.floor(100000 + Math.random() * 900000));

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: smtpUser,
        pass: smtpPass,
      },
    });

    await transporter.sendMail({
      from: `"SAT 1600 Winter Edition" <${smtpUser}>`,
      to: email,
      subject: `Your SAT 1600 Verification Code: ${code}`,
      html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; background: #FAF9F6; border: 1px solid #e7e5e4; border-radius: 16px;">
          <h2 style="color: #111827; margin-bottom: 8px;">SAT 1600 Verification Code</h2>
          <p style="color: #57534e; font-size: 14px;">Enter this 6-digit code to sign in to your SAT 1600 account:</p>
          <div style="font-size: 32px; font-weight: 800; letter-spacing: 6px; color: #D97706; background: #fff; padding: 16px; text-align: center; border-radius: 12px; border: 1px solid #fde68a; margin: 20px 0;">
            ${code}
          </div>
          <p style="color: #78716c; font-size: 12px;">This code expires in 10 minutes.</p>
        </div>
      `,
    });

    const otpToken = await new SignJWT({
      email,
      code,
      name: body.name?.trim() || email.split("@")[0],
      targetLevel: body.targetLevel?.trim() || "1200-1400 Builder",
    })
      .setProtectedHeader({ alg: "HS256" })
      .setIssuedAt()
      .setExpirationTime("10m")
      .sign(getSecretKey());

    return NextResponse.json({ ok: true, otpToken });
  } catch (error) {
    console.error("OTP send error:", error);
    return NextResponse.json(
      { error: "Failed to send verification email." },
      { status: 500 }
    );
  }
}
