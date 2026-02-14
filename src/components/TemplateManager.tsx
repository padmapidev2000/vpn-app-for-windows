import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/components/ui/dialog";
import { defaultTemplates } from "@/lib/sample-data";
import type { SmsTemplate, TemplateCategory } from "@/lib/types";

const categoryOptions: { value: TemplateCategory; label: string }[] = [
  { value: "follow_up", label: "Follow Up" },
  { value: "product_inquiry", label: "Product Inquiry" },
  { value: "meeting_confirmation", label: "Meeting Confirmation" },
  { value: "thank_you", label: "Thank You" },
  { value: "promotion", label: "Promotion" },
  { value: "custom", label: "Custom" },
];

export function TemplateManager() {
  const [templates, setTemplates] = useState<SmsTemplate[]>(defaultTemplates);
  const [editingTemplate, setEditingTemplate] = useState<SmsTemplate | null>(
    null
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  const [formName, setFormName] = useState("");
  const [formCategory, setFormCategory] = useState<TemplateCategory>("custom");
  const [formContent, setFormContent] = useState("");
  const [formAiPrompt, setFormAiPrompt] = useState("");
  const [formVariables, setFormVariables] = useState("");

  const openCreateDialog = () => {
    setIsCreating(true);
    setFormName("");
    setFormCategory("custom");
    setFormContent("");
    setFormAiPrompt("");
    setFormVariables("");
    setIsDialogOpen(true);
  };

  const openEditDialog = (template: SmsTemplate) => {
    setIsCreating(false);
    setEditingTemplate(template);
    setFormName(template.name);
    setFormCategory(template.category);
    setFormContent(template.content);
    setFormAiPrompt(template.aiPrompt);
    setFormVariables(template.variables.join(", "));
    setIsDialogOpen(true);
  };

  const handleSave = () => {
    const now = new Date().toISOString();
    const vars = formVariables
      .split(",")
      .map((v) => v.trim())
      .filter(Boolean);

    if (isCreating) {
      const newTemplate: SmsTemplate = {
        id: `tpl-${Date.now()}`,
        name: formName,
        category: formCategory,
        content: formContent,
        aiPrompt: formAiPrompt,
        variables: vars,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      };
      setTemplates([...templates, newTemplate]);
    } else if (editingTemplate) {
      setTemplates(
        templates.map((t) =>
          t.id === editingTemplate.id
            ? {
                ...t,
                name: formName,
                category: formCategory,
                content: formContent,
                aiPrompt: formAiPrompt,
                variables: vars,
                updatedAt: now,
              }
            : t
        )
      );
    }
    setIsDialogOpen(false);
  };

  const toggleTemplate = (id: string) => {
    setTemplates(
      templates.map((t) =>
        t.id === id ? { ...t, isActive: !t.isActive } : t
      )
    );
  };

  const deleteTemplate = (id: string) => {
    setTemplates(templates.filter((t) => t.id !== id));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">SMS Templates</h2>
          <p className="text-zinc-500">
            Manage your sales SMS templates and AI prompts
          </p>
        </div>
        <Button onClick={openCreateDialog}>+ New Template</Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {templates.map((template) => (
          <Card
            key={template.id}
            className={!template.isActive ? "opacity-60" : ""}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <CardTitle className="text-base">{template.name}</CardTitle>
                <Switch
                  checked={template.isActive}
                  onCheckedChange={() => toggleTemplate(template.id)}
                />
              </div>
              <Badge variant="outline" className="w-fit">
                {template.category.replace("_", " ")}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs font-medium text-zinc-500 mb-1">
                  SMS Content:
                </p>
                <p className="text-sm text-zinc-700 line-clamp-3">
                  {template.content}
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-zinc-500 mb-1">
                  AI Prompt:
                </p>
                <p className="text-sm text-zinc-600 line-clamp-2 italic">
                  {template.aiPrompt}
                </p>
              </div>
              <div className="flex flex-wrap gap-1">
                {template.variables.map((v) => (
                  <Badge key={v} variant="secondary" className="text-xs">
                    {`{{${v}}}`}
                  </Badge>
                ))}
              </div>
              <div className="flex gap-2 pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => openEditDialog(template)}
                >
                  Edit
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => deleteTemplate(template.id)}
                >
                  Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>
              {isCreating ? "Create New Template" : "Edit Template"}
            </DialogTitle>
            <DialogDescription>
              {isCreating
                ? "Create a new SMS template with AI prompt instructions."
                : "Modify this SMS template and its AI prompt."}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Template Name</Label>
                <Input
                  id="name"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="e.g., Post-Call Follow Up"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="category">Category</Label>
                <select
                  id="category"
                  className="flex h-9 w-full rounded-md border border-zinc-200 bg-transparent px-3 py-1 text-sm shadow-sm"
                  value={formCategory}
                  onChange={(e) =>
                    setFormCategory(e.target.value as TemplateCategory)
                  }
                >
                  {categoryOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="content">
                SMS Content Template
              </Label>
              <Textarea
                id="content"
                value={formContent}
                onChange={(e) => setFormContent(e.target.value)}
                placeholder="Hi {{contactName}}, thank you for your call..."
                rows={3}
              />
              <p className="text-xs text-zinc-500">
                Use {"{{variableName}}"} for dynamic content
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="aiPrompt">
                AI Agent Prompt
              </Label>
              <Textarea
                id="aiPrompt"
                value={formAiPrompt}
                onChange={(e) => setFormAiPrompt(e.target.value)}
                placeholder="Generate a professional follow-up SMS..."
                rows={4}
              />
              <p className="text-xs text-zinc-500">
                Instructions sent to the AI agent to generate personalized SMS
                content
              </p>
            </div>
            <div className="space-y-2">
              <Label htmlFor="variables">
                Variables (comma-separated)
              </Label>
              <Input
                id="variables"
                value={formVariables}
                onChange={(e) => setFormVariables(e.target.value)}
                placeholder="contactName, productName, senderName"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave}>
              {isCreating ? "Create" : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
