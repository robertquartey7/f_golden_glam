import "dotenv/config";
import { sendAppointmentRequestEmail } from "../src/lib/notifications";

async function main() {
  const requested = process.env.EMAIL_PROVIDER?.trim().toLowerCase() || "auto";
  const provider = requested === "auto"
    ? process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD
      ? "ethereal"
      : process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD
        ? "gmail"
        : process.env.RESEND_API_KEY
          ? "resend"
          : "stub"
    : requested;
  const providerRecipient = provider === "gmail"
    ? process.env.GMAIL_USER
    : provider === "ethereal"
      ? process.env.SMTP_USER
      : undefined;
  const recipient = process.env.TEST_EMAIL_TO || providerRecipient;

  if (!(["ethereal", "gmail", "resend"].includes(provider))) {
    throw new Error("Select a configured email provider with EMAIL_PROVIDER in .env.");
  }
  if (provider === "ethereal" && (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD)) {
    throw new Error("Ethereal requires SMTP_HOST, SMTP_USER, and SMTP_PASSWORD in .env.");
  }
  if (provider === "gmail" && (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD)) {
    throw new Error("Gmail requires GMAIL_USER and GMAIL_APP_PASSWORD in .env.");
  }
  if (provider === "resend" && !process.env.RESEND_API_KEY) {
    throw new Error("Resend requires RESEND_API_KEY in .env.");
  }
  if (!recipient) {
    throw new Error("Set TEST_EMAIL_TO or the selected provider's email address to choose the test recipient.");
  }

  const result = await sendAppointmentRequestEmail({
    reference: "GG-TEST-2026",
    clientName: "Golden Glam Test Customer",
    clientEmail: recipient,
    clientPhone: "+46000000000",
    serviceName: "Test Wig Install",
    date: "2026-12-15",
    time: "14:00",
    totalSek: 1200,
    depositSek: 600,
    depositPercent: 50,
    status: "Pending Deposit",
    studioLabel: "Golden Glam Studio",
    address: "Test address",
    contactEmail: providerRecipient || process.env.EMAIL_FROM,
    contactPhone: "+46000000000",
  });

  if ("error" in result) throw result.error;
  if (result.skipped) throw new Error("Email was skipped; SMTP settings were not used.");

  console.log(`${provider} accepted the appointment request email for ${recipient}.`);
  if ("previewUrl" in result && result.previewUrl) {
    console.log(`Ethereal preview: ${result.previewUrl}`);
  }
}

main().catch((error: unknown) => {
  console.error("Email integration test failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
