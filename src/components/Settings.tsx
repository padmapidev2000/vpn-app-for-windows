import { useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { defaultSettings } from "@/lib/sample-data";
import type { AppSettings } from "@/lib/types";

export function Settings() {
  const [settings, setSettings] = useState<AppSettings>(defaultSettings);
  const [saved, setSaved] = useState(false);

  const updateSetting = <K extends keyof AppSettings>(
    key: K,
    value: AppSettings[K]
  ) => {
    setSettings({ ...settings, [key]: value });
    setSaved(false);
  };

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Settings</h2>
        <p className="text-zinc-500">
          Configure SMS callback behavior and AI integration
        </p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>SMS Behavior</CardTitle>
            <CardDescription>
              Configure when and how SMS messages are sent after calls
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Auto-Send SMS</Label>
                <p className="text-xs text-zinc-500">
                  Automatically send SMS after a call ends
                </p>
              </div>
              <Switch
                checked={settings.autoSendEnabled}
                onCheckedChange={(v) => updateSetting("autoSendEnabled", v)}
              />
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Incoming Calls Only</Label>
                <p className="text-xs text-zinc-500">
                  Only send SMS for incoming calls
                </p>
              </div>
              <Switch
                checked={settings.onlyIncoming}
                onCheckedChange={(v) => updateSetting("onlyIncoming", v)}
              />
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="delay">Delay After Call (seconds)</Label>
                <Input
                  id="delay"
                  type="number"
                  value={settings.delayAfterCall}
                  onChange={(e) =>
                    updateSetting("delayAfterCall", parseInt(e.target.value))
                  }
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="minDuration">
                  Minimum Call Duration (seconds)
                </Label>
                <Input
                  id="minDuration"
                  type="number"
                  value={settings.minCallDuration}
                  onChange={(e) =>
                    updateSetting("minCallDuration", parseInt(e.target.value))
                  }
                />
              </div>
            </div>

            <Separator />

            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Working Hours Only</Label>
                <p className="text-xs text-zinc-500">
                  Only send SMS during business hours
                </p>
              </div>
              <Switch
                checked={settings.workingHoursOnly}
                onCheckedChange={(v) => updateSetting("workingHoursOnly", v)}
              />
            </div>

            {settings.workingHoursOnly && (
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="startHour">Start Time</Label>
                  <Input
                    id="startHour"
                    type="time"
                    value={settings.workingHoursStart}
                    onChange={(e) =>
                      updateSetting("workingHoursStart", e.target.value)
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="endHour">End Time</Label>
                  <Input
                    id="endHour"
                    type="time"
                    value={settings.workingHoursEnd}
                    onChange={(e) =>
                      updateSetting("workingHoursEnd", e.target.value)
                    }
                  />
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI Configuration</CardTitle>
            <CardDescription>
              Configure AI agent for personalized SMS generation
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>Enable AI Generation</Label>
                <p className="text-xs text-zinc-500">
                  Use AI to personalize SMS content from templates
                </p>
              </div>
              <Switch
                checked={settings.aiEnabled}
                onCheckedChange={(v) => updateSetting("aiEnabled", v)}
              />
            </div>

            {settings.aiEnabled && (
              <>
                <Separator />

                <div className="space-y-2">
                  <Label htmlFor="aiProvider">AI Provider</Label>
                  <select
                    id="aiProvider"
                    className="flex h-9 w-full rounded-md border border-zinc-200 bg-transparent px-3 py-1 text-sm shadow-sm"
                    value={settings.aiProvider}
                    onChange={(e) =>
                      updateSetting(
                        "aiProvider",
                        e.target.value as AppSettings["aiProvider"]
                      )
                    }
                  >
                    <option value="openai">OpenAI (GPT-4)</option>
                    <option value="anthropic">Anthropic (Claude)</option>
                    <option value="local">Local Model</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="aiKey">API Key</Label>
                  <Input
                    id="aiKey"
                    type="password"
                    value={settings.aiApiKey}
                    onChange={(e) =>
                      updateSetting("aiApiKey", e.target.value)
                    }
                    placeholder="sk-..."
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Server Configuration</CardTitle>
            <CardDescription>
              Ubuntu Server backend connection settings
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="serverUrl">Server URL</Label>
              <Input
                id="serverUrl"
                value={settings.serverUrl}
                onChange={(e) => updateSetting("serverUrl", e.target.value)}
                placeholder="http://your-server:8000"
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-end">
          <Button onClick={handleSave}>
            {saved ? "Saved!" : "Save Settings"}
          </Button>
        </div>
      </div>
    </div>
  );
}
