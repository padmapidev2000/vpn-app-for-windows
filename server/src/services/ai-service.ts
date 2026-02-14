import { salesPrompts } from "../prompts/sales-prompts";

interface GenerateRequest {
  templateId: string;
  phoneNumber: string;
  contactName: string;
  callDuration: number;
  callType: string;
  customVariables: Record<string, string>;
}

interface GenerateResponse {
  generatedMessage: string;
  templateUsed: string;
  promptUsed: string;
  tokensUsed: number;
}

export class AiService {
  private apiKey: string;
  private provider: string;
  private model: string;

  constructor() {
    this.apiKey = process.env.OPENAI_API_KEY || "";
    this.provider = process.env.AI_PROVIDER || "openai";
    this.model = process.env.AI_MODEL || "gpt-4";
  }

  async generateSms(request: GenerateRequest): Promise<GenerateResponse> {
    const prompt = this.findPromptForTemplate(request.templateId);
    if (!prompt) {
      return this.generateFallback(request);
    }

    let processedPrompt = prompt.prompt;
    processedPrompt = processedPrompt
      .replace(/\{\{contactName\}\}/g, request.contactName)
      .replace(/\{\{phoneNumber\}\}/g, request.phoneNumber)
      .replace(/\{\{callDuration\}\}/g, String(request.callDuration))
      .replace(/\{\{callType\}\}/g, request.callType)
      .replace(/\{\{callTimestamp\}\}/g, new Date().toISOString());

    for (const [key, value] of Object.entries(request.customVariables)) {
      processedPrompt = processedPrompt.replace(
        new RegExp(`\\{\\{${key}\\}\\}`, "g"),
        value
      );
    }

    if (this.apiKey && this.provider === "openai") {
      return this.callOpenAi(processedPrompt, prompt.title);
    }

    return this.generateLocalFallback(processedPrompt, request, prompt.title);
  }

  async generateFromPrompt(prompt: string): Promise<GenerateResponse> {
    if (this.apiKey && this.provider === "openai") {
      return this.callOpenAi(prompt, "Custom Prompt");
    }

    return {
      generatedMessage: this.generateSmartFallback(prompt),
      templateUsed: "Custom Prompt",
      promptUsed: prompt,
      tokensUsed: 0,
    };
  }

  private async callOpenAi(
    prompt: string,
    templateName: string
  ): Promise<GenerateResponse> {
    const systemPrompt = salesPrompts.find((p) => p.category === "system");

    try {
      const response = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: this.model,
            messages: [
              {
                role: "system",
                content: systemPrompt?.prompt || "You are a professional sales SMS assistant.",
              },
              { role: "user", content: prompt },
            ],
            max_tokens: 100,
            temperature: 0.7,
          }),
        }
      );

      const data = await response.json();
      const generatedMessage =
        data.choices?.[0]?.message?.content?.trim() || "Failed to generate message";
      const tokensUsed = data.usage?.total_tokens || 0;

      return {
        generatedMessage,
        templateUsed: templateName,
        promptUsed: prompt,
        tokensUsed,
      };
    } catch {
      return this.generateLocalFallback(
        prompt,
        { contactName: "Customer", callDuration: 0 } as GenerateRequest,
        templateName
      );
    }
  }

  private findPromptForTemplate(templateId: string) {
    const categoryMap: Record<string, string> = {
      "tpl-001": "follow_up",
      "tpl-002": "product_inquiry",
      "tpl-003": "meeting_confirmation",
      "tpl-004": "thank_you",
      "tpl-005": "promotion",
    };

    const category = categoryMap[templateId];
    if (!category) return null;

    return salesPrompts.find((p) => p.category === category);
  }

  private generateFallback(request: GenerateRequest): GenerateResponse {
    const message = `Hi ${request.contactName}, thank you for our call. I'd love to continue our conversation. Feel free to reach out anytime!`;
    return {
      generatedMessage: message,
      templateUsed: "Fallback",
      promptUsed: "N/A - Local fallback used",
      tokensUsed: 0,
    };
  }

  private generateLocalFallback(
    prompt: string,
    request: GenerateRequest,
    templateName: string
  ): GenerateResponse {
    const message = this.generateSmartFallback(prompt, request.contactName);
    return {
      generatedMessage: message,
      templateUsed: templateName,
      promptUsed: prompt,
      tokensUsed: 0,
    };
  }

  private generateSmartFallback(prompt: string, contactName?: string): string {
    const name = contactName || "there";
    const lowerPrompt = prompt.toLowerCase();

    if (lowerPrompt.includes("follow-up") || lowerPrompt.includes("follow up")) {
      return `Hi ${name}, great speaking with you! I'll send over the details we discussed. Reach out anytime!`;
    }
    if (lowerPrompt.includes("product") || lowerPrompt.includes("inquiry")) {
      return `Hi ${name}, thanks for your interest! I'll send the product details shortly. Let me know if you have questions!`;
    }
    if (lowerPrompt.includes("meeting") || lowerPrompt.includes("confirm")) {
      return `Hi ${name}, looking forward to our meeting! I'll send a calendar invite shortly.`;
    }
    if (lowerPrompt.includes("thank")) {
      return `Hi ${name}, thank you for your time today! It was great connecting. I'll follow up with next steps soon.`;
    }
    if (lowerPrompt.includes("promot") || lowerPrompt.includes("offer")) {
      return `Hi ${name}, as discussed, we have a special offer for you! Let me know if you'd like details.`;
    }

    return `Hi ${name}, thank you for our conversation. Feel free to reach out if you need anything!`;
  }
}
