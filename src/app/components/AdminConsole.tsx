"use client";

import { useMemo, useState } from "react";

type Tool = { id: string; label: string; group: string };

type Agent = {
  id: string;
  name: string;
  emoji: string;
  description: string;
  model: string;
  workspace?: string;
  enabled: boolean;
  tools: Record<string, boolean>;
};

type Props = {
  initialAgents: Agent[];
  toolCatalog: Tool[];
  configPath: string;
};

export default function AdminConsole({ initialAgents, toolCatalog, configPath }: Props) {
  const [agents, setAgents] = useState<Agent[]>(initialAgents);
  const [expandedId, setExpandedId] = useState<string>(initialAgents[0]?.id || "");
  const [saving, setSaving] = useState(false);
  const [restarting, setRestarting] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [hasChanges, setHasChanges] = useState(false);

  const enabledCount = useMemo(() => agents.filter((a) => a.enabled).length, [agents]);

  const showMessage = (type: "success" | "error", text: string) => {
    setMessage({ type, text });
    setTimeout(() => setMessage(null), 4000);
  };

  const toggleAgent = (id: string) => {
    setAgents((prev) => prev.map((a) => (a.id === id ? { ...a, enabled: !a.enabled } : a)));
    setHasChanges(true);
  };

  const toggleTool = (agentId: string, toolId: string) => {
    setAgents((prev) =>
      prev.map((a) =>
        a.id === agentId ? { ...a, tools: { ...a.tools, [toolId]: !a.tools[toolId] } } : a
      )
    );
    setHasChanges(true);
  };

  const setAllTools = (value: boolean) => {
    setAgents((prev) =>
      prev.map((a) => ({
        ...a,
        tools: toolCatalog.reduce((acc, t) => ({ ...acc, [t.id]: value }), {})
      }))
    );
    setHasChanges(true);
  };

  const saveConfig = async () => {
    setSaving(true);
    try {
      // Build tools deny list from agents
      const denyTools = toolCatalog
        .filter((t) => agents.some((a) => !a.tools[t.id]))
        .map((t) => t.id);

      const response = await fetch("/api/config", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          tools: { deny: denyTools.length > 0 ? denyTools : undefined }
        })
      });

      const data = await response.json();
      if (data.ok) {
        showMessage("success", "✅ Config saved! Backup created.");
        setHasChanges(false);
      } else {
        showMessage("error", "❌ " + (data.error || "Failed to save"));
      }
    } catch (error) {
      showMessage("error", "❌ Failed to save config");
    } finally {
      setSaving(false);
    }
  };

  const restartGateway = async (gateway: string) => {
    setRestarting(true);
    try {
      const response = await fetch("/api/gateway/restart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ gateway })
      });

      const data = await response.json();
      if (data.ok) {
        showMessage("success", "🔄 " + data.message);
      } else {
        showMessage("error", "❌ " + (data.error || "Restart failed"));
      }
    } catch (error) {
      showMessage("error", "❌ Failed to restart gateway");
    } finally {
      setRestarting(false);
    }
  };

  const toolGroups = useMemo(() => {
    const groups: Record<string, Tool[]> = {};
    toolCatalog.forEach((t) => {
      if (!groups[t.group]) groups[t.group] = [];
      groups[t.group].push(t);
    });
    return groups;
  }, [toolCatalog]);

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      {/* Toast Message */}
      {message && (
        <div className={"fixed top-4 right-4 z-50 rounded-lg px-4 py-3 shadow-lg " +
          (message.type === "success" ? "bg-emerald-500/90 text-white" : "bg-rose-500/90 text-white")}>
          {message.text}
        </div>
      )}

      {/* Header */}
      <div className="mb-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            Gateway Online
          </div>
          <h1 className="text-3xl font-bold">Enterprise Crew Admin</h1>
          <p className="mt-2 text-slate-400">Manage agent permissions, tools, and capabilities</p>
          <p className="mt-1 text-xs text-slate-500">Config: {configPath}</p>
        </div>

        <div className="flex flex-wrap gap-3">
          <button onClick={() => setAllTools(false)}
            className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-2 text-sm font-medium text-rose-300 transition hover:bg-rose-500/20">
            🛡️ Nerf All
          </button>
          <button onClick={() => setAllTools(true)}
            className="rounded-lg bg-gradient-to-r from-indigo-500 to-cyan-500 px-4 py-2 text-sm font-semibold text-white shadow-lg transition hover:brightness-110">
            ⚡ Full Access
          </button>
          <button onClick={saveConfig} disabled={saving || !hasChanges}
            className={"rounded-lg px-4 py-2 text-sm font-semibold transition " +
              (hasChanges ? "bg-emerald-500 text-white hover:bg-emerald-600" : "bg-slate-700 text-slate-400 cursor-not-allowed")}>
            {saving ? "💾 Saving..." : "💾 Save Config"}
          </button>
        </div>
      </div>

      {/* Stats + Restart Buttons */}
      <div className="mb-8 grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-white/10 bg-white/5 p-5">
          <div className="text-xs uppercase tracking-wider text-slate-400">Active Agents</div>
          <div className="mt-1 text-2xl font-bold">{enabledCount} / {agents.length}</div>
        </div>
        <div className="rounded-xl border border-white/10 bg-white/5 p-5">
          <div className="text-xs uppercase tracking-wider text-slate-400">Tools</div>
          <div className="mt-1 text-2xl font-bold">{toolCatalog.length}</div>
        </div>
        <button onClick={() => restartGateway("ada-gateway")} disabled={restarting}
          className="rounded-xl border border-indigo-500/30 bg-indigo-500/10 p-5 text-left transition hover:bg-indigo-500/20">
          <div className="text-xs uppercase tracking-wider text-indigo-300">Ada Gateway</div>
          <div className="mt-1 text-lg font-bold text-indigo-200">{restarting ? "Restarting..." : "🔄 Restart"}</div>
        </button>
        <button onClick={() => restartGateway("scotty")} disabled={restarting}
          className="rounded-xl border border-orange-500/30 bg-orange-500/10 p-5 text-left transition hover:bg-orange-500/20">
          <div className="text-xs uppercase tracking-wider text-orange-300">Scotty Gateway</div>
          <div className="mt-1 text-lg font-bold text-orange-200">{restarting ? "Restarting..." : "🔄 Restart"}</div>
        </button>
      </div>

      {/* Unsaved Changes Warning */}
      {hasChanges && (
        <div className="mb-6 rounded-lg border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-sm text-amber-200">
          ⚠️ You have unsaved changes. Click "Save Config" to persist them.
        </div>
      )}

      {/* Agent Cards */}
      <div className="space-y-4">
        {agents.map((agent) => {
          const isExpanded = expandedId === agent.id;
          const enabledTools = Object.values(agent.tools).filter(Boolean).length;

          return (
            <div key={agent.id} className="rounded-xl border border-white/10 bg-white/5 transition hover:border-white/20">
              <div className="flex items-center gap-4 p-5">
                <button onClick={() => setExpandedId(isExpanded ? "" : agent.id)} className="flex flex-1 items-center gap-4 text-left">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-2xl">{agent.emoji}</div>
                  <div className="flex-1">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-semibold">{agent.name}</h3>
                      <span className="rounded-full border border-white/20 bg-white/5 px-2 py-0.5 text-xs text-slate-300">{typeof agent.model === 'object' ? (agent.model as { primary?: string })?.primary : agent.model || "default"}</span>
                      <span className="text-xs text-slate-500">{enabledTools}/{toolCatalog.length} tools</span>
                    </div>
                    <p className="text-sm text-slate-400">{agent.description}</p>
                  </div>
                  <svg className={"h-5 w-5 text-slate-400 transition " + (isExpanded ? "rotate-180" : "")} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>
                <div className="flex items-center gap-3">
                  <span className={"text-sm font-medium " + (agent.enabled ? "text-emerald-400" : "text-slate-500")}>{agent.enabled ? "Enabled" : "Disabled"}</span>
                  <button onClick={() => toggleAgent(agent.id)} className={"relative h-6 w-11 rounded-full transition " + (agent.enabled ? "bg-emerald-500" : "bg-slate-600")}>
                    <span className={"absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform " + (agent.enabled ? "translate-x-5" : "translate-x-0.5")} />
                  </button>
                </div>
              </div>

              {isExpanded && (
                <div className="border-t border-white/10 p-5">
                  <h4 className="mb-4 text-sm font-medium text-slate-300">Tool Permissions</h4>
                  <div className="space-y-4">
                    {Object.entries(toolGroups).map(([group, tools]) => (
                      <div key={group}>
                        <div className="mb-2 text-xs uppercase tracking-wider text-slate-500">{group}</div>
                        <div className="flex flex-wrap gap-2">
                          {tools.map((tool) => (
                            <label key={tool.id} className={"flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition " +
                              (agent.tools[tool.id] ? "border-indigo-500/50 bg-indigo-500/20 text-indigo-200" : "border-white/10 bg-white/5 text-slate-400 hover:border-white/20")}>
                              <input type="checkbox" checked={agent.tools[tool.id] || false} onChange={() => toggleTool(agent.id, tool.id)} className="sr-only" />
                              <span className={"h-3 w-3 rounded border " + (agent.tools[tool.id] ? "border-indigo-400 bg-indigo-500" : "border-slate-500")} />
                              {tool.label}
                            </label>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-10 text-center text-xs text-slate-500">Enterprise Crew: Ada 🔮 • Spock 🖖 • Scotty 🔧</div>
    </main>
  );
}
