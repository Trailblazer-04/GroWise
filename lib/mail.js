export async function sendOtpEmail(email, otp) {
  const emailJsConfig = process.env.EMAILJS_SERVICE_ID && process.env.EMAILJS_TEMPLATE_ID && process.env.EMAILJS_USER_ID;

  if (!emailJsConfig) {
    throw new Error("EmailJS is not configured.");
  }

  const templateParams = {
    to_email: email,
    otp,
    verification_code: otp,
    expiry_minutes: "10",
    app_name: process.env.NEXT_PUBLIC_APP_NAME || "GroWise"
  };
  const body = {
    service_id: process.env.EMAILJS_SERVICE_ID,
    template_id: process.env.EMAILJS_TEMPLATE_ID,
    user_id: process.env.EMAILJS_USER_ID,
    template_params: templateParams
  };

  if (process.env.EMAILJS_ACCESS_TOKEN) {
    body.accessToken = process.env.EMAILJS_ACCESS_TOKEN;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: controller.signal
  }).finally(() => clearTimeout(timeout));

  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`EmailJS send failed: ${response.status} ${detail}`);
  }

  return { delivered: true };
}
