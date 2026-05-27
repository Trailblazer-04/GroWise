import bcrypt from "bcryptjs";
import { getDb } from "../../../../lib/db";
import { publicUser, setSessionCookie } from "../../../../lib/auth";

export async function POST(request) {
  const { name, email, password } = await request.json();
  if (!name || !email || !password) {
    return Response.json({ error: "Name, email, and password are required." }, { status: 400 });
  }

  const db = await getDb();
  const existing = await db.collection("users").findOne({ email: email.toLowerCase() });
  if (existing) {
    return Response.json({ error: "An account already exists for this email." }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const result = await db.collection("users").insertOne({
    name,
    email: email.toLowerCase(),
    passwordHash,
    provider: "credentials",
    createdAt: new Date()
  });

  const user = { _id: result.insertedId, name, email: email.toLowerCase(), provider: "credentials" };

  await db.collection("financeData").insertOne({
    userId: result.insertedId,
    categories: [],
    transactions: [],
    budgets: [],
    savings: [],
    recurring: [],
    updatedAt: new Date()
  });

  await setSessionCookie(user);
  return Response.json({ user: publicUser(user) });
}