import twilio from "twilio";

let client: ReturnType<typeof twilio> | null = null;

function getClient() {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  if (!sid || !token) return null;
  if (!client) client = twilio(sid, token);
  return client;
}

export async function sendSms(params: { to: string; body: string }) {
  const from = process.env.TWILIO_FROM_NUMBER;
  const twilioClient = getClient();

  if (!twilioClient || !from) {
    console.log(
      `[sms:stub] Twilio not configured — would text ${params.to}: "${params.body}"`,
    );
    return { skipped: true as const };
  }

  try {
    const result = await twilioClient.messages.create({
      to: params.to,
      from,
      body: params.body,
    });
    return { skipped: false as const, result };
  } catch (error) {
    console.error("[sms] send failed", error);
    return { skipped: false as const, error };
  }
}
