import bcrypt from "bcryptjs";
import { getDb } from "../../../../lib/db";
import { publicUser, setSessionCookie } from "../../../../lib/auth";

export async function POST(request) {
  const { email, password } = await request.json();
  if (!email || !password) {
    return Response.json({ error: "Email and password are required." }, { status: 400 });
  }

  const db = await getDb();
  const user = await db.collection("users").findOne({ email: email.toLowerCase() });
  if (!user || !user.passwordHash) {
    return Response.json({ error: "Invalid email or password." }, { status: 401 });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return Response.json({ error: "Invalid email or password." }, { status: 401 });
  }

  await setSessionCookie(user);
  return Response.json({ user: publicUser(user) });
}
