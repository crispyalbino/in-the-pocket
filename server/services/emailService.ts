import { Resend } from "resend";

const resendApiKey = process.env.RESEND_API_KEY;
const resend = resendApiKey ? new Resend(resendApiKey) : null;

export async function sendSponsorshipProposalEmail(options: {
  to: string;
  subject: string;
  html: string;
}): Promise<void> {
  if (!resendApiKey) {
    console.warn(
      "RESEND_API_KEY not configured. Email would have been sent to:",
      options.to,
      "with subject:",
      options.subject
    );
    return;
  }

  if (!resend) {
    throw new Error("Resend client not initialized");
  }

  try {
    const response = await resend.emails.send({
      from: "In The Pocket <noreply@inthepocket.resend.dev>",
      to: options.to,
      subject: options.subject,
      html: options.html,
    });

    if (response.error) {
      throw new Error(`Resend API error: ${response.error.message}`);
    }

    console.log("Email sent successfully:", response.data?.id);
  } catch (error) {
    console.error("Error sending email:", error);
    throw new Error("Failed to send email");
  }
}
