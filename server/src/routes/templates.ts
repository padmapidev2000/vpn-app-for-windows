import { Router, Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";

interface SmsTemplate {
  id: string;
  name: string;
  category: string;
  content: string;
  aiPrompt: string;
  variables: string[];
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

const templates: SmsTemplate[] = [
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

export const templateRoutes = Router();

templateRoutes.get("/", (_req: Request, res: Response) => {
  res.json({ templates });
});

templateRoutes.get("/:id", (req: Request, res: Response) => {
  const template = templates.find((t) => t.id === req.params.id);
  if (!template) {
    res.status(404).json({ error: "Template not found" });
    return;
  }
  res.json({ template });
});

templateRoutes.post("/", (req: Request, res: Response) => {
  const { name, category, content, aiPrompt, variables } = req.body;
  const now = new Date().toISOString();
  const newTemplate: SmsTemplate = {
    id: `tpl-${uuidv4().slice(0, 8)}`,
    name,
    category: category || "custom",
    content,
    aiPrompt: aiPrompt || "",
    variables: variables || [],
    isActive: true,
    createdAt: now,
    updatedAt: now,
  };
  templates.push(newTemplate);
  res.status(201).json({ template: newTemplate });
});

templateRoutes.put("/:id", (req: Request, res: Response) => {
  const index = templates.findIndex((t) => t.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: "Template not found" });
    return;
  }
  const { name, category, content, aiPrompt, variables, isActive } = req.body;
  templates[index] = {
    ...templates[index],
    ...(name !== undefined && { name }),
    ...(category !== undefined && { category }),
    ...(content !== undefined && { content }),
    ...(aiPrompt !== undefined && { aiPrompt }),
    ...(variables !== undefined && { variables }),
    ...(isActive !== undefined && { isActive }),
    updatedAt: new Date().toISOString(),
  };
  res.json({ template: templates[index] });
});

templateRoutes.delete("/:id", (req: Request, res: Response) => {
  const index = templates.findIndex((t) => t.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ error: "Template not found" });
    return;
  }
  const deleted = templates.splice(index, 1)[0];
  res.json({ deleted });
});
