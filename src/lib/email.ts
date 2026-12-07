import { Resend } from "resend";
import nodemailer from "nodemailer";

type SmtpConfig = {
  provider: "ethereal" | "gmail";
  host: string;
  port: number;
  secure: boolean;
  user: string;
  password: string;
  from: string;
};

let resendClient: Resend | null = null;

function getResendClient() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;
  if (!resendClient) resendClient = new Resend(apiKey);
  return resendClient;
}

function smtpConfig(provider: "ethereal" | "gmail"): SmtpConfig | null {
  if (provider === "gmail") {
    const user = process.env.GMAIL_USER;
    const password = process.env.GMAIL_APP_PASSWORD;
    if (!user || !password) return null;
    const port = Number(process.env.GMAIL_SMTP_PORT ?? 587);
    return {
      provider,
      host: "smtp.gmail.com",
      port,
      secure: port === 465,
      user,
      password,
      from: process.env.GMAIL_FROM?.trim() || `Golden Glam <${user}>`,
    };
  }

  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  if (!host || !user || !password) return null;
  return {
    provider,
    host,
    port: Number(process.env.SMTP_PORT ?? 587),
    secure: process.env.SMTP_SECURE === "true",
    user,
    password,
    from: process.env.ETHEREAL_FROM?.trim()
      || process.env.EMAIL_FROM?.trim()
      || `Golden Glam <${user}>`,
  };
}

async function sendSmtpEmail(
  config: SmtpConfig,
  params: { to: string; subject: string; html: string },
) {
  try {
    const transporter = nodemailer.createTransport({
      host: config.host,
      port: config.port,
      secure: config.secure,
      auth: { user: config.user, pass: config.password },
    });
    const info = await transporter.sendMail({ from: config.from, ...params });
    const previewUrl = config.provider === "ethereal" ? nodemailer.getTestMessageUrl(info) : false;
    console.log(
      `[email:${config.provider}] sent to ${params.to}: "${params.subject}"${previewUrl ? ` — preview: ${previewUrl}` : ""}`,
    );
    return { skipped: false as const, result: info, previewUrl };
  } catch (error) {
    console.error(`[email:${config.provider}] send failed`, error);
    return { skipped: false as const, error };
  }
}

export async function sendEmail(params: {
  to: string;
  subject: string;
  html: string;
}) {
  const requested = process.env.EMAIL_PROVIDER?.trim().toLowerCase() || "auto";
  const etherealConfig = smtpConfig("ethereal");
  const gmailConfig = smtpConfig("gmail");
  const provider = requested === "auto"
    ? etherealConfig
      ? "ethereal"
      : gmailConfig
        ? "gmail"
        : process.env.RESEND_API_KEY
          ? "resend"
          : "stub"
    : requested;

  if (provider === "ethereal" || provider === "gmail") {
    const config = provider === "ethereal" ? etherealConfig : gmailConfig;
    if (!config) {
      const error = new Error(
        provider === "gmail"
          ? "Gmail selected but GMAIL_USER or GMAIL_APP_PASSWORD is missing."
          : "Ethereal selected but SMTP_HOST, SMTP_USER, or SMTP_PASSWORD is missing.",
      );
      console.error(`[email:${provider}] configuration missing`);
      return { skipped: false as const, error };
    }
    return sendSmtpEmail(config, params);
  }

  if (provider === "resend") {
    const resend = getResendClient();
    if (!resend) {
      const error = new Error("Resend selected but RESEND_API_KEY is missing.");
      console.error("[email:resend] configuration missing");
      return { skipped: false as const, error };
    }
    const from = process.env.EMAIL_FROM?.trim() || "Golden Glam <onboarding@resend.dev>";
    try {
      const result = await resend.emails.send({ ...params, from });
      return { skipped: false as const, result };
    } catch (error) {
      console.error("[email:resend] send failed", error);
      return { skipped: false as const, error };
    }
  }

  if (provider === "stub") {
    console.log(`[email:stub] would send to ${params.to}: "${params.subject}"`);
    return { skipped: true as const };
  }

  const error = new Error(`Unsupported EMAIL_PROVIDER: ${requested}`);
  console.error("[email] unsupported provider");
  return { skipped: false as const, error };
}
