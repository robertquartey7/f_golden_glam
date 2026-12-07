import { sendEmail } from "@/lib/email";
import { sendSms } from "@/lib/sms";
import { formatDateLabel } from "@/lib/dates";

type AppointmentEmailInput = {
  reference: string;
  clientName: string;
  clientEmail?: string | null;
  clientPhone: string;
  serviceName: string;
  date: string;
  time: string;
  totalSek: number;
  depositSek: number;
  depositPercent: number;
  status: string;
  studioLabel?: string;
  address?: string;
  contactEmail?: string | null;
  contactPhone?: string | null;
};

export async function sendAppointmentRequestEmail(input: AppointmentEmailInput) {
  const dateLabel = formatDateLabel(input.date);
  const subject = `Appointment Request Received — ${input.reference}`;
  const details = appointmentDetails(input, dateLabel);
  const contact = contactDetails(input);
  const html = emailLayout("Appointment Request Received", `
    <p style="margin:0 0 18px;">Hi ${escapeHtml(input.clientName)},</p>
    <p style="margin:0 0 22px;">Thank you for choosing Golden Glam. We have received your appointment request.</p>
    ${details}
    <h2 style="font-size:16px;line-height:24px;margin:26px 0 8px;color:#211c12;">NEXT STEPS</h2>
    <p style="margin:0 0 12px;">Your appointment request has been received and is currently pending deposit and admin approval.</p>
    <p style="margin:0 0 12px;">Please contact Golden Glam directly to arrange the required deposit. Deposits are handled <strong>outside of the website</strong>.</p>
    <p style="margin:0 0 12px;">Once the deposit has been received and confirmed by the Golden Glam owner, your appointment will be reviewed and approved through the admin dashboard.</p>
    <p style="margin:0 0 12px;">If you have any questions, please contact Golden Glam${contact ? ` at ${contact}` : ""}.</p>
    <p style="margin:22px 0 0;">Thank you,<br><strong>Golden Glam</strong></p>
  `);
  return input.clientEmail
    ? sendEmail({ to: input.clientEmail, subject, html })
    : Promise.resolve({ skipped: true as const });
}

export async function sendBookingConfirmation(input: AppointmentEmailInput) {
  const dateLabel = formatDateLabel(input.date);
  const smsBody = `Golden Glam: We received appointment request ${input.reference} for ${dateLabel} at ${input.time}. Expected deposit ${money(input.depositSek)} (${input.depositPercent}%). Please contact us to arrange it offline.`;
  const results = await Promise.all([
    sendAppointmentRequestEmail(input),
    sendSms({ to: input.clientPhone, body: smsBody }),
  ]);
  return { email: results[0], sms: results[1] };
}

export async function sendBookingStatusUpdateNotification(
  input: AppointmentEmailInput & { receivedDepositSek: number },
) {
  const dateLabel = formatDateLabel(input.date);
  const labels: Record<string, string> = {
    pending_deposit: "Pending Deposit",
    pending_approval: "Pending Approval",
    confirmed: "Approved",
    completed: "Completed",
    cancelled: "Cancelled",
  };
  const status = labels[input.status] ?? input.status;
  const messages: Record<string, string> = {
    pending_deposit: "Your appointment request is still pending while you arrange the deposit directly with Golden Glam.",
    pending_approval: "Your deposit has been recorded. Your appointment request is waiting for admin approval.",
    confirmed: "Your Golden Glam appointment has been approved and is confirmed. We look forward to seeing you.",
    completed: "Your Golden Glam appointment has been marked as completed. Thank you for choosing us.",
    cancelled: "Your Golden Glam appointment has been cancelled. Please contact the studio if you have any questions.",
  };
  const title = input.status === "confirmed"
    ? "Appointment Approved"
    : input.status === "completed"
      ? "Appointment Completed"
      : input.status === "cancelled"
        ? "Appointment Cancelled"
        : "Appointment Status Update";
  const subject = `${title} — ${input.reference}`;
  const details = appointmentDetails(input, dateLabel, input.depositSek, input.receivedDepositSek);
  const html = emailLayout(title, `
    <p style="margin:0 0 18px;">Hi ${escapeHtml(input.clientName)},</p>
    <p style="margin:0 0 22px;">${escapeHtml(messages[input.status] ?? `Your appointment status is now ${status}.`)}</p>
    ${details}
    <p style="margin:22px 0 0;">Thank you,<br><strong>Golden Glam</strong></p>
  `);
  const smsBody = `Golden Glam: Your appointment ${input.reference} is ${status.toLowerCase()} for ${dateLabel} at ${input.time}.`;
  const results = await Promise.all([
    input.clientEmail
      ? sendEmail({ to: input.clientEmail, subject, html })
      : Promise.resolve({ skipped: true as const }),
    input.status === "confirmed"
      ? sendSms({ to: input.clientPhone, body: smsBody })
      : Promise.resolve({ skipped: true as const }),
  ]);
  return { email: results[0], sms: results[1] };
}

function appointmentDetails(
  input: AppointmentEmailInput,
  dateLabel: string,
  depositAmount = input.depositSek,
  receivedDepositSek?: number,
) {
  return `
    <h2 style="font-size:14px;letter-spacing:1.4px;margin:0 0 10px;color:#8b6c23;">APPOINTMENT DETAILS</h2>
    <table role="presentation" style="width:100%;border-collapse:collapse;border:1px solid #eee7d6;border-radius:10px;overflow:hidden;">
      ${detailRow("Reference", input.reference)}
      ${detailRow("Service", input.serviceName)}
      ${detailRow("Date", dateLabel)}
      ${detailRow("Time", input.time)}
      ${detailRow("Deposit", `${money(depositAmount)} (${input.depositPercent}%)`)}
      ${receivedDepositSek !== undefined ? detailRow("Received", money(receivedDepositSek)) : ""}
      ${detailRow("Status", input.status)}
    </table>
  `;
}

function detailRow(label: string, value: string) {
  return `<tr><td style="width:38%;padding:11px 12px;border-bottom:1px solid #eee7d6;color:#6c665a;font-size:14px;vertical-align:top;">${escapeHtml(label)}</td><td style="padding:11px 12px;border-bottom:1px solid #eee7d6;color:#211c12;font-size:14px;font-weight:600;vertical-align:top;word-break:break-word;">${escapeHtml(value)}</td></tr>`;
}

function emailLayout(title: string, content: string) {
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1"><meta http-equiv="Content-Type" content="text/html; charset=UTF-8"><style>@media only screen and (max-width:600px){.email-card{padding:22px 18px!important}.brand{font-size:18px!important}}</style></head><body style="margin:0;padding:24px 10px;background:#f7f5ef;color:#211c12;font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;"><table role="presentation" style="width:100%;max-width:620px;margin:0 auto;border-collapse:collapse;"><tr><td style="padding:0 0 14px;text-align:center;color:#8b6c23;font-weight:700;letter-spacing:3px;"><span class="brand" style="font-size:20px;">GOLDEN GLAM</span></td></tr><tr><td class="email-card" style="padding:32px;background:#fff;border:1px solid #eee7d6;border-radius:14px;"><h1 style="font-size:22px;line-height:1.3;margin:0 0 22px;color:#211c12;">${escapeHtml(title)}</h1>${content}</td></tr><tr><td style="padding:18px 8px;text-align:center;color:#797366;font-size:12px;">Golden Glam Wig Installs</td></tr></table></body></html>`;
}

function contactDetails(input: AppointmentEmailInput) {
  return [input.contactEmail, input.contactPhone]
    .filter((value): value is string => Boolean(value?.trim()))
    .map((value) => escapeHtml(value.trim()))
    .join(" / ");
}

function money(amount: number) {
  return `${amount.toLocaleString("sv-SE")} SEK`;
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
