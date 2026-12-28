import { randomInt } from "node:crypto";
import bcrypt from "bcryptjs";
import { getDb } from "../../../../lib/db";
import { sendOtpEmail } from "../../../../lib/mail";

export async function POST(request) {
  try {
    const { email } = await request.json();
    if (!email) {
      return Response.json({ error: "Email is required." }, { status: 400 });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const db = await getDb();
    const user = await db.collection("users").findOne({ email: normalizedEmail });
    if (!user) {
      return Response.json({ ok: true });
    }

    const recentOtp = await db.collection("passwordOtps").findOne(
      { email: normalizedEmail, createdAt: { $gt: new Date(Date.now() - 60 * 1000) } }
    );
    if (recentOtp) {
      return Response.json({ error: "Please wait a minute before requesting another OTP." }, { status: 429 });
    }

    const otp = String(randomInt(100000, 1000000));
    const otpHash = await bcrypt.hash(otp, 10);
    await db.collection("passwordOtps").insertOne({
      email: normalizedEmail,
      otpHash,
      expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      attempts: 0,
      used: false,
      createdAt: new Date()
    });

    try {
      await sendOtpEmail(normalizedEmail, otp);
      return Response.json({ ok: true });
    } catch (error) {
      console.error("Password reset email failed:", error);
      return Response.json({ error: "Could not send the OTP email. Please try again." }, { status: 502 });
    }
  } catch (error) {
    console.error("Forgot password failed:", error);
    return Response.json({ error: "Could not start password reset. Please try again." }, { status: 500 });
  }
}
