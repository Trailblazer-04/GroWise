import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { ObjectId } from "mongodb";
import { getDb } from "./db";

const COOKIE_NAME = "eg_session";

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("JWT_SECRET environment variable is required in production.");
    }
    return "dev-secret-change-me";
  }
  return secret;
}

export function createSessionToken(user) {
  return jwt.sign(
    { sub: String(user._id), email: user.email, name: user.name },
    getJwtSecret(),
    { expiresIn: "7d" }
  );
}

export async function setSessionCookie(user) {
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, createSessionToken(user), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;

  try {
    const payload = jwt.verify(token, getJwtSecret());
    const db = await getDb();
    const user = await db.collection("users").findOne({ _id: new ObjectId(payload.sub) });
    if (!user) return null;
    return { _id: user._id, name: user.name, email: user.email, image: user.image || null, provider: user.provider || "credentials" };
  } catch {
    return null;
  }
}

export function publicUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    image: user.image || null,
    provider: user.provider || "credentials"
  };
}
