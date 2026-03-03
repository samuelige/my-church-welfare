import twilio from "twilio";
import { NotificationGateway } from "@/core/contracts";

function formatPhoneForWhatsapp(phoneNumber: string) {
  const cleaned = phoneNumber.replaceAll(/[\s()-]/g, "");
  if (cleaned.startsWith("+")) {
    return `whatsapp:${cleaned}`;
  }
  return `whatsapp:+${cleaned}`;
}

// Pattern: Adapter
export function createTwilioWhatsAppNotifier(): NotificationGateway {
  const sendWelfareMessage = async (
    phoneNumber: string,
    fullName: string
  ): Promise<"SENT" | "FAILED" | "SKIPPED"> => {
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const fromWhatsapp = process.env.TWILIO_WHATSAPP_FROM;

    if (!accountSid || !authToken || !fromWhatsapp) {
      return "SKIPPED";
    }

    try {
      const client = twilio(accountSid, authToken);
      await client.messages.create({
        from: fromWhatsapp,
        to: formatPhoneForWhatsapp(phoneNumber),
        body: `Hello ${fullName}, we noticed you were absent from today's service. We are checking on your welfare and hope you are doing well.`,
      });
      return "SENT";
    } catch {
      return "FAILED";
    }
  };

  return {
    sendWelfareMessage,
  };
}
