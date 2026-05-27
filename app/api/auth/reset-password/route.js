import bcrypt from "bcryptjs";
import { getDb } from "../../../../lib/db";

export async function POST(request) {
  try {
    const { email, otp, password } = await request.json();
    if (!email || !otp || !password) {
      return Response.json({ error: "Email, OTP, and new password are required." }, { status: 400 });
    }

    const normalizedEmail = email.toLowerCase();
    const db = await getDb();
    const record = await db.collection("passwordOtps").findOne({
      email: normalizedEmail,
      used: false,
      expiresAt: { $gt: new Date() }
    }, { sort: { createdAt: -1 } });

    if (!record || !(await bcrypt.compare(otp, record.otpHash))) {
      return Response.json({ error: "Invalid or expired OTP." }, { status: 400 });
    }

    await db.collection("users").updateOne(
      { email: normalizedEmail },
      { $set: { passwordHash: await bcrypt.hash(password, 12), updatedAt: new Date() } }
    );
    await db.collection("passwordOtps").updateOne({ _id: record._id }, { $set: { used: true } });
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Reset password failed:", error);
    return Response.json({ error: "Could not reset password. Please try again." }, { status: 500 });
  }
}
