import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;
const emailFrom = process.env.EMAIL_FROM ?? "TokenWise <onboarding@resend.dev>";
const frontendUrl = (process.env.FRONTEND_URL ?? "http://localhost:5173").replace(/\/+$/, "");

const resend = resendApiKey ? new Resend(resendApiKey) : null;

export async function sendReportEmail(
  toEmail: string,
  reportToken: string,
  originUrl?: string
) {
  const baseUrl = (process.env.FRONTEND_URL ?? originUrl ?? "http://localhost:5173").replace(
    /\/+$/,
    ""
  );
  const reportUrl = `${baseUrl}/?report=${encodeURIComponent(reportToken)}`;

  if (!resend) {
    return {
      sent: false,
      reason: "RESEND_API_KEY is not configured.",
      reportUrl,
    };
  }

  const { error } = await resend.emails.send({
    from: emailFrom,
    to: [toEmail],
    subject: "Your AI Cost Analysis Report is Ready",
    html: `
      <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; max-width: 560px; margin: 0 auto; color: #111827;">
        <h2 style="font-size: 20px; margin-bottom: 12px;">TokenWise AI Cost Analysis</h2>
        <p style="font-size: 14px; line-height: 1.6; color: #374151;">
          Your TokenWise AI cost analysis has been generated and saved.
        </p>
        <ul style="font-size: 14px; line-height: 1.6; color: #374151;">
          <li>Current AI model expenses</li>
          <li>Alternative model comparisons</li>
          <li>Potential cost savings &amp; recommended model</li>
        </ul>
        <p style="margin: 24px 0;">
          <a href="${reportUrl}" style="background: #111827; color: #ffffff; padding: 10px 18px; border-radius: 8px; text-decoration: none; font-size: 14px; font-weight: 500;">
            View Your Report
          </a>
        </p>
        <p style="font-size: 12px; color: #6b7280;">
          This secure link expires after 7 days.
        </p>
      </div>
    `,
  });

  if (error) {
    throw new Error(`Resend error: ${error.message}`);
  }

  return { sent: true, reportUrl };
}
