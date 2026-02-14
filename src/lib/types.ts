export interface SmsTemplate {
  id: string;
  name: string;
  category: TemplateCategory;
  content: string;
  aiPrompt: string;
  variables: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type TemplateCategory =
  | "follow_up"
  | "product_inquiry"
  | "meeting_confirmation"
  | "thank_you"
  | "promotion"
  | "custom";

export interface CallLogEntry {
  id: string;
  phoneNumber: string;
  contactName: string;
  callType: "incoming" | "outgoing" | "missed";
  callDuration: number;
  callTimestamp: string;
  smsSent: boolean;
  smsTemplate: string;
  smsContent: string;
  smsTimestamp: string;
  status: "pending" | "sent" | "failed" | "skipped";
}

export interface AppSettings {
  autoSendEnabled: boolean;
  defaultTemplateId: string;
  aiEnabled: boolean;
  aiProvider: "openai" | "anthropic" | "local";
  aiApiKey: string;
  serverUrl: string;
  delayAfterCall: number;
  onlyIncoming: boolean;
  minCallDuration: number;
  workingHoursOnly: boolean;
  workingHoursStart: string;
  workingHoursEnd: string;
}

export interface AiGenerationRequest {
  templateId: string;
  phoneNumber: string;
  contactName: string;
  callDuration: number;
  callType: string;
  customVariables: Record<string, string>;
}

export interface AiGenerationResponse {
  generatedMessage: string;
  templateUsed: string;
  tokensUsed: number;
}
