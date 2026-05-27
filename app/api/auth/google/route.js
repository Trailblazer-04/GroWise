export async function GET() {
  if (!process.env.GOOGLE_CLIENT_ID) {
    return Response.redirect(new URL("/?auth=google-missing", process.env.APP_URL || "http://localhost:3001"));
  }

  const appUrl = process.env.APP_URL || "http://localhost:3001";
  const redirectUri = `${appUrl}/api/auth/google/callback`;
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: redirectUri,
    response_type: "code",
    scope: "openid email profile",
    prompt: "select_account"
  });

  return Response.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
}
