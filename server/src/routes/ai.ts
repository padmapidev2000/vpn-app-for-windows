import { Router, Request, Response } from "express";
import { AiService } from "../services/ai-service";
import { salesPrompts } from "../prompts/sales-prompts";

export const aiRoutes = Router();

aiRoutes.post("/generate", async (req: Request, res: Response) => {
  const { templateId, phoneNumber, contactName, callDuration, callType, customVariables } = req.body;

  if (!templateId) {
    res.status(400).json({ error: "templateId is required" });
    return;
  }

  try {
    const aiService = new AiService();
    const result = await aiService.generateSms({
      templateId,
      phoneNumber: phoneNumber || "",
      contactName: contactName || "Customer",
      callDuration: callDuration || 0,
      callType: callType || "incoming",
      customVariables: customVariables || {},
    });

    res.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "AI generation failed";
    res.status(500).json({ error: message });
  }
});

aiRoutes.get("/prompts", (_req: Request, res: Response) => {
  res.json({ prompts: salesPrompts });
});

aiRoutes.get("/prompts/:category", (req: Request, res: Response) => {
  const categoryPrompts = salesPrompts.filter(
    (p) => p.category === req.params.category
  );
  if (categoryPrompts.length === 0) {
    res.status(404).json({ error: "No prompts found for this category" });
    return;
  }
  res.json({ prompts: categoryPrompts });
});

aiRoutes.post("/preview", async (req: Request, res: Response) => {
  const { prompt, variables } = req.body;

  if (!prompt) {
    res.status(400).json({ error: "prompt is required" });
    return;
  }

  try {
    const aiService = new AiService();
    let processedPrompt = prompt;
    if (variables) {
      for (const [key, value] of Object.entries(variables)) {
        processedPrompt = processedPrompt.replace(
          new RegExp(`\\{\\{${key}\\}\\}`, "g"),
          String(value)
        );
      }
    }

    const result = await aiService.generateFromPrompt(processedPrompt);
    res.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Preview generation failed";
    res.status(500).json({ error: message });
  }
});
