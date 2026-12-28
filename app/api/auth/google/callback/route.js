import { cookies } from "next/headers";
import { getDb } from "../../../../../lib/db";
import { setSessionCookie } from "../../../../../lib/auth";

export async function GET(request) {
  const appUrl = process.env.APP_URL || "http://localhost:3001";
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const state = searchParams.get("state");
  const cookieStore = await cookies();
  const expectedState = cookieStore.get("eg_oauth_state")?.value;
  cookieStore.delete("eg_oauth_state");

  if (!code || !state || !expectedState || state !== expectedState) {
    return Response.redirect(`${appUrl}/?auth=google-error`);
  }

  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: `${appUrl}/api/auth/google/callback`,
      grant_type: "authorization_code"
    })
  });
  const tokenData = await tokenResponse.json();
  if (!tokenData.access_token) {
    return Response.redirect(`${appUrl}/?auth=google-error`);
  }

  const profileResponse = await fetch("https://www.googleapis.com/oauth2/v2/userinfo", {
    headers: { Authorization: `Bearer ${tokenData.access_token}` }
  });
  const profile = await profileResponse.json();
  const email = profile.email?.toLowerCase();
  if (!email || profile.verified_email === false) {
    return Response.redirect(`${appUrl}/?auth=google-error`);
  }
  const db = await getDb();

  let user = await db.collection("users").findOne({ email });
  if (!user) {
    const result = await db.collection("users").insertOne({
      name: profile.name || email,
      email,
      image: profile.picture,
      googleId: profile.id,
      provider: "google",
      createdAt: new Date()
    });
    user = { _id: result.insertedId, name: profile.name || email, email, image: profile.picture, provider: "google" };
    await db.collection("financeData").insertOne({
      userId: result.insertedId,
      categories: [],
      transactions: [],
      budgets: [],
      savings: [],
      recurring: [],
      updatedAt: new Date()
    });
  } else {
    await db.collection("users").updateOne({ _id: user._id }, { $set: { googleId: profile.id, image: profile.picture, provider: user.provider || "google" } });
  }

  await setSessionCookie(user);
  return Response.redirect(`${appUrl}/?auth=success`);
}
