import { useState } from "react";
import { Dashboard } from "@/components/Dashboard";
import { TemplateManager } from "@/components/TemplateManager";
import { CallLog } from "@/components/CallLog";
import { Settings } from "@/components/Settings";
import { AiPromptGuide } from "@/components/AiPromptGuide";

type TabId = "dashboard" | "templates" | "calllog" | "prompts" | "settings";

const navItems: { id: TabId; label: string }[] = [
  { id: "dashboard", label: "Dashboard" },
  { id: "templates", label: "Templates" },
  { id: "calllog", label: "Call Log" },
  { id: "prompts", label: "AI Prompts" },
  { id: "settings", label: "Settings" },
];

function App() {
  const [activeTab, setActiveTab] = useState<TabId>("dashboard");

  return (
    <div className="min-h-screen bg-zinc-50">
      <header className="border-b border-zinc-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/></svg>
              <h1 className="text-lg font-semibold">SalesCallBack SMS</h1>
            </div>
            <nav className="flex items-center gap-1">
              {navItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    activeTab === item.id
                      ? "bg-zinc-900 text-white"
                      : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {activeTab === "dashboard" && <Dashboard />}
        {activeTab === "templates" && <TemplateManager />}
        {activeTab === "calllog" && <CallLog />}
        {activeTab === "prompts" && <AiPromptGuide />}
        {activeTab === "settings" && <Settings />}
      </main>

      <footer className="border-t border-zinc-200 bg-white py-4">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-center text-xs text-zinc-400">
            SalesCallBack SMS - Android Callback Text Messaging System
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
