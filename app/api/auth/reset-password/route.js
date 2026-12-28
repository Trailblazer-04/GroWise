import bcrypt from "bcryptjs";
import { getDb } from "../../../../lib/db";

export async function POST(request) {
  try {
    const { email, otp, password } = await request.json();
    if (!email || !otp || !password) {
      return Response.json({ error: "Email, OTP, and new password are required." }, { status: 400 });
    }
    if (String(password).length < 6) {
      return Response.json({ error: "Password must be at least 6 characters long." }, { status: 400 });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const db = await getDb();
    const record = await db.collection("passwordOtps").findOne({
      email: normalizedEmail,
      used: false,
      expiresAt: { $gt: new Date() }
    }, { sort: { createdAt: -1 } });

    if (!record) {
      return Response.json({ error: "Invalid or expired OTP." }, { status: 400 });
    }

    if ((record.attempts || 0) >= 5) {
      await db.collection("passwordOtps").updateOne({ _id: record._id }, { $set: { used: true } });
      return Response.json({ error: "Too many failed attempts. Request a new OTP." }, { status: 429 });
    }

    const isMatch = await bcrypt.compare(String(otp).trim(), record.otpHash);
    if (!isMatch) {
      await db.collection("passwordOtps").updateOne({ _id: record._id }, { $inc: { attempts: 1 } });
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
