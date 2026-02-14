import type { SmsTemplate, CallLogEntry, AppSettings } from "./types";

export const defaultTemplates: SmsTemplate[] = [
  {
    id: "tpl-001",
    name: "Post-Call Follow Up",
    category: "follow_up",
    content:
      "Hi {{contactName}}, thank you for speaking with me just now. As discussed, I'd be happy to provide more details about {{topic}}. Feel free to reach out anytime! - {{senderName}}",
    aiPrompt:
      "Generate a brief, professional follow-up SMS after a sales call. The caller's name is {{contactName}}. The call lasted {{callDuration}} seconds. Keep it under 160 characters, friendly but professional. Include a call-to-action.",
    variables: ["contactName", "topic", "senderName"],
    isActive: true,
    createdAt: "2026-01-15T10:00:00Z",
    updatedAt: "2026-01-15T10:00:00Z",
  },
  {
    id: "tpl-002",
    name: "Product Inquiry Response",
    category: "product_inquiry",
    content:
      "Hi {{contactName}}, thanks for your interest in {{productName}}! Here's the info you requested: {{productLink}}. Let me know if you have any questions. - {{senderName}}",
    aiPrompt:
      "Generate a concise SMS responding to a product inquiry. Customer name: {{contactName}}. Product: {{productName}}. Keep professional, include product link placeholder, and add urgency. Under 160 chars.",
    variables: ["contactName", "productName", "productLink", "senderName"],
    isActive: true,
    createdAt: "2026-01-16T10:00:00Z",
    updatedAt: "2026-01-16T10:00:00Z",
  },
  {
    id: "tpl-003",
    name: "Meeting Confirmation",
    category: "meeting_confirmation",
    content:
      "Hi {{contactName}}, confirming our meeting on {{meetingDate}} at {{meetingTime}}. Location: {{location}}. Looking forward to it! - {{senderName}}",
    aiPrompt:
      "Generate a meeting confirmation SMS. Contact: {{contactName}}. Include date, time, and location placeholders. Keep it brief and professional. Under 160 chars.",
    variables: [
      "contactName",
      "meetingDate",
      "meetingTime",
      "location",
      "senderName",
    ],
    isActive: true,
    createdAt: "2026-01-17T10:00:00Z",
    updatedAt: "2026-01-17T10:00:00Z",
  },
  {
    id: "tpl-004",
    name: "Thank You Note",
    category: "thank_you",
    content:
      "Hi {{contactName}}, it was great connecting with you today! Thank you for your time. I'll follow up with {{nextStep}} soon. Best regards, {{senderName}}",
    aiPrompt:
      "Generate a warm thank-you SMS after a sales call. Contact: {{contactName}}. Call duration: {{callDuration}}s. Express gratitude, mention next steps. Professional tone. Under 160 chars.",
    variables: ["contactName", "nextStep", "senderName"],
    isActive: true,
    createdAt: "2026-01-18T10:00:00Z",
    updatedAt: "2026-01-18T10:00:00Z",
  },
  {
    id: "tpl-005",
    name: "Special Promotion",
    category: "promotion",
    content:
      "Hi {{contactName}}, as we discussed, we have a special offer: {{offerDetails}}. This is valid until {{expiryDate}}. Don't miss out! - {{senderName}}",
    aiPrompt:
      "Generate a promotional SMS for a sales follow-up. Contact: {{contactName}}. Include offer details and expiry. Create urgency without being pushy. Professional. Under 160 chars.",
    variables: ["contactName", "offerDetails", "expiryDate", "senderName"],
    isActive: true,
    createdAt: "2026-01-19T10:00:00Z",
    updatedAt: "2026-01-19T10:00:00Z",
  },
];

export const sampleCallLogs: CallLogEntry[] = [
  {
    id: "log-001",
    phoneNumber: "+1-555-0101",
    contactName: "John Smith",
    callType: "incoming",
    callDuration: 180,
    callTimestamp: "2026-02-14T09:30:00Z",
    smsSent: true,
    smsTemplate: "Post-Call Follow Up",
    smsContent:
      "Hi John, thank you for speaking with me just now. As discussed, I'd be happy to provide more details about our enterprise plan. Feel free to reach out anytime!",
    smsTimestamp: "2026-02-14T09:33:15Z",
    status: "sent",
  },
  {
    id: "log-002",
    phoneNumber: "+1-555-0102",
    contactName: "Sarah Johnson",
    callType: "outgoing",
    callDuration: 300,
    callTimestamp: "2026-02-14T10:15:00Z",
    smsSent: true,
    smsTemplate: "Product Inquiry Response",
    smsContent:
      "Hi Sarah, thanks for your interest in our Pro Package! Here's more info: example.com/pro. Let me know if you have questions!",
    smsTimestamp: "2026-02-14T10:20:30Z",
    status: "sent",
  },
  {
    id: "log-003",
    phoneNumber: "+1-555-0103",
    contactName: "Mike Davis",
    callType: "missed",
    callDuration: 0,
    callTimestamp: "2026-02-14T11:00:00Z",
    smsSent: false,
    smsTemplate: "",
    smsContent: "",
    smsTimestamp: "",
    status: "skipped",
  },
  {
    id: "log-004",
    phoneNumber: "+1-555-0104",
    contactName: "Emily Chen",
    callType: "incoming",
    callDuration: 45,
    callTimestamp: "2026-02-14T14:30:00Z",
    smsSent: false,
    smsTemplate: "Thank You Note",
    smsContent: "",
    smsTimestamp: "",
    status: "pending",
  },
];

export const defaultSettings: AppSettings = {
  autoSendEnabled: true,
  defaultTemplateId: "tpl-001",
  aiEnabled: true,
  aiProvider: "openai",
  aiApiKey: "",
  serverUrl: "http://localhost:8000",
  delayAfterCall: 15,
  onlyIncoming: false,
  minCallDuration: 10,
  workingHoursOnly: true,
  workingHoursStart: "09:00",
  workingHoursEnd: "18:00",
};
