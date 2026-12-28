import bcrypt from "bcryptjs";
import { getDb } from "../../../../lib/db";
import { publicUser, setSessionCookie } from "../../../../lib/auth";

export async function POST(request) {
  const { name, email, password } = await request.json();
  if (!name || !email || !password) {
    return Response.json({ error: "Name, email, and password are required." }, { status: 400 });
  }

  const trimmedEmail = String(email).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return Response.json({ error: "Please enter a valid email address." }, { status: 400 });
  }
  if (String(password).length < 6) {
    return Response.json({ error: "Password must be at least 6 characters long." }, { status: 400 });
  }

  const db = await getDb();
  const existing = await db.collection("users").findOne({ email: trimmedEmail });
  if (existing) {
    return Response.json({ error: "An account already exists for this email." }, { status: 409 });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const trimmedName = String(name).trim();
  const result = await db.collection("users").insertOne({
    name: trimmedName,
    email: trimmedEmail,
    passwordHash,
    provider: "credentials",
    createdAt: new Date()
  });

  const user = { _id: result.insertedId, name: trimmedName, email: trimmedEmail, provider: "credentials" };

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