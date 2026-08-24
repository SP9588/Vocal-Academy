/**
 * WhatsApp Business API Mock Integration Service Module
 * Handles automated confirmations, transactional codes, and scheduling of countdown reminders.
 */

export interface WhatsAppTemplate {
  id: string;
  name: string;
  category: "utility" | "marketing" | "authentication";
  description: string;
  bodyTemplate: string;
  requiredPlaceholders: string[];
}

export interface WhatsAppMessage {
  id: string;
  to: string;
  studentName: string;
  templateId: string;
  templateName: string;
  bodyText: string;
  parameters: Record<string, string>;
  status: "queued" | "sent" | "delivered" | "read";
  sentAt: string;
  deliveryLatencyMs: number;
}

// Pre-approved WhatsApp Templates according to Meta guidelines
export const WHATSAPP_TEMPLATES: WhatsAppTemplate[] = [
  {
    id: "otp_verification",
    name: "OTP Verification Code",
    category: "authentication",
    description: "Sent during login/signup to verify student mobile identity securely.",
    bodyTemplate: "Namaste {{studentName}}! Your Bollywood Vocal Academy verification code is {{otpCode}}. This code is valid for 5 minutes. Do not share this OTP with anyone.",
    requiredPlaceholders: ["studentName", "otpCode"]
  },
  {
    id: "webinar_confirmation",
    name: "Webinar Seat Reservation",
    category: "utility",
    description: "Automated instant confirmation with Zoom meeting details upon booking a ₹9 masterclass seat.",
    bodyTemplate: "Pranam {{studentName}}! 🎤 Your seat for the 'Live Swar & Raga Masterclass' with Coach Santosh Mahant is confirmed!\n\n📅 Date: Today\n🔑 Registration ID: {{regId}}\n🎥 Zoom Meeting ID: {{zoomId}}\n🔒 Passcode: {{passcode}}\n🔗 Join Link: {{joinUrl}}\n\nKeep your throat hydrated and stay in a quiet room. See you live!",
    requiredPlaceholders: ["studentName", "regId", "zoomId", "passcode", "joinUrl"]
  },
  {
    id: "course_enrollment_welcome",
    name: "Premium Course Welcome",
    category: "utility",
    description: "Welcomes the student to a premium training bundle and gives instructions on accessing lessons.",
    bodyTemplate: "Abhinandan {{studentName}}! 🎉 You have successfully enrolled in '{{courseTitle}}' with Santosh Mahant.\n\nYour vocal lessons are unlocked! Go to your Student Portal to access video lectures, vocal exercises, and submit audio homework:\n🔗 Access Portal: {{portalUrl}}\n\nStart your first Riyaaz exercise today!",
    requiredPlaceholders: ["studentName", "courseTitle", "portalUrl"]
  },
  {
    id: "webinar_reminder_24h",
    name: "Webinar 24-Hour Reminder",
    category: "utility",
    description: "Automated reminder sent 24 hours prior to masterclass commencement.",
    bodyTemplate: "Namaste {{studentName}}! This is a 24-hour reminder for your upcoming Live Bollywood Playback Webinar. Coach Santosh Mahant will be teaching pitch correction and voice culture.\n\n🔗 Zoom Link: {{joinUrl}}\n🕒 Be ready 5 minutes early. Keep a notebook handy!",
    requiredPlaceholders: ["studentName", "joinUrl"]
  },
  {
    id: "webinar_reminder_1h",
    name: "Webinar 1-Hour Ultimate Countdown",
    category: "utility",
    description: "Urgent 1-hour final reminder with high-priority status to prompt active attendance.",
    bodyTemplate: "Aalaap Alert! {{studentName}}, we are starting in 60 minutes! 🎙️ Coach Santosh Mahant is live-tuning the soundboard right now. Click to join immediately:\n\n🔗 Join Zoom: {{joinUrl}}\nPasscode: {{passcode}}\n\nDon't miss this opportunity to have your voice audited live!",
    requiredPlaceholders: ["studentName", "joinUrl", "passcode"]
  },
  {
    id: "daily_riyaaz_prompt",
    name: "Daily Riyaaz Practice Reminder",
    category: "marketing",
    description: "Engagement reminder to encourage vocal warm-ups and sustain progress streaks.",
    bodyTemplate: "Swar Check! 🎵 Namaste {{studentName}}. Your daily vocal cord warm-up is waiting. Just 10 minutes of Alankars and Tanpura Riyaaz today will maintain your {{streak}}-day practice streak.\n\n👉 Open App & Start Singing: {{appUrl}}",
    requiredPlaceholders: ["studentName", "streak", "appUrl"]
  },
  {
    id: "session_feedback_request",
    name: "Post-Session Performance Appraisal",
    category: "utility",
    description: "Requests ratings to evaluate Coach Santosh Mahant's vocal coaching performance.",
    bodyTemplate: "Dhanyavaad {{studentName}} for attending today's session! How was your learning experience? Rate Coach Santosh Mahant on a scale of 1 to 5 stars:\n\n⭐ Submit Feedback: {{feedbackUrl}}",
    requiredPlaceholders: ["studentName", "feedbackUrl"]
  }
];

// Helper to interpolate strings
export function fillTemplate(templateBody: string, params: Record<string, string>): string {
  let text = templateBody;
  for (const [key, value] of Object.entries(params)) {
    text = text.replace(new RegExp(`{{\\s*${key}\\s*}}`, "g"), value);
  }
  return text;
}

// In-Memory store for WhatsApp message states (will be shared with the Express server)
export const mockWhatsAppQueue: WhatsAppMessage[] = [
  {
    id: "wa_msg_1",
    to: "9876543210",
    studentName: "Arjun Kapoor",
    templateId: "webinar_confirmation",
    templateName: "Webinar Seat Reservation",
    bodyText: "Pranam Arjun Kapoor! 🎤 Your seat for the 'Live Swar & Raga Masterclass' with Coach Santosh Mahant is confirmed!\n\n📅 Date: Today\n🔑 Registration ID: BVA-2026-9041\n🎥 Zoom Meeting ID: 849 2038 1024\n🔒 Passcode: SURAALAP\n🔗 Join Link: https://zoom.us/j/84920381024?pwd=SURAALAP\n\nKeep your throat hydrated and stay in a quiet room. See you live!",
    parameters: {
      studentName: "Arjun Kapoor",
      regId: "BVA-2026-9041",
      zoomId: "849 2038 1024",
      passcode: "SURAALAP",
      joinUrl: "https://zoom.us/j/84920381024?pwd=SURAALAP"
    },
    status: "read",
    sentAt: "2026-07-20T08:05:12.000Z",
    deliveryLatencyMs: 240
  },
  {
    id: "wa_msg_2",
    to: "8765432109",
    studentName: "Pooja Sharma",
    templateId: "otp_verification",
    templateName: "OTP Verification Code",
    bodyText: "Namaste Pooja Sharma! Your Bollywood Vocal Academy verification code is 4392. This code is valid for 5 minutes. Do not share this OTP with anyone.",
    parameters: {
      studentName: "Pooja Sharma",
      otpCode: "4392"
    },
    status: "delivered",
    sentAt: "2026-07-20T09:12:45.000Z",
    deliveryLatencyMs: 180
  },
  {
    id: "wa_msg_3",
    to: "9988776655",
    studentName: "Rajesh Kumar",
    templateId: "webinar_reminder_1h",
    templateName: "Webinar 1-Hour Ultimate Countdown",
    bodyText: "Aalaap Alert! Rajesh Kumar, we are starting in 60 minutes! 🎙️ Coach Santosh Mahant is live-tuning the soundboard right now. Click to join immediately:\n\n🔗 Join Zoom: https://zoom.us/j/84920381024?pwd=SURAALAP\nPasscode: SURAALAP\n\nDon't miss this opportunity to have your voice audited live!",
    parameters: {
      studentName: "Rajesh Kumar",
      joinUrl: "https://zoom.us/j/84920381024?pwd=SURAALAP",
      passcode: "SURAALAP"
    },
    status: "sent",
    sentAt: "2026-07-20T09:50:00.000Z",
    deliveryLatencyMs: 210
  }
];

/**
 * Service execution with WhatsApp mock provider integration
 * Generates an event lifecycle: Queued -> Sent -> Delivered -> Read with hooks
 */
export async function sendMockWhatsAppMessage(
  to: string,
  studentName: string,
  templateId: string,
  params: Record<string, string>
): Promise<WhatsAppMessage> {
  const template = WHATSAPP_TEMPLATES.find((t) => t.id === templateId);
  if (!template) {
    throw new Error(`WhatsApp template with ID "${templateId}" not found.`);
  }

  // Validate parameters
  const missing = template.requiredPlaceholders.filter((ph) => !params[ph]);
  if (missing.length > 0) {
    throw new Error(`Missing required placeholders for template "${templateId}": ${missing.join(", ")}`);
  }

  const bodyText = fillTemplate(template.bodyTemplate, params);
  const latency = Math.floor(120 + Math.random() * 250); // realistic Meta CDN transmission speed

  const newMessage: WhatsAppMessage = {
    id: `wa_msg_${Date.now()}_${Math.floor(1000 + Math.random() * 9000)}`,
    to,
    studentName,
    templateId,
    templateName: template.name,
    bodyText,
    parameters: params,
    status: "queued",
    sentAt: new Date().toISOString(),
    deliveryLatencyMs: latency
  };

  mockWhatsAppQueue.unshift(newMessage);

  // Background hook to simulate automatic standard delivery webhook callback
  setTimeout(() => {
    newMessage.status = "sent";
    setTimeout(() => {
      newMessage.status = "delivered";
      // 80% chance the user reads it within a simulated 4 seconds for interactive UI feel
      setTimeout(() => {
        if (Math.random() > 0.2) {
          newMessage.status = "read";
        }
      }, 4000);
    }, 1500);
  }, 600);

  return newMessage;
}
